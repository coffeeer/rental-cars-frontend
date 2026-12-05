# Kiến trúc frontend

Next.js 16 (App Router) + React 19 + Tailwind 3 + shadcn/ui. Giao diện tiếng Việt, hỗ trợ dark mode (`next-themes`).
Backend, nghiệp vụ và API được mô tả trong `rental-cars-backend/docs/`.

## Bản đồ trang

| Đường dẫn | Ai vào được | Render | Mô tả |
| --- | --- | --- | --- |
| `/` | Mọi người | Server + ISR 60s | Trang chủ: hero, ô tìm xe, xe mới, ưu điểm, hướng dẫn |
| `/search` | Mọi người | Server (kết quả cache 30s) | Tìm xe; **bộ lọc nằm trên URL**, phân trang bằng link thật |
| `/car/[slug]` | Mọi người | Server + ISR 60s | Chi tiết xe, gallery, đặt xe; có metadata, Open Graph, JSON-LD `Product` |
| `/about`, `/howitwork`, `/bookinghowto`, `/paymenthowto`, `/regu` | Mọi người | Tĩnh | Giới thiệu, hướng dẫn, quy chế |
| `/signin`, `/signup` | Khách chưa đăng nhập | Tĩnh | Đã đăng nhập thì bị chuyển đi |
| `/profile` | Đã đăng nhập | Server (cookie người dùng) | Hồ sơ |
| `/resetpw` | Đã đăng nhập | Client | Đổi mật khẩu |
| `/mytrips`, `/mytrips/[slug]`, `/mytrips/[slug]/contract/[detailId]` | Đã đăng nhập | Client | Lịch sử thuê xe, chi tiết đơn, hợp đồng |
| `/mycars`, `/mycars/[slug]` | CAROWNER, ADMIN | Client | Xe của tôi; `new` = đăng xe mới, số = sửa |
| `/myorders`, `/myorders/[slug]`, `/myorders/[slug]/hopdong` | CAROWNER, ADMIN | Client | Đơn đặt xe của chủ xe, đổi trạng thái chuyến |
| `/payment/success`, `/payment/cancel` | Đã đăng nhập | Server | Kết quả Stripe; success xác minh phiên ở server |
| `/admin/dashboard`, `/admin/users`, `/admin/cars`, `/admin/orders`, `/admin/car-registration`, `/admin/owner-registration` | ADMIN | Client | Quản trị |
| `/sitemap.xml`, `/robots.txt` | Mọi người | Sinh từ API | SEO; khu vực tài khoản/admin được `noindex` |

## Cấu trúc thư mục

```
src/
  app/                 route (App Router). Nhóm: (client) website, (auth) đăng nhập, (admin) quản trị
  components/
    ui/                shadcn/ui (Button, Dialog, Table, ...) — sửa style ở đây
    home/ admin/ forms/ profile/ seo/ skeletons/   component theo khu vực
  lib/
    server-api.ts      fetch phía server (cache/ISR, gửi cookie, khoá nội bộ)
    query.ts           QueryClient + useApiQuery + queryKeys
    search-params.ts   đọc/ghi bộ lọc tìm kiếm trên URL
    auth-client.ts     setSession, signOut, useCurrentUser
    use-server-table.ts  state cho bảng phân trang phía server
    cloudinary-upload.ts upload ảnh thẳng lên Cloudinary
  services/BaseAPI.ts  axios (cùng origin, tự refresh khi gặp 401)
  stores/              Redux Toolkit: chỉ session hiển thị + giỏ hàng
  proxy.ts             chặn/chuyển hướng theo JWT, tự refresh token (Next 16 "proxy", thay cho middleware)
  schemas/             zod schema cho form
```

## Lấy dữ liệu: ba cách, chọn đúng chỗ

| Cách | Dùng cho | Ví dụ |
| --- | --- | --- |
| **Server component + `serverFetch`** | Trang công khai/SEO, dữ liệu riêng tư cần có ngay | `/`, `/car/[slug]`, `/profile` |
| **`useApiQuery` (TanStack Query)** | Trang tương tác phía client: cache, loading, báo lỗi tập trung | `/mytrips`, bảng admin |
| **`API.post/patch/...` (axios)** | Hành động ghi (submit form, đổi trạng thái) | Đặt cọc, đổi trạng thái chuyến |

Sau khi ghi dữ liệu, làm mới danh sách bằng `queryClient.invalidateQueries({ queryKey: queryKeys.xxx })`; với dữ liệu do server
component render thì `router.refresh()`.

`serverFetch(path, { revalidate, tags, auth })`:
- Mặc định cache ISR 60 giây; `auth: true` thì gửi cookie người dùng và **không cache**.
- Tự gắn `x-internal-key` (từ `API_INTERNAL_KEY`) để không bị giới hạn tốc độ chung một IP.
- Dùng `serverFetchOrNull` cho trang chi tiết (404 → `notFound()`).

