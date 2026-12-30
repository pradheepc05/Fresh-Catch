import React from 'react';

type BadgeVariant = 
  | 'fresh' | 'chilled' | 'frozen' | 'dried'
  | 'in_stock' | 'low_stock' | 'out_of_stock'
  | 'new_order' | 'confirmed' | 'preparing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  | 'paid' | 'pending' | 'failed'
  | 'vip' | 'active' | 'blocked'
  | 'super_admin' | 'manager' | 'inventory' | 'order_mgr' | 'support';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant | string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant, size = 'sm' }) => {
  let colorClasses = 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';

  const v = variant?.toLowerCase();

  if (v?.includes('fresh') || v === 'in_stock' || v === 'delivered' || v === 'paid' || v === 'active' || v === 'vip') {
    colorClasses = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50';
  } else if (v?.includes('chilled') || v === 'shipped' || v === 'packed' || v === 'confirmed') {
    colorClasses = 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/50';
  } else if (v?.includes('frozen') || v === 'preparing' || v === 'new_order' || v === 'pending') {
    colorClasses = 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50';
  } else if (v?.includes('dried') || v === 'low_stock') {
    colorClasses = 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border border-orange-200 dark:border-orange-800/50';
  } else if (v === 'out_of_stock' || v === 'cancelled' || v === 'refunded' || v === 'failed' || v === 'blocked') {
    colorClasses = 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50';
  } else if (v === 'super_admin') {
    colorClasses = 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800/50';
  }

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs font-semibold' : 'px-3 py-1 text-sm font-semibold';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${sizeClasses} ${colorClasses}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
      {label}
    </span>
  );
};
