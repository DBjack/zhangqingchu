import type { ReactNode } from "react";

interface GradientButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

// 蓝绿渐变主按钮
export function GradientButton({ children, onClick, className = "" }: GradientButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[18px] font-semibold text-white transition-transform active:scale-[0.98] ${className}`}
      style={{
        background: "linear-gradient(135deg, #2563EB 0%, #2DD4BF 100%)",
        boxShadow: "0 12px 24px rgba(37,99,235,0.24)",
      }}
    >
      {children}
    </button>
  );
}
