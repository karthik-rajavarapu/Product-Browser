import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export interface Product {
  id: string;
  name: string;
  brand: string;
  sellingPrice: number;
  mrp: number;
  discount: string;
  ratings: number;
  noOfRatings: number;
  details: string;
  category: string;
}

interface IndexEntry {
  category: string;
  fileName: string;
  productCount: number;
}

interface CategoryIndex {
  version: number;
  timestamp: number;
  categories: IndexEntry[];
}

const CATEGORIES = [
  { key: 'laptops', name: 'Laptops' },
  { key: 'mobiles', name: 'Mobiles' },
  { key: 'refrigerator', name: 'Refrigerators' },
  { key: 'smart_watch', name: 'Smart Watches' },
  { key: 'tv', name: 'TVs' },
  { key: 'washing_machine', name: 'Washing Machines' },
];

const DATA_DIR = path.join(process.cwd(), 'public', 'data');
const INDEX_FILE = path.join(DATA_DIR, 'index.json');

// Cache for parsed CSVs and index
let cache: {
  data: Map<string, Product[]>;
  index: CategoryIndex | null;
  lastModified: number;
} = {
  data: new Map(),
  index: null,
  lastModified: 0,
};

function getIndexPath() {
  return INDEX_FILE;
}

function initializeIndex(): CategoryIndex {
  const index: CategoryIndex = {
    version: Date.now(),
    timestamp: Date.now(),
    categories: [],
  };

  for (const cat of CATEGORIES) {
    const fileName = `flipkart_${cat.key}.csv`;
    const filePath = path.join(DATA_DIR, fileName);

    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter((line) => line.trim());
      const productCount = Math.max(0, lines.length - 1); // -1 for header

      index.categories.push({
        category: cat.name,
        fileName,
        productCount,
      });
    }
  }

  fs.writeFileSync(getIndexPath(), JSON.stringify(index, null, 2));
  return index;
}

function getOrCreateIndex(): CategoryIndex {
  try {
    if (fs.existsSync(getIndexPath())) {
      const data = fs.readFileSync(getIndexPath(), 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading index:', e);
  }

  return initializeIndex();
}

function parseCSV(filePath: string): Product[] {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Normalize line endings
    content = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      relax_quotes: true,
      trim: true,
    }) as any[];

    return records.map((record, idx) => {
      // Extract just the number from "Ratings" field (remove "RatingsM-oM-?M-=" or similar)
      let ratingValue = 0;
      if (record['Ratings']) {
        const match = String(record['Ratings']).match(/^([\d.]+)/);
        if (match) {
          ratingValue = parseFloat(match[1]);
        }
      }

      return {
        id: `${path.basename(filePath)}_${idx}`,
        name: (record['Name'] || '').trim(),
        brand: (record['Brand'] || '').trim(),
        sellingPrice: parseFloat(record['Selling Price']) || 0,
        mrp: parseFloat(record['MRP']) || 0,
        discount: (record['Discount'] || '0%').trim(),
        ratings: ratingValue,
        noOfRatings: parseInt(String(record['No_of_ratings']).match(/\d+/)?.[0] || '0') || 0,
        details: (record['Details'] || '').trim(),
        category: path.basename(filePath).replace('flipkart_', '').replace('.csv', ''),
      };
    });
  } catch (e) {
    console.error(`Error parsing CSV ${filePath}:`, e);
    return [];
  }
}

function loadCategoryData(category: string): Product[] {
  if (cache.data.has(category)) {
    return cache.data.get(category)!;
  }

  const fileName = `flipkart_${category.toLowerCase().replace(/\s+/g, '_')}.csv`;
  const filePath = path.join(DATA_DIR, fileName);
  const products = parseCSV(filePath);

  cache.data.set(category, products);
  return products;
}

export function getAllCategories(): string[] {
  const index = getOrCreateIndex();
  return index.categories.map((c) => c.category);
}

export function getProductCount(category: string): number {
  const index = getOrCreateIndex();
  const entry = index.categories.find((c) => c.category === category);
  return entry?.productCount || 0;
}

export interface FilterOptions {
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  brands?: string[];
  storage?: string[];
  ram?: string[];
  color?: string[];
}

