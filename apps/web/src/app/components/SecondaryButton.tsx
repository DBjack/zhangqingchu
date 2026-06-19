import type { ReactNode } from "react";

interface SecondaryButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

// 白底蓝边次按钮
export function SecondaryButton({ children, onClick, className = "" }: SecondaryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[#2563EB] bg-white text-[17px] font-semibold text-[#2563EB] transition-transform active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}
