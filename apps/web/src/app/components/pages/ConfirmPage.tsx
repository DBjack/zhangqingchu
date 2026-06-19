import { motion } from "motion/react";
import { Sparkles, ArrowRight, BookOpen } from "lucide-react";
import { NavBar } from "../NavBar";
import { GradientButton } from "../GradientButton";
import { Card } from "../Card";
import { CategoryChip } from "../CategoryChip";
import { transactions, type PageKey } from "../../data/mockData";

interface ConfirmPageProps {
  onNavigate: (page: PageKey) => void;
  onBack: () => void;
}

// 商户首字配色
const merchantColors: Record<string, string> = {
  美团外卖: "#FBBF24",
  滴滴出行: "#F97316",
  盒马鲜生: "#06B6D4",
  星巴克: "#16A34A",
  淘宝: "#F97316",
  抖音: "#0F172A",
};

const overview = [
  { id: "o1", label: "餐饮", count: 2, color: "#10B981" },
  { id: "o2", label: "交通", count: 1, color: "#2563EB" },
  { id: "o3", label: "购物", count: 1, color: "#8B5CF6" },
  { id: "o4", label: "日用超市", count: 1, color: "#10B981" },
  { id: "o5", label: "待确认", count: 1, color: "#F59E0B" },
];

export function ConfirmPage({ onNavigate, onBack }: ConfirmPageProps) {
  if (transactions.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <NavBar title="分类确认" onBack={onBack} />
        <div className="mx-5 mt-16 rounded-[20px] border border-dashed border-[#DBE3EE] bg-white p-8 text-center">
          <p className="text-[15px] font-bold text-[#0F172A]">暂无待确认交易</p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#94A3B8]">请先导入账单，解析后的真实交易会显示在这里</p>
          <button className="mt-5 text-[13px] font-semibold text-[#2563EB]" onClick={() => onNavigate("import")}>去导入账单</button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <NavBar title="分类确认" onBack={onBack} />
      <div className="px-5 pb-32">
        {/* 提示卡 */}
        <div
          className="mt-2 flex items-start gap-3 rounded-[20px] p-4"
          style={{ background: "linear-gradient(135deg,rgba(37,99,235,0.08),rgba(45,212,191,0.05))", border: "1px solid rgba(37,99,235,0.15)" }}
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
          >
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-[#0F172A]">智能识别完成，请确认分类</p>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              共识别 18 笔交易，已分类 17 笔，待确认 1 笔
            </p>
          </div>
        </div>

        {/* 交易列表 */}
        <div className="mt-4 space-y-2.5">
          {transactions.map((tx) => (
            <Card
              key={tx.id}
              className="flex items-center gap-3 p-3.5"
              style={
                tx.pending
                  ? { backgroundColor: "#FFFBEB", border: "1px solid rgba(245,158,11,0.30)" }
                  : undefined
              }
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-bold text-white"
                style={{ backgroundColor: merchantColors[tx.merchant] ?? "#2563EB" }}
              >
                {tx.merchant.slice(0, 1)}
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-[#0F172A]">{tx.merchant}</p>
                <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                  {tx.time} · {tx.channel}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[15px] font-bold text-[#0F172A]">{tx.amount}</span>
                <CategoryChip category={tx.category} />
              </div>
            </Card>
          ))}
        </div>

        {/* 分类概览 */}
        <Card className="mt-4 p-4">
          <p className="text-[14px] font-bold text-[#0F172A]">本次分类概览</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {overview.map((o) => (
              <span
                key={o.id}
                className="flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] px-2.5 py-1.5 text-[12px] text-[#475569]"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: o.color }} />
                {o.label} · {o.count}
              </span>
            ))}
          </div>
        </Card>

        <div className="mt-5 space-y-3">
          <GradientButton onClick={() => onNavigate("report")}>
            生成月报 <ArrowRight size={20} />
          </GradientButton>
          <button className="flex w-full items-center justify-center gap-1.5 text-[13px] text-[#64748B]">
            <BookOpen size={15} /> 查看分类规则与技巧
          </button>
        </div>
      </div>
    </motion.div>
  );
}
