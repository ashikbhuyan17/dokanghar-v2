'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Eye } from 'lucide-react';
import ReturnsTable from '@/components/user/returns-cancellations/ReturnsTable';
import RequestReturnModal from '@/components/user/returns-cancellations/RequestReturnModal';
import ReturnDetailsModal from '@/components/user/returns-cancellations/ReturnDetailsModal';

const pageShellClass =
  'space-y-4 py-3 sm:space-y-5 md:px-4 md:py-6 lg:px-6';

const cardClass = 'border-0 bg-transparent shadow-none';

export default function ReturnsAndCancellationsPage() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<unknown>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hasReturns, setHasReturns] = useState(true);

  const handleViewDetails = (returnItem: unknown) => {
    setSelectedReturn(returnItem);
    setIsDetailsModalOpen(true);
  };

  const handleRequestReturn = () => {
    setIsRequestModalOpen(true);
  };

  if (!hasReturns) {
    return (
      <div className={pageShellClass}>
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
            Returns &amp; Cancellations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your return and cancellation requests
          </p>
        </div>

        <Card className={cardClass}>
          <CardContent className="px-0 py-10 text-center sm:py-12">
            <div className="mb-6">
              <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Eye className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              No Returns or Cancellations Yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              You haven&apos;t made any return or cancellation requests yet.
              Browse your orders to get started.
            </p>
            <Button className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90">
              View My Orders
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className={pageShellClass}>
        <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
              Returns &amp; Cancellations
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your return and cancellation requests
            </p>
          </div>
          <Button
            onClick={handleRequestReturn}
            className="flex w-full shrink-0 items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto md:mt-0"
          >
            <Plus className="h-4 w-4" />
            <span className="text-sm sm:text-base">
              Request Return or Cancellation
            </span>
          </Button>
        </div>

        <Card className={cardClass}>
          <CardHeader className="px-0 pb-3 sm:pb-4">
            <CardTitle className="text-lg sm:text-xl">Your Requests</CardTitle>
            <CardDescription className="text-sm">
              View and manage all your return and cancellation requests
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <ReturnsTable onViewDetails={handleViewDetails} />
          </CardContent>
        </Card>
      </div>

      <RequestReturnModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
      <ReturnDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        returnItem={selectedReturn}
      />
    </>
  );
}
