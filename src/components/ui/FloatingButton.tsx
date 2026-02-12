import { Plus } from "lucide-react";
import { cn } from "@/utils/cn";

interface FloatingButtonProps {
  onClick: () => void;
  className?: string;
}

export function FloatingButton({ onClick, className }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full",
        "bg-[#1e3a5f] text-white shadow-lg shadow-blue-900/30",
        "transition-all duration-300 hover:scale-110 active:scale-90",
        "animate-bounce-in animate-pulse-glow",
        className,
      )}
    >
      <Plus size={28} className="transition-transform duration-200" />
    </button>
  );
}