export interface SortOption {
  field: 'price' | 'rating' | 'newest';
  order: 'asc' | 'desc';
}

export interface FilterMetadata {
  brands: string[];
  priceRange: { min: number; max: number };
  ratingRange: { min: number; max: number };
  storage: string[];
  ram: string[];
  color: string[];
}

export interface PaginatedResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  version: number;
  hasMore: boolean;
  filterMetadata?: FilterMetadata;
}

function extractSpecsFromDetails(details: string): { storage: string[]; ram: string[]; color: string[] } {
  const storage = new Set<string>();
  const ram = new Set<string>();
  const color = new Set<string>();

  // Extract storage (GB, TB)
  const storageMatches = details.match(/(\d+(?:\.\d+)?)\s*(gb|tb)\s*/gi);
  if (storageMatches) {
    storageMatches.forEach((match) => {
      const normalized = match.trim().toLowerCase();
      if (normalized.includes('gb') || normalized.includes('tb')) {
        storage.add(normalized);
      }
    });
  }

  // Extract RAM (GB)
  const ramMatches = details.match(/(\d+)\s*gb\s*(?:ram|memory)/gi);
  if (ramMatches) {
    ramMatches.forEach((match) => {
      const normalized = match.match(/(\d+)\s*gb/i)?.[0] || match.trim();
      ram.add(normalized.toLowerCase());
    });
  }

  // Extract colors (common colors)
  const colors = ['black', 'white', 'silver', 'gold', 'blue', 'red', 'green', 'purple', 'pink', 'gray', 'grey', 'brown'];
  colors.forEach((c) => {
    if (details.toLowerCase().includes(c)) {
      color.add(c);
    }
  });

  return {
    storage: Array.from(storage).sort(),
    ram: Array.from(ram).sort((a, b) => {
      const aNum = parseInt(a);
      const bNum = parseInt(b);
      return aNum - bNum;
    }),
    color: Array.from(color).sort(),
  };
}

function getFilterMetadata(products: Product[]): FilterMetadata {
  if (products.length === 0) {
    return {
      brands: [],
      priceRange: { min: 0, max: 0 },
      ratingRange: { min: 0, max: 5 },
      storage: [],
      ram: [],
      color: [],
    };
  }

  const brands = Array.from(new Set(products.map((p) => p.brand))).sort();
  const prices = products.map((p) => p.sellingPrice);
  const ratings = products.map((p) => p.ratings);
  
  // Extract all specs
  const allStorage = new Set<string>();
  const allRam = new Set<string>();
  const allColor = new Set<string>();

  products.forEach((product) => {
    const specs = extractSpecsFromDetails(product.details);
    specs.storage.forEach((s) => allStorage.add(s));
    specs.ram.forEach((r) => allRam.add(r));
    specs.color.forEach((c) => allColor.add(c));
  });

  return {
    brands,
    priceRange: {
      min: Math.min(...prices),
      max: Math.max(...prices),
    },
    ratingRange: {
      min: 0,
      max: 5,
    },
    storage: Array.from(allStorage).sort(),
    ram: Array.from(allRam).sort((a, b) => {
      const aNum = parseInt(a);
      const bNum = parseInt(b);
      return aNum - bNum;
    }),
    color: Array.from(allColor).sort(),
  };
}

function applyFilters(products: Product[], filters: FilterOptions): Product[] {
  return products.filter((product) => {
    // Price filter
    if (filters.minPrice !== undefined && product.sellingPrice < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && product.sellingPrice > filters.maxPrice) {
      return false;
    }

    // Rating filter
    if (filters.minRating !== undefined && product.ratings < filters.minRating) {
      return false;
    }

    // Brand filter
    if (
      filters.brands &&
      filters.brands.length > 0 &&
      !filters.brands.includes(product.brand)
    ) {
      return false;
    }

    // Storage filter
    if (filters.storage && filters.storage.length > 0) {
      const specs = extractSpecsFromDetails(product.details);
      const hasMatchingStorage = filters.storage.some((s) =>
        specs.storage.some((spec) => spec.includes(s.toLowerCase()))
      );
      if (!hasMatchingStorage) return false;
    }

    // RAM filter
    if (filters.ram && filters.ram.length > 0) {
      const specs = extractSpecsFromDetails(product.details);
      const hasMatchingRam = filters.ram.some((r) =>
        specs.ram.some((spec) => spec.includes(r.toLowerCase()))
      );
      if (!hasMatchingRam) return false;
    }

    // Color filter
    if (filters.color && filters.color.length > 0) {
      const specs = extractSpecsFromDetails(product.details);
      const hasMatchingColor = filters.color.some((c) =>
        specs.color.includes(c.toLowerCase())
      );
      if (!hasMatchingColor) return false;
    }

    return true;
  });
}

