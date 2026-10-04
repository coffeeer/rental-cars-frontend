'use client';

import { useEffect } from 'react';

import { useAppDispatch } from '@/stores/hooks';
import { clearCart } from '@/stores/reducers/cartReducer';

// The order was created and paid on the server; only the client-side cart needs clearing
export default function ClearCartOnMount() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(clearCart());
  }, [dispatch]);

  return null;
}
