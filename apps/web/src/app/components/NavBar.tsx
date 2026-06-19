import { ChevronLeft } from "lucide-react";
import { Capsule } from "./Capsule";

interface NavBarProps {
  title: string;
  onBack?: () => void;
}

// 二级页导航栏：返回箭头 + 居中标题 + 右侧胶囊
export function NavBar({ title, onBack }: NavBarProps) {
  return (
    <div className="relative flex h-11 items-center justify-between px-4">
      <button
        type="button"
        onClick={onBack}
        className="flex h-8 w-8 items-center justify-center rounded-full active:scale-95"
        aria-label="返回"
      >
        <ChevronLeft size={26} className="text-[#0F172A]" strokeWidth={2.5} />
      </button>
      <span className="absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold text-[#0F172A]">
        {title}
      </span>
      <Capsule />
    </div>
  );
}
