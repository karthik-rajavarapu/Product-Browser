'use client';

import { Product } from '@/lib/productService';
import { Star } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card hover:shadow-lg transition-shadow">
      <div className="space-y-3">
        {/* Product Name */}
        <h3 className="font-semibold text-foreground line-clamp-2 text-sm">
          {product.name}
        </h3>

        {/* Brand */}
        <p className="text-muted-foreground text-xs">{product.brand}</p>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-foreground">
            ₹{product.sellingPrice.toLocaleString()}
          </span>
        </div>

        {/* Ratings */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-semibold text-foreground">
              {product.ratings.toFixed(1)}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            ({product.noOfRatings.toLocaleString()} ratings)
          </span>
        </div>

        {/* Details */}
        {product.details && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {product.details}
          </p>
        )}
      </div>
    </div>
  );
}
