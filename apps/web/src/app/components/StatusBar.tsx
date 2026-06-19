import { Signal, Wifi, BatteryFull } from "lucide-react";

// 微信小程序顶部状态栏（时间 + 信号 / Wifi / 电量）
export function StatusBar() {
  return (
    <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[#0F172A]">
      <span className="text-[15px] font-semibold tracking-wide">9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal size={16} strokeWidth={2.5} />
        <Wifi size={16} strokeWidth={2.5} />
        <BatteryFull size={20} strokeWidth={2} />
      </div>
    </div>
  );
}
