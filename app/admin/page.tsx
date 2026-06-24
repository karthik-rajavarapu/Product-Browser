import AdminForm from '@/components/AdminForm';
import Link from 'next/link';

export const metadata = {
  title: 'Admin - Add Products',
  description: 'Admin panel to add new products',
};

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
            <Link
              href="/"
              className="px-4 py-2 rounded-md border border-border text-foreground hover:bg-muted transition-colors text-sm font-medium"
            >
              Back to Browse
            </Link>
          </div>
          <p className="text-muted-foreground mt-2">Add new products to your catalog</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-card rounded-lg border border-border p-8">
          <AdminForm />
        </div>

        {/* Instructions */}
        <div className="mt-12 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              Instructions
            </h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  1
                </span>
                <span>
                  Select a category from the dropdown. The product will be added to that
                  category&apos;s CSV file.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  2
                </span>
                <span>
                  Fill in all required fields (marked with *). At least product name, brand,
                  selling price, and MRP are mandatory.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  3
                </span>
                <span>
                  The selling price must be less than or equal to the MRP. Discount will be
                  calculated automatically.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  4
                </span>
                <span>
                  Optional fields (ratings, number of ratings, details) can be left blank if
                  not available.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  5
                </span>
                <span>
                  Click &apos;Add Product&apos; to submit. The product will be appended to the
                  category&apos;s CSV file and will appear in the browsing interface.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  6
                </span>
                <span>
                  The system maintains data consistency while browsing. All visitors will see
                  consistent data without duplicates or missing products.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
              Note on Data Storage
            </h3>
            <p className="text-sm text-blue-800 dark:text-blue-300">
              Products are stored in CSV files located in the &apos;public/data&apos; directory. Each
              category has its own CSV file (e.g., flipkart_mobiles.csv, flipkart_laptops.csv).
              New products are automatically appended to the appropriate category file.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
