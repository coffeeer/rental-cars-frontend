import type { Metadata } from 'next';

import HopDongThueXe from '@/common/pdf/hop-dong-thue-xe';

export const metadata: Metadata = { title: 'Hợp đồng thuê xe' };

// Travelers view the contract of each trip; the backend only returns it to the traveler, owner and admin
export default async function TravelerContractPage({
  params,
}: {
  params: Promise<{ slug: string; detailId: string }>;
}) {
  const { detailId } = await params;

  return <HopDongThueXe orderDetailId={detailId} />;
}
