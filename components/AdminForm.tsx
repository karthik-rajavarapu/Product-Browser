'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface FormData {
  category: string;
  name: string;
  brand: string;
  sellingPrice: string;
  mrp: string;
  ratings: string;
  noOfRatings: string;
  details: string;
}

export default function AdminForm() {
  const [categories, setCategories] = useState<string[]>([]);
  const [formData, setFormData] = useState<FormData>({
    category: '',
    name: '',
    brand: '',
    sellingPrice: '',
    mrp: '',
    ratings: '',
    noOfRatings: '',
    details: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setCategories(data.categories || []);
        if (data.categories && data.categories.length > 0) {
          setFormData((prev) => ({
            ...prev,
            category: data.categories[0],
          }));
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setMessage({
          type: 'error',
          text: 'Failed to load categories',
        });
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.category) return 'Category is required';
    if (!formData.name.trim()) return 'Product name is required';
    if (!formData.brand.trim()) return 'Brand is required';
    if (!formData.sellingPrice || isNaN(parseFloat(formData.sellingPrice))) {
      return 'Valid selling price is required';
    }
    if (!formData.mrp || isNaN(parseFloat(formData.mrp))) {
      return 'Valid MRP is required';
    }
    if (parseFloat(formData.sellingPrice) > parseFloat(formData.mrp)) {
      return 'Selling price cannot be higher than MRP';
    }
    if (formData.ratings && isNaN(parseFloat(formData.ratings))) {
      return 'Ratings must be a valid number';
    }
    if (formData.noOfRatings && isNaN(parseInt(formData.noOfRatings))) {
      return 'Number of ratings must be a valid number';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validate form
    const validationError = validateForm();
    if (validationError) {
      setMessage({
        type: 'error',
        text: validationError,
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/admin/add-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: formData.category,
          name: formData.name,
          brand: formData.brand,
          sellingPrice: parseFloat(formData.sellingPrice),
          mrp: parseFloat(formData.mrp),
          ratings: formData.ratings ? parseFloat(formData.ratings) : 0,
          noOfRatings: formData.noOfRatings ? parseInt(formData.noOfRatings) : 0,
          details: formData.details,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add product');
      }

      setMessage({
        type: 'success',
        text: 'Product added successfully!',
      });

      // Reset form
      setFormData({
        category: categories[0] || '',
        name: '',
        brand: '',
        sellingPrice: '',
        mrp: '',
        ratings: '',
        noOfRatings: '',
        details: '',
      });

      // Clear success message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to add product',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Messages */}
      {message && (
        <div
          className={`flex items-center gap-3 p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
          )}
          <p
            className={`text-sm font-medium ${
              message.type === 'success'
                ? 'text-green-800 dark:text-green-200'
                : 'text-red-800 dark:text-red-200'
            }`}
          >
            {message.text}
          </p>
        </div>
      )}

      {/* Category */}
      <div>
        <label
          htmlFor="category"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Category
        </label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Product Name */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Product Name *
        </label>
        <input
          id="name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., Samsung Galaxy S23"
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
        />
      </div>

      {/* Brand */}
      <div>
        <label
          htmlFor="brand"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Brand *
        </label>
        <input
          id="brand"
          type="text"
          name="brand"
          value={formData.brand}
          onChange={handleChange}
          placeholder="e.g., Samsung"
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
        />
      </div>

      {/* Prices */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="sellingPrice"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Selling Price (₹) *
          </label>
          <input
            id="sellingPrice"
            type="number"
            name="sellingPrice"
            value={formData.sellingPrice}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
          />
        </div>
        <div>
          <label
            htmlFor="mrp"
            className="block text-sm font-medium text-foreground mb-2"
          >
            MRP (₹) *
          </label>
          <input
            id="mrp"
            type="number"
            name="mrp"
            value={formData.mrp}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
          />
        </div>
      </div>

      {/* Ratings */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="ratings"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Ratings (0-5)
          </label>
          <input
            id="ratings"
            type="number"
            name="ratings"
            value={formData.ratings}
            onChange={handleChange}
            placeholder="4.5"
            step="0.1"
            min="0"
            max="5"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
          />
        </div>
        <div>
          <label
            htmlFor="noOfRatings"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Number of Ratings
          </label>
          <input
            id="noOfRatings"
            type="number"
            name="noOfRatings"
            value={formData.noOfRatings}
            onChange={handleChange}
            placeholder="1200"
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100"
          />
        </div>
      </div>

      {/* Details */}
      <div>
        <label
          htmlFor="details"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Product Details
        </label>
        <textarea
          id="details"
          name="details"
          value={formData.details}
          onChange={handleChange}
          placeholder="Enter product description and specifications..."
          rows={4}
          className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:opacity-100 resize-none"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Adding Product...' : 'Add Product'}
      </button>
    </form>
  );
}
