import { NextRequest, NextResponse } from 'next/server';
import { getProductsForCategory, getAllCategories, type SortOption } from '@/lib/productService';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '50');
    const version = searchParams.get('version') ? parseInt(searchParams.get('version')!) : undefined;

    // If no category, return available categories
    if (!category) {
      const categories = getAllCategories();
      return NextResponse.json({ categories });
    }

    // Parse sort parameters
    let sort: SortOption | undefined;
    const sortField = searchParams.get('sortField');
    const sortOrder = searchParams.get('sortOrder');
    if (sortField && (sortField === 'price' || sortField === 'rating' || sortField === 'newest')) {
      sort = {
        field: sortField,
        order: (sortOrder === 'asc' ? 'asc' : 'desc') as 'asc' | 'desc',
      };
    }

    // Get paginated products for category with sorting
    const result = getProductsForCategory(category, page, pageSize, version, undefined, sort);

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
