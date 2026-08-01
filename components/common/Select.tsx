'use client';

import { useEffect, useState } from 'react';
import {
  Select as SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export function toSelectOptions(
  values: readonly string[],
  labelFn?: (value: string) => string,
): SelectOption[] {
  return values.map((value) => ({
    value,
    label: labelFn ? labelFn(value) : value,
  }));
}

function usePreventScrollShift(open: boolean) {
  useEffect(() => {
    if (!open) return;

    const fix = () => {
      document.body.style.setProperty('padding-right', '0', 'important');
      document.body.style.setProperty('margin-right', '0', 'important');
      document.body.style.setProperty(
        '--removed-body-scroll-bar-size',
        '0px',
        'important',
      );
    };

    fix();
    const observer = new MutationObserver(fix);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'data-scroll-locked'],
    });

    return () => observer.disconnect();
  }, [open]);
}

type SelectProps = {
  id?: string;
  value?: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'default';
  triggerClassName?: string;
  contentClassName?: string;
  align?: 'start' | 'center' | 'end';
};

export default function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  disabled = false,
  invalid = false,
  fullWidth = true,
  size = 'default',
  triggerClassName,
  contentClassName,
  align = 'start',
}: SelectProps) {
  const [open, setOpen] = useState(false);
  usePreventScrollShift(open);

  return (
    <div className="relative min-w-0 w-full max-w-full overflow-hidden">
      <SelectRoot
        open={open}
        onOpenChange={setOpen}
        value={value?.trim() ? value : undefined}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          size={size}
          aria-invalid={invalid}
          className={cn(
            fullWidth && 'w-full min-w-0 max-w-full',
            !fullWidth && 'w-auto',
            invalid && 'border-destructive',
            triggerClassName,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          align={align}
          position="popper"
          sideOffset={4}
          className={cn(
            'w-[var(--radix-select-trigger-width)] max-w-[var(--radix-select-trigger-width)] min-w-0',
            contentClassName,
          )}
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="truncate"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
    </div>
  );
}
