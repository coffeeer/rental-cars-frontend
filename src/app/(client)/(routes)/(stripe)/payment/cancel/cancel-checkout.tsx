'use client';

import { useEffect } from 'react';

import { API } from '@/services';

// Cancel the Stripe session + pending order right away instead of waiting for the session to expire
export default function CancelCheckout({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    API.post(`stripe/session/${encodeURIComponent(sessionId)}/cancel`).catch(() => {
      // The session will expire on its own and the webhook will cancel the order
    });
  }, [sessionId]);

  return null;
}
