import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getBuyers } from '@/lib/db/operations';
import { buyerFiltersSchema } from '@/lib/validations/buyer';
import { BuyersList } from '@/components/buyers-list';

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function BuyersPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Parse and validate search parameters
  const filters = buyerFiltersSchema.parse({
    search: typeof searchParams.search === 'string' ? searchParams.search : undefined,
    city: typeof searchParams.city === 'string' ? searchParams.city : undefined,
    propertyType: typeof searchParams.propertyType === 'string' ? searchParams.propertyType : undefined,
    status: typeof searchParams.status === 'string' ? searchParams.status : undefined,
    timeline: typeof searchParams.timeline === 'string' ? searchParams.timeline : undefined,
    page: typeof searchParams.page === 'string' ? parseInt(searchParams.page) : 1,
    limit: typeof searchParams.limit === 'string' ? parseInt(searchParams.limit) : 10,
    sortBy: typeof searchParams.sortBy === 'string' ? searchParams.sortBy : 'updatedAt',
    sortOrder: typeof searchParams.sortOrder === 'string' ? searchParams.sortOrder : 'desc',
  });

  // Fetch buyers data on server
  const data = await getBuyers(filters);

  return (
    <div className="container mx-auto px-4 py-8">
      <BuyersList initialData={data} initialFilters={filters} />
    </div>
  );
}
