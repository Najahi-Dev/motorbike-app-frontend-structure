import { cn } from "@/utils/cn";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: "blue" | "green" | "amber" | "red" | "purple";
}

const colorClasses: Record<string, { bg: string; icon: string }> = {
  blue: { bg: "bg-blue-50", icon: "text-blue-600" },
  green: { bg: "bg-emerald-50", icon: "text-emerald-600" },
  amber: { bg: "bg-amber-50", icon: "text-amber-600" },
  red: { bg: "bg-red-50", icon: "text-red-600" },
  purple: { bg: "bg-purple-50", icon: "text-purple-600" },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  color = "blue",
}: StatCardProps) {
  const colors = colorClasses[color];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm card-hover transition-all duration-300 h-full">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1.5 min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-500 truncate lg:text-sm">
            {title}
          </p>
          <p className="text-lg font-bold text-slate-900 number-animate truncate lg:text-xl xl:text-2xl">
            {value}
          </p>
          {trend && (
            <p
              className={cn(
                "text-xs font-medium animate-count-up",
                trendUp ? "text-emerald-600" : "text-red-500",
              )}
            >
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        <div
          className={cn(
            "rounded-lg p-2 transition-transform duration-300 hover:scale-110 shrink-0 lg:rounded-xl lg:p-3",
            colors.bg,
          )}
        >
          <Icon size={20} className={cn(colors.icon, "lg:w-6 lg:h-6")} />
        </div>
      </div>
    </div>
  );
}
