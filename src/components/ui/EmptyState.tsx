import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 animate-bounce-in">
        <Icon size={40} className="text-slate-400" />
      </div>
      <h3 className="mb-1 text-lg font-semibold text-slate-700 animate-fade-in stagger-2">
        {title}
      </h3>
      <p className="text-sm text-slate-500 animate-fade-in stagger-3">
        {description}
      </p>
    </div>
  );
}
