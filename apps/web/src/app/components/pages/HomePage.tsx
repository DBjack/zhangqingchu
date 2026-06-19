import { motion } from "motion/react";
import {
  Wallet,
  ArrowRight,
  Tags,
  BarChart3,
  Sparkles,
  Lock,
  ChevronRight,
  FileText,
  CreditCard,
  Smartphone,
} from "lucide-react";
import { Capsule } from "../Capsule";
import { GradientButton } from "../GradientButton";
import { SecondaryButton } from "../SecondaryButton";
import { TrustCard } from "../TrustCard";
import { Card } from "../Card";
import { recentReports, type PageKey } from "../../data/mockData";

interface HomePageProps {
  onNavigate: (page: PageKey) => void;
}

const features = [
  { id: "f1", icon: Tags, label: "自动分类", desc: "智能识别消费类别", color: "#2563EB", bg: "#EFF6FF" },
  { id: "f2", icon: BarChart3, label: "月度报告", desc: "一目了然看清支出", color: "#14B8A6", bg: "#F0FDFA" },
  { id: "f3", icon: Sparkles, label: "AI 建议", desc: "智能消费优化建议", color: "#8B5CF6", bg: "#F5F3FF" },
  { id: "f4", icon: Lock, label: "隐私保护", desc: "最小化数据处理", color: "#10B981", bg: "#ECFDF5" },
];

export function HomePage({ onNavigate }: HomePageProps) {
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

      {/* Hero */}
      <div className="relative mt-3 overflow-hidden rounded-[28px] p-5"
        style={{ background: "linear-gradient(180deg,#F8FBFF 0%,#EEF6FF 100%)" }}>
        <div className="relative z-10 max-w-[62%]">
          <h1 className="text-[26px] font-bold leading-[1.3] text-[#0F172A]">
            每月 <span className="text-[#2563EB]">5 分钟</span>，
            <br />自动整理微信、支付宝、银行卡账单
          </h1>
          <p className="mt-2 text-[13px] text-[#64748B]">
            自动分类 · 智能记账 · 清晰掌握每一笔
          </p>
        </div>
        {/* 轻量账单插画 */}
        <div className="pointer-events-none absolute -right-2 top-6 z-0">
          <div
            className="flex h-28 w-24 rotate-6 items-center justify-center rounded-2xl"
            style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)", boxShadow: "0 18px 48px rgba(37,99,235,0.24)" }}
          >
            <FileText size={44} className="text-white/90" strokeWidth={1.6} />
          </div>
          <div className="absolute -left-5 top-14 flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-md">
            <Smartphone size={16} className="text-[#10B981]" />
          </div>
          <div className="absolute -bottom-3 left-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-md">
            <CreditCard size={16} className="text-[#2563EB]" />
          </div>
        </div>
      </div>

      {/* 主 / 次按钮 */}
      <div className="mt-4 space-y-3">
        <GradientButton onClick={() => onNavigate("import")}>
          开始整理账单 <ArrowRight size={20} />
        </GradientButton>
        <SecondaryButton onClick={() => onNavigate("tutorial")}>查看导入教程</SecondaryButton>
      </div>

      {/* 信任卡片 */}
      <div className="mt-4">
        <TrustCard />
      </div>

      {/* 四宫格功能 */}
      <div className="mt-5 grid grid-cols-4 gap-2.5">
        {features.map(({ id, icon: Icon, label, desc, color, bg }) => (
          <Card key={id} className="flex flex-col items-center px-1.5 py-3 text-center">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ backgroundColor: bg }}
            >
              <Icon size={20} style={{ color }} strokeWidth={2.2} />
            </div>
            <span className="mt-1.5 text-[12px] font-semibold text-[#0F172A]">{label}</span>
            <span className="mt-0.5 text-[10px] leading-tight text-[#94A3B8]">{desc}</span>
          </Card>
        ))}
      </div>

      {/* 最近报告 */}
      <div className="mt-6">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[16px] font-bold text-[#0F172A]">最近报告</span>
          <button className="flex items-center text-[12px] text-[#94A3B8]" onClick={() => onNavigate("report")}>
            全部 <ChevronRight size={14} />
          </button>
        </div>
        <div className="space-y-2.5">
          {recentReports.map((r) => (
            <Card
              key={r.id}
              className="flex items-center gap-3 p-3.5 active:scale-[0.99]"
              style={{ cursor: "pointer" }}
            >
              <div
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-white"
                style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
              >
                <span className="text-[14px] font-bold leading-none">{r.month}</span>
              </div>
              <div className="flex-1" onClick={() => onNavigate("report")}>
                <p className="text-[14px] font-semibold text-[#0F172A]">{r.title}</p>
                <p className="mt-0.5 text-[12px] text-[#94A3B8]">月度账单汇总</p>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-bold text-[#0F172A]">{r.amount}</p>
                <p className="mt-0.5 text-[11px]" style={{ color: r.down ? "#10B981" : "#EF4444" }}>
                  {r.delta}
                </p>
              </div>
            </Card>
          ))}
          {recentReports.length === 0 && (
            <Card className="p-6 text-center">
              <p className="text-[14px] font-semibold text-[#0F172A]">还没有账单报告</p>
              <p className="mt-1 text-[12px] text-[#94A3B8]">导入真实账单后，这里会展示你的消费报告</p>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
