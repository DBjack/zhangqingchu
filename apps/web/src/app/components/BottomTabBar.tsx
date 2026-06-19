import { Home, PieChart, User } from "lucide-react";
import type { PageKey } from "../data/mockData";

interface BottomTabBarProps {
  active: "home" | "report" | "mine";
  onChange: (page: PageKey) => void;
}

const tabs = [
  { key: "home" as const, label: "首页", icon: Home, target: "home" as PageKey },
  { key: "report" as const, label: "报表", icon: PieChart, target: "report" as PageKey },
  { key: "mine" as const, label: "我的", icon: User, target: "mine" as PageKey },
];

// 底部 TabBar：首页 / 报表 / 我的
export function BottomTabBar({ active, onChange }: BottomTabBarProps) {
  return (
    <div
      className="absolute inset-x-0 bottom-0 z-20 rounded-t-[28px] bg-white pt-2.5 pb-7"
      style={{ boxShadow: "0 -8px 28px rgba(15,23,42,0.06)" }}
    >
      <div className="flex items-center justify-around px-6">
        {tabs.map(({ key, label, icon: Icon, target }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(target)}
              className="flex flex-1 flex-col items-center gap-1 active:scale-95"
            >
              <Icon
                size={24}
                strokeWidth={isActive ? 2.5 : 2}
                style={{ color: isActive ? "#2563EB" : "#94A3B8" }}
              />
              <span
                className="text-[11px]"
                style={{
                  color: isActive ? "#2563EB" : "#94A3B8",
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