## Xác thực phía frontend

- Token nằm trong cookie `HttpOnly` do backend đặt → JavaScript **không đọc được token**. Redux/`localStorage` chỉ giữ thông tin hiển thị
  (tên, ảnh, vai trò) để vẽ header và menu.
- `src/proxy.ts` giải mã payload JWT (không xác minh chữ ký, chỉ để điều hướng):
  chưa đăng nhập vào trang riêng tư → `/signin?callbackUrl=...`; sai vai trò → về trang phù hợp; access token hết hạn mà còn refresh token →
  gọi `/auth/refresh` rồi cho trang render tiếp với token mới. **Quyền thật luôn do backend kiểm tra.**
- `BaseAPI.ts`: gặp `401` thì thử refresh một lần (gộp các request đồng thời thành một lần refresh) rồi gọi lại; thất bại thì xoá session.
- Provider (`stores/Providers.tsx`) nạp session và giỏ hàng **sau khi mount** để HTML server và client giống nhau; chỉ gọi lại `/auth/me`
  tối đa 5 phút một lần mỗi tab.
- `callbackUrl` chỉ chấp nhận đường dẫn nội bộ (chống open redirect).

## Giỏ hàng và thanh toán

Giỏ hàng lưu ở `localStorage` (`cart-storage`). Khi bấm "Thanh toán", client chỉ gửi `{carId, startDate, endDate}` tới
`POST /stripe/checkout`, server tính tiền và trả URL Stripe; client chuyển hướng tới đó. Số tiền hiển thị trong giỏ chỉ để **ước tính**.
Trang `/payment/success` (server component) xác minh phiên rồi dọn giỏ hàng.

## SEO

- `generateMetadata` cho từng trang xe (title, description, canonical, Open Graph, Twitter); `robots` noindex cho xe đang ẩn.
- JSON-LD (`components/seo/json-ld.tsx`): `WebSite` ở trang chủ, `Product` + `AggregateRating` ở trang xe.
- `sitemap.ts` lấy danh sách xe từ `GET /cars/sitemap/cars`; `robots.ts` chặn khu vực riêng tư.
- Xe không tồn tại trả **404 thật** (không dùng `loading.tsx` cho trang xe vì ranh giới Suspense khiến response bắt đầu stream trước khi `notFound()` chạy).

## Hiệu năng và trải nghiệm

- Trang cuộn bằng **cửa sổ trình duyệt** (không cuộn trong `div`) để Back giữ vị trí và thanh địa chỉ mobile tự thu gọn.
- Ảnh dùng `next/image` với `sizes` đúng; ảnh đầu tiên `priority`. Chỉ cho phép ảnh từ Cloudinary của dự án.
- Thư viện nặng tải theo nhu cầu: biểu đồ (`recharts`) chỉ ở dashboard, `jspdf`/`html2canvas` chỉ khi bấm tải hợp đồng.
- Hiệu ứng xuất hiện khi cuộn là CSS thuần (`animation-timeline: view()`), không ẩn nội dung chờ JavaScript; tôn trọng `prefers-reduced-motion`.
- `NavigationProgress`: thanh tiến trình khi chuyển trang. Điều hướng bằng code (`router.push`) gọi `startNavigationProgress()` để thanh chạy.
- Mobile: thanh đặt xe cố định ở đáy trang xe, danh sách xe trang chủ vuốt ngang, bộ lọc nhanh dạng chip.

## Biến môi trường

| Biến | Khi nào đọc | Ý nghĩa |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **Build** | URL công khai: canonical, Open Graph, sitemap |
| `API_URL` | Build (rewrites) + chạy (server) | Địa chỉ backend, ví dụ `http://localhost:8080` hoặc `http://backend:8080` |
| `API_INTERNAL_KEY` | Chạy | Trùng `INTERNAL_API_KEY` của backend (bỏ qua rate limit cho SSR) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `..._API_KEY`, `..._UPLOAD_PRESET` | **Build** | Upload ảnh từ trình duyệt |

Biến `NEXT_PUBLIC_*` bị nhúng vào JavaScript lúc build; đổi giá trị thì phải build lại.

## Thêm một trang mới (checklist)

1. Công khai/SEO → server component, `export const metadata`/`generateMetadata`, dữ liệu qua `serverFetch`. Riêng tư → thêm tiền tố vào
   `PROTECTED_PREFIXES` trong `src/proxy.ts` và `robots: { index: false }`.
2. Có tương tác → tách phần tương tác thành client component nhỏ (`'use client'`), giữ trang là server component.
3. Cần dữ liệu ở client → thêm khoá vào `queryKeys` (`lib/query.ts`) và dùng `useApiQuery`.
4. Có trạng thái loading/rỗng/lỗi (skeleton đúng hình dạng, thông báo khi trống, lỗi hiển thị rõ ràng).
5. Kiểm tra mobile (390px), dark mode và `pnpm lint && pnpm typecheck`.
