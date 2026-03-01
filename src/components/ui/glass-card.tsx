import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function GlassCard({ children, className, onClick }: GlassCardProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "bg-slate-900/40 backdrop-blur-md border border-slate-800/50 rounded-2xl shadow-xl transition-all duration-300",
        onClick && "cursor-pointer hover:border-blue-500/30 hover:bg-slate-900/60",
        className
      )}
    >
      {children}
    </div>
  );
}
