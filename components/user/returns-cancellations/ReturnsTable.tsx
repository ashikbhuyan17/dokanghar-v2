'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import Image from 'next/image';

interface ReturnsTableProps {
  onViewDetails: (item: unknown) => void;
}

const thClass =
  'whitespace-nowrap px-3 py-2.5 text-left text-xs font-semibold text-foreground sm:px-4 sm:py-3 sm:text-sm';

const tdClass = 'whitespace-nowrap px-3 py-3 text-sm sm:px-4 sm:py-4';

export default function ReturnsTable({ onViewDetails }: ReturnsTableProps) {
  const returns = [
    {
      id: 'ORD-001',
      product: {
        name: 'Organic Tomatoes (1kg)',
        image:
          'https://images.unsplash.com/photo-1647377502180-7604b5470dbe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1025',
      },
      dateRequested: '2024-10-20',
      status: 'Return Approved',
      statusType: 'approved',
      reason: 'Product damaged during delivery',
      refundAmount: '$12.99',
    },
    {
      id: 'ORD-002',
      product: {
        name: 'Whole Wheat Bread',
        image:
          'https://images.unsplash.com/photo-1647377502180-7604b5470dbe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1025',
      },
      dateRequested: '2024-10-18',
      status: 'Refunded',
      statusType: 'refunded',
      reason: 'Expired before delivery',
      refundAmount: '$4.50',
    },
    {
      id: 'ORD-003',
      product: {
        name: 'Greek Yogurt (500g)',
        image:
          'https://images.unsplash.com/photo-1647377502180-7604b5470dbe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1025',
      },
      dateRequested: '2024-10-15',
      status: 'Return Requested',
      statusType: 'pending',
      reason: 'Wrong item received',
      refundAmount: 'Pending',
    },
    {
      id: 'ORD-004',
      product: {
        name: 'Almond Milk (1L)',
        image:
          'https://images.unsplash.com/photo-1647377502180-7604b5470dbe?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1025',
      },
      dateRequested: '2024-10-10',
      status: 'Cancelled',
      statusType: 'cancelled',
      reason: 'Order cancelled by customer',
      refundAmount: '$6.99',
    },
  ];

  const getStatusBadgeVariant = (statusType: string) => {
    switch (statusType) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <table className="w-max min-w-full border-collapse">
        <thead>
          <tr>
            <th className={thClass}>Order ID</th>
            <th className={thClass}>Product</th>
            <th className={thClass}>Date requested</th>
            <th className={thClass}>Status</th>
            <th className={thClass}>Reason</th>
            <th className={thClass}>Refund</th>
            <th className={thClass}>Action</th>
          </tr>
        </thead>
        <tbody>
          {returns.map((item) => (
            <tr
              key={item.id}
              className="transition-colors hover:bg-muted/40"
            >
              <td className={`${tdClass} font-medium text-foreground`}>
                {item.id}
              </td>
              <td className={`${tdClass} min-w-[12rem] max-w-[16rem] whitespace-normal`}>
                <div className="flex min-w-[11rem] items-center gap-2 sm:gap-3">
                  <Image
                    width={48}
                    height={48}
                    src={item.product.image || '/placeholder.svg'}
                    alt={item.product.name}
                    className="h-10 w-10 shrink-0 rounded object-cover bg-muted sm:h-12 sm:w-12"
                  />
                  <span className="line-clamp-2 text-sm text-foreground">
                    {item.product.name}
                  </span>
                </div>
              </td>
              <td className={`${tdClass} text-foreground`}>
                {new Date(item.dateRequested).toLocaleDateString()}
              </td>
              <td className={tdClass}>
                <Badge
                  className={`${getStatusBadgeVariant(item.statusType)} border-0 whitespace-nowrap`}
                >
                  {item.status}
                </Badge>
              </td>
              <td
                className={`${tdClass} max-w-[10rem] truncate text-foreground sm:max-w-xs`}
                title={item.reason}
              >
                {item.reason}
              </td>
              <td className={`${tdClass} font-medium text-foreground`}>
                {item.refundAmount}
              </td>
              <td className={tdClass}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDetails(item)}
                  className="text-primary hover:bg-primary/10 hover:text-primary/80"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
