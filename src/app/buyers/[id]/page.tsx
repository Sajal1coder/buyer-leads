import { getServerSession } from 'next-auth/next';
import { redirect, notFound } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getBuyerById, getBuyerHistory } from '@/lib/db/operations';
import { BuyerDetail } from '@/components/buyer-detail';

interface PageProps {
  params: { id: string };
}

export default async function BuyerDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  const buyer = await getBuyerById(params.id);
  if (!buyer) {
    notFound();
  }

  const history = await getBuyerHistory(params.id);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <BuyerDetail buyer={buyer} history={history} />
    </div>
  );
}
