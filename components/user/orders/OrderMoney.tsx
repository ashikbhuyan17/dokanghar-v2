import { formatAmount } from '@/lib/currency';
import { cn } from '@/lib/utils';

type Props = {
  amount: string | number;
  className?: string;
};

export default function OrderMoney({ amount, className }: Props) {
  return (
    <span className={cn('tabular-nums', className)}>
      <span className="font-bold">Tk </span>
      {formatAmount(amount)}
    </span>
  );
}
