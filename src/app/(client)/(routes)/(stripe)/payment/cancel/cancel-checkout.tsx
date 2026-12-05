'use client';

import { useEffect } from 'react';

import { API } from '@/services';

// Cancel the Stripe session and pending order now instead of waiting for expiry
export default function CancelCheckout({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    API.post(`stripe/session/${encodeURIComponent(sessionId)}/cancel`).catch(() => {
      // The session will expire and the webhook will cancel the order
    });
  }, [sessionId]);

  return null;
}
