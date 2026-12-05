'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/stores/hooks';
import { clearCart } from '@/stores/reducers/cartReducer';

export default function ClearCartOnMount() {
  const dispatch = useAppDispatch();
  // Child effects run before Providers loads the cart from localStorage: wait for it,
  // otherwise the old cart would be loaded back over the cleared one
  const hydrated = useAppSelector((state) => state.cart.hydrated);

  useEffect(() => {
    if (hydrated) dispatch(clearCart());
  }, [hydrated, dispatch]);

  return null;
}
