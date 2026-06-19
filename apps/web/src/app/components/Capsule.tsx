import { MoreHorizontal, Disc } from "lucide-react";

// 微信小程序右上角胶囊按钮（··· + 圆形图标）
export function Capsule() {
  return (
    <div className="flex h-8 w-[88px] items-center justify-between rounded-full border border-[#E5E7EB] bg-white/90 px-3 backdrop-blur">
      <MoreHorizontal size={18} className="text-[#0F172A]" strokeWidth={2.5} />
      <span className="h-4 w-px bg-[#E5E7EB]" />
      <Disc size={16} className="text-[#0F172A]" strokeWidth={2} />
    </div>
  );
}
