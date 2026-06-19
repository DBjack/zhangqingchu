import type { ReactNode, CSSProperties } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

// 通用白卡：20px 圆角、柔和阴影、浅边框
export function Card({ children, className = "", style }: CardProps) {
  return (
    <div
      className={`rounded-[20px] border border-[#E5E7EB]/70 bg-white ${className}`}
      style={{ boxShadow: "0 12px 32px rgba(15,23,42,0.06)", ...style }}
    >
      {children}
    </div>
  );
}
