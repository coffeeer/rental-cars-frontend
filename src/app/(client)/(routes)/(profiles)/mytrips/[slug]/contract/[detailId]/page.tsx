import type { Metadata } from 'next';

import HopDongThueXe from '@/common/pdf/hop-dong-thue-xe';

export const metadata: Metadata = { title: 'Hợp đồng thuê xe' };

export default async function TravelerContractPage({
  params,
}: {
  params: Promise<{ slug: string; detailId: string }>;
}) {
  const { detailId } = await params;

  return <HopDongThueXe orderDetailId={detailId} />;
}
