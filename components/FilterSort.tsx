'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import type { SortOption } from '@/lib/productService';

interface SortOnlyProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export default function FilterSort({
  currentSort,
  onSortChange,
}: SortOnlyProps) {
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const [dropdownAlignment, setDropdownAlignment] = useState<'left' | 'right'>('left');

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Detect if dropdown should open on left or right based on available space
  useEffect(() => {
    if (showSortDropdown && sortRef.current) {
      const rect = sortRef.current.getBoundingClientRect();
      const spaceOnRight = window.innerWidth - rect.right;
      const spaceOnLeft = rect.left;
      
      // Dropdown width is approximately 224px (w-56)
      // Check if there's enough space on the right
      if (spaceOnRight < 230) {
        // If not enough space on right and enough on left, align right
        if (spaceOnLeft > 230) {
          setDropdownAlignment('right');
        } else {
          // If both sides are cramped, use left but constrain width
          setDropdownAlignment('left');
        }
      } else {
        setDropdownAlignment('left');
      }
    }
  }, [showSortDropdown]);

  const handleSortChange = (field: 'price' | 'rating' | 'newest', order: 'asc' | 'desc') => {
    onSortChange({ field, order });
    setShowSortDropdown(false);
  };

  return (
    <div className="flex items-center gap-3 w-full sm:w-auto">
      {/* Sort Button */}
      <div className="relative w-full sm:w-auto" ref={sortRef}>
        <button
          onClick={() => setShowSortDropdown(!showSortDropdown)}
          className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          Sort
          <ChevronDown className="w-4 h-4" />
        </button>

        {showSortDropdown && (
          <div className={`absolute top-full mt-2 bg-background border border-border rounded-lg shadow-lg z-50 ${
            dropdownAlignment === 'left' ? 'left-0' : 'right-0'
          } w-11/12 sm:w-56 max-h-96 overflow-y-auto`}>
            <div className="p-2">
              {[
                { label: 'Latest', field: 'newest' as const, order: 'desc' as const },
                { label: 'Price: Low to High', field: 'price' as const, order: 'asc' as const },
                { label: 'Price: High to Low', field: 'price' as const, order: 'desc' as const },
                { label: 'Rating: High to Low', field: 'rating' as const, order: 'desc' as const },
                { label: 'Rating: Low to High', field: 'rating' as const, order: 'asc' as const },
              ].map((option) => (
                <button
                  key={option.label}
                  onClick={() => handleSortChange(option.field, option.order)}
                  className={`w-full text-left px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                    currentSort.field === option.field && currentSort.order === option.order
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground hover:bg-muted'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
