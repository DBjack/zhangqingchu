import { motion } from "motion/react";
import {
  Wallet,
  ChevronRight,
  Sparkles,
  Tags,
  ShieldCheck,
  Trash2,
  Headphones,
  User,
} from "lucide-react";
import { Capsule } from "../Capsule";
import { Card } from "../Card";
import { TrustCard } from "../TrustCard";
import { mineHistory, type PageKey } from "../../data/mockData";

interface MinePageProps {
  onNavigate: (page: PageKey) => void;
}

const settings = [
  { id: "s1", icon: Tags, label: "分类规则", desc: "管理智能分类与自定义规则", color: "#2563EB", bg: "#EFF6FF" },
  { id: "s2", icon: ShieldCheck, label: "隐私说明", desc: "了解本地优先与数据安全", color: "#10B981", bg: "#ECFDF5" },
  { id: "s3", icon: Trash2, label: "清除本地数据", desc: "删除已导入的账单与缓存", color: "#F97316", bg: "#FFF7ED" },
  { id: "s4", icon: Headphones, label: "联系客服", desc: "遇到问题随时联系我们", color: "#8B5CF6", bg: "#F5F3FF" },
];

export function MinePage({ onNavigate }: MinePageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="px-5 pb-28"
    >
      {/* 顶部 Logo + 胶囊 */}
      <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
          >
            <Wallet size={18} className="text-white" strokeWidth={2.4} />
          </div>
          <span className="text-[18px] font-bold text-[#0F172A]">账清楚</span>
        </div>
        <Capsule />
      </div>

      {/* 用户信息 */}
      <Card className="mt-2 p-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full"
            style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
          >
            <User size={26} className="text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-bold text-[#0F172A]">小清楚</span>
              <span className="rounded-md bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                普通用户
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[12px] text-[#64748B]">
              <ShieldCheck size={13} className="text-[#14B8A6]" /> 本地优先，隐私友好
            </p>
          </div>
          <ChevronRight size={18} className="text-[#CBD5E1]" />
        </div>
      </Card>

      {/* 历史账单横向卡片 */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[16px] font-bold text-[#0F172A]">历史账单</span>
          <button className="flex items-center text-[12px] text-[#94A3B8]" onClick={() => onNavigate("report")}>
            全部记录 <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {mineHistory.map((h) => (
            <Card key={h.id} className="w-[110px] shrink-0 p-3" style={{ cursor: "pointer" }}>
              <p className="text-[14px] font-bold text-[#0F172A]">{h.month}</p>
              <p className="text-[10px] text-[#94A3B8]">{h.year}</p>
              <p className="mt-2 text-[14px] font-bold text-[#0F172A]">{h.amount}</p>
              <p className="mt-0.5 text-[10px]" style={{ color: h.down ? "#10B981" : "#EF4444" }}>
                环比 {h.delta}
              </p>
            </Card>
          ))}
          {mineHistory.length === 0 && (
            <Card className="w-full p-5 text-center">
              <p className="text-[14px] font-semibold text-[#0F172A]">暂无历史账单</p>
              <p className="mt-1 text-[11px] text-[#94A3B8]">完成首次导入后会显示在这里</p>
            </Card>
          )}
        </div>
      </div>

      {/* 设置菜单 */}
      <Card className="mt-5 overflow-hidden p-0">
        {settings.map((s, i) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-[#F8FAFC]"
              style={{ borderTop: i === 0 ? "none" : "1px solid #F1F5F9" }}
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: s.bg }}
              >
                <Icon size={18} style={{ color: s.color }} strokeWidth={2.2} />
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-[#0F172A]">{s.label}</p>
                <p className="text-[11px] text-[#94A3B8]">{s.desc}</p>
              </div>
              <ChevronRight size={18} className="text-[#CBD5E1]" />
            </button>
          );
        })}
      </Card>

      {/* 隐私信任卡片 */}
      <div className="mt-5">
        <TrustCard />
      </div>

      {/* 版本信息 */}
      <p className="mt-5 text-center text-[12px] text-[#94A3B8]">账清楚 v1.0.0</p>
    </motion.div>
  );
}