function applySorting(products: Product[], sort: SortOption): Product[] {
  const sorted = [...products];

  if (sort.field === 'price') {
    sorted.sort((a, b) =>
      sort.order === 'asc'
        ? a.sellingPrice - b.sellingPrice
        : b.sellingPrice - a.sellingPrice
    );
  } else if (sort.field === 'rating') {
    sorted.sort((a, b) =>
      sort.order === 'asc' ? a.ratings - b.ratings : b.ratings - a.ratings
    );
  } else if (sort.field === 'newest') {
    // Newest is already reverse order (first added last)
    if (sort.order === 'desc') {
      sorted.reverse();
    }
  }

  return sorted;
}

export function getProductsForCategory(
  category: string,
  page: number = 1,
  pageSize: number = 50,
  version?: number,
  filters?: FilterOptions,
  sort?: SortOption
): PaginatedResult {
  const index = getOrCreateIndex();

  // If no version provided, use current index version
  const targetVersion = version || index.version;

  // Load category data
  const allProducts = loadCategoryData(category);

  // Get filter metadata before filtering
  const filterMetadata = getFilterMetadata(allProducts);

  // Apply filters
  let filteredProducts = filters ? applyFilters(allProducts, filters) : allProducts;

  // Apply sorting (default to newest)
  const sortBy = sort || { field: 'newest', order: 'desc' };
  const sortedProducts = applySorting(filteredProducts, sortBy);

  // Calculate pagination
  const totalProducts = sortedProducts.length;
  const totalPages = Math.ceil(totalProducts / pageSize);
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const products = sortedProducts.slice(start, end);

  return {
    products,
    total: totalProducts,
    page,
    pageSize,
    totalPages,
    version: targetVersion,
    hasMore: page < totalPages,
    filterMetadata,
  };
}

export function addProductToCategory(
  category: string,
  productData: {
    name: string;
    brand: string;
    sellingPrice: number;
    mrp: number;
    discount: string;
    ratings: number;
    noOfRatings: number;
    details: string;
  }
): boolean {
  try {
    const fileName = `flipkart_${category.toLowerCase().replace(/\s+/g, '_')}.csv`;
    const filePath = path.join(DATA_DIR, fileName);

    if (!fs.existsSync(filePath)) {
      return false;
    }

    // Read existing content
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    // Create new row
    const newRow = [
      productData.name,
      productData.brand,
      productData.sellingPrice,
      productData.mrp,
      productData.discount,
      productData.ratings,
      productData.noOfRatings,
      productData.details,
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',');

    // Append new product
    const updatedContent = content.endsWith('\n')
      ? content + newRow + '\n'
      : content + '\n' + newRow + '\n';

    fs.writeFileSync(filePath, updatedContent, 'utf-8');

    // Clear cache for this category to force reload
    cache.data.delete(category);

    // Update index with new version to signal data change
    const index = getOrCreateIndex();
    index.version = Date.now();
    index.timestamp = Date.now();

    // Update product count for this category
    const categoryEntry = index.categories.find((c) => c.category === category);
    if (categoryEntry) {
      categoryEntry.productCount += 1;
    }

    fs.writeFileSync(getIndexPath(), JSON.stringify(index, null, 2));

    return true;
  } catch (e) {
    console.error('Error adding product:', e);
    return false;
  }
}

export function updateIndexVersion(): void {
  const index = getOrCreateIndex();
  index.version = Date.now();
  index.timestamp = Date.now();
  fs.writeFileSync(getIndexPath(), JSON.stringify(index, null, 2));
  cache.data.clear();
}
