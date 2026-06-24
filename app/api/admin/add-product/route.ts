import { NextRequest, NextResponse } from 'next/server';
import { addProductToCategory, updateIndexVersion } from '@/lib/productService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      category,
      name,
      brand,
      sellingPrice,
      mrp,
      discount,
      ratings,
      noOfRatings,
      details,
    } = body;

    // Validation
    if (!category || !name || !brand || sellingPrice === undefined || mrp === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const productData = {
      name,
      brand,
      sellingPrice: parseFloat(sellingPrice),
      mrp: parseFloat(mrp),
      discount: String(discount || '0%'),
      ratings: parseFloat(ratings || 0),
      noOfRatings: parseInt(noOfRatings || 0),
      details: String(details || ''),
    };

    const success = addProductToCategory(category, productData);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to add product to category' },
        { status: 400 }
      );
    }

    // Update version to signal data change to all clients
    updateIndexVersion();

    return NextResponse.json(
      { success: true, message: 'Product added successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding product:', error);
    return NextResponse.json(
      { error: 'Failed to add product' },
      { status: 500 }
    );
  }
}
