import type { CategoryKey } from "../data/mockData";

interface CategoryChipProps {
  category: CategoryKey;
}

// 分类标签配色：餐饮绿 / 交通蓝 / 购物紫 / 日用超市绿 / 娱乐青 / 待确认黄边
const styles: Record<CategoryKey, { bg: string; color: string; border?: string }> = {
  餐饮: { bg: "#ECFDF5", color: "#10B981" },
  交通: { bg: "#EFF6FF", color: "#2563EB" },
  购物: { bg: "#F5F3FF", color: "#8B5CF6" },
  日用超市: { bg: "#ECFDF5", color: "#10B981" },
  娱乐: { bg: "#F0FDFA", color: "#14B8A6" },
  其他: { bg: "#F1F5F9", color: "#64748B" },
  待确认: { bg: "#FFFBEB", color: "#F59E0B", border: "#F59E0B" },
};

export function CategoryChip({ category }: CategoryChipProps) {
  const s = styles[category];
  return (
    <span
      className="inline-flex items-center rounded-xl px-2.5 py-1 text-[12px] font-medium"
      style={{
        backgroundColor: s.bg,
        color: s.color,
        border: s.border ? `1px solid ${s.border}` : "1px solid transparent",
      }}
    >
      {category}
    </span>
  );
}
