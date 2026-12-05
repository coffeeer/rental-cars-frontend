'use client';

import { useEffect } from 'react';

import { API } from '@/services';

export default function CancelCheckout({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    API.post(`stripe/session/${encodeURIComponent(sessionId)}/cancel`).catch(() => {
    });
  }, [sessionId]);

  return null;
}
