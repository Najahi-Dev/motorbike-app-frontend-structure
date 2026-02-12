import { cn } from "@/utils/cn";
import { ButtonSpinner } from "./Loader";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<string, string> = {
  primary:
    "bg-[#1e3a5f] hover:bg-[#2d5a8e] text-white shadow-sm hover:shadow-md",
  secondary: "bg-slate-100 hover:bg-slate-200 text-slate-700",
  danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md",
  ghost: "hover:bg-slate-100 text-slate-700",
  outline:
    "border border-slate-300 hover:bg-slate-50 text-slate-700 hover:border-slate-400",
};

const sizeClasses: Record<string, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "btn-press inline-flex items-center justify-center gap-2 rounded-lg font-medium",
        "transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40",
        "active:scale-[0.97]",
        variantClasses[variant],
        sizeClasses[size],
        (disabled || loading) && "cursor-not-allowed opacity-50",
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <ButtonSpinner />}
      {children}
    </button>
  );
}
