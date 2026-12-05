'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/stores/hooks';
import { clearCart } from '@/stores/reducers/cartReducer';

// Đơn đã được tạo và thanh toán ở server, chỉ cần dọn giỏ hàng phía client
export default function ClearCartOnMount() {
  const dispatch = useAppDispatch();
  // Effect của component con chạy trước Providers nạp giỏ từ localStorage: chờ nạp xong mới xoá,
  // nếu không giỏ hàng cũ sẽ bị nạp lại đè lên
  const hydrated = useAppSelector((state) => state.cart.hydrated);

  useEffect(() => {
    if (hydrated) dispatch(clearCart());
  }, [hydrated, dispatch]);

  return null;
}
