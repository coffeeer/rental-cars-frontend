# CLAUDE.md

Rental Cars: a car-rental frontend (Da Nang) on Next.js 16 App Router, React 19, TanStack Query v5, Redux Toolkit 2 and Tailwind 3. The backend is a separate NestJS API that is not in this repo.

## Commands

Use pnpm (`pnpm-lock.yaml`). Do not use npm or yarn.

- `pnpm install`
- `pnpm dev`: dev server on port 3000
- `pnpm typecheck`: `tsc --noEmit`
- `pnpm lint`: ESLint 9 flat config (`eslint.config.mjs`)
- `pnpm build`

Before finishing any change, run `pnpm typecheck` and `pnpm lint`. Both must pass with no warnings.

## Architecture

- **API calls in the browser** go through `src/services` (`API.get/post/put/patch/destroy`). This is an axios instance with base `/api/v1/`, rewritten to `API_URL` in `next.config.js`. Never call the backend host directly from client code.
  - On a 401 the instance refreshes once and retries. Errors reject with the backend JSON (`{ statusCode, message }`), not an AxiosError.
- **Server components** use `serverFetch` / `serverFetchOrNull` from `src/lib/server-api.ts`, which is server-only.
  - Pass `auth: true` for anything user-specific, so the response is never cached.
- **Auth**
  - Tokens are httpOnly cookies (`access_token`, `refresh_token`) set by the backend.
  - `src/proxy.ts` (Next 16's replacement for middleware) routes by role and refreshes expired tokens.
  - The client keeps display-only user info in localStorage plus redux via `src/lib/session.ts` and `src/lib/auth-client.ts`. Never store tokens on the client.
- **Data fetching in client components** uses `useApiQuery` and `queryKeys` from `src/lib/query.ts`. After a mutation, invalidate both the list keys and the detail keys it affects.
- **Search state** lives in the URL. Use `parseSearchParams`, `toSearchUrl` and `toApiQuery` in `src/lib/search-params.ts`.
- **Next 16**: `params` and `searchParams` are Promises. Server pages `await` them; client pages unwrap them with `use()`.
- **Timezone**: users are in UTC+7 and servers run in UTC.
  - Compute "today/tomorrow" defaults in the browser, with `useClientToday`.
  - Avoid `new Date()` during render in server or ISR pages.

## Conventions

- Comments: add a comment only when it is absolutely necessary, meaning the code cannot explain it (a non-obvious why, a constraint, or a workaround). Default to no comment.
  - Write every comment exclusively in English, never in Vietnamese or any other language. This includes JSDoc, CSS comments, config files and `eslint-disable` reasons.
  - Never restate the code, add section labels, or leave commented-out code.
- User-facing UI text stays in Vietnamese.
- Use theme tokens from `globals.css` and `tailwind.config.ts` (e.g. `bg-primary`, `text-muted-foreground`). Do not hardcode colors. Breakpoints are max-width (desktop-first).
- Merge class names with `cn()` (tailwind-merge). Conflicting utilities such as two `max-w-*` classes collapse to the last one.
- Upload images straight to Cloudinary with `uploadImageToCloudinary`, and send only the URL to the backend.
- Validate any redirect target taken from the URL (e.g. `callbackUrl`) by parsing it and comparing origins.

## Git

Work on branch `feature/ai-version`. Commit messages follow Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `perf:`).
