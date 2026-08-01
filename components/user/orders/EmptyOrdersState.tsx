import Link from 'next/link';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function EmptyOrdersState() {
  return (
    <section className="py-3 md:px-4 md:py-6 lg:px-6">
      <h1 className="text-xl font-bold text-slate-900">My Orders</h1>
      <p className="mt-0.5 text-sm text-slate-500">Your order history</p>

      <div className="mx-auto mt-6 max-w-md rounded-lg border border-slate-200 bg-white px-4 py-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Package className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          No orders yet
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Orders you place will show up here.
        </p>
        <Button asChild size="sm" className="mt-4 rounded-lg bg-primary hover:bg-primary/90">
          <Link href="/">Browse products</Link>
        </Button>
      </div>
    </section>
  );
}
