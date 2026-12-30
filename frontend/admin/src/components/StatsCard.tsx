import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
  icon: LucideIcon;
  iconBgColor?: string;
  iconTextColor?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  subtext,
  icon: Icon,
  iconBgColor = 'bg-[#E7180B]/10',
  iconTextColor = 'text-[#E7180B]'
}) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-xs border border-slate-100 dark:border-slate-700/60 hover:shadow-sm transition-all">
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2 rounded-lg ${iconBgColor} ${iconTextColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
              isPositive
                ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400'
                : 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-400'
            }`}
          >
            {isPositive ? '+' : ''}{change}
          </span>
        )}
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">{title}</p>
      <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-white tracking-tight">{value}</h3>
      {subtext && (
        <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">{subtext}</p>
      )}
    </div>
  );
};
