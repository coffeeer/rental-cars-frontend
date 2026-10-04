import type { Metadata } from 'next';

import HopDongThueXe from '@/common/pdf/hop-dong-thue-xe';

export const metadata: Metadata = { title: 'Hợp đồng thuê xe' };

// The renter views each trip's contract; the backend only returns data to the renter, the owner and admins
export default async function TravelerContractPage({
  params,
}: {
  params: Promise<{ slug: string; detailId: string }>;
}) {
  const { detailId } = await params;

  return <HopDongThueXe orderDetailId={detailId} />;
}
