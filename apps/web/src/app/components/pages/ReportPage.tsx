import { motion } from "motion/react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";
import { NavBar } from "../NavBar";
import { GradientButton } from "../GradientButton";
import { Card } from "../Card";
import {
  reportMetrics,
  categoryShares,
  dailyTrend,
  dailyAverage,
  topMerchants,
  aiInsights,
  type PageKey,
} from "../../data/mockData";

interface ReportPageProps {
  onBack: () => void;
  onNavigate?: (page: PageKey) => void;
}

// 由分类占比生成环形图的 conic-gradient
function buildConicGradient() {
  let acc = 0;
  const stops = categoryShares.map((c) => {
    const start = acc;
    acc += c.percent;
    return `${c.color} ${start}% ${acc}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

export function ReportPage({ onBack }: ReportPageProps) {
  if (reportMetrics.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <NavBar title="消费报告" onBack={onBack} />
        <div className="mx-5 mt-16 rounded-[20px] border border-dashed border-[#DBE3EE] bg-white p-8 text-center">
          <p className="text-[15px] font-bold text-[#0F172A]">还没有可生成的报告</p>
          <p className="mt-2 text-[12px] leading-relaxed text-[#94A3B8]">请先导入真实账单，页面不会用示例数据代替</p>
        </div>
      </motion.div>
    );
  }

  const totalExpense = reportMetrics.find((metric) => metric.id === "m-expense")?.amount ?? "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <NavBar title="6 月消费报告" onBack={onBack} />
      <div className="px-5 pb-28">
        {/* 三张数据卡 */}
        <div className="mt-2 grid grid-cols-3 gap-2.5">
          {reportMetrics.map((m) => {
            const isDanger = m.tone === "danger";
            return (
              <Card
                key={m.id}
                className="p-3"
                style={{
                  background: isDanger
                    ? "linear-gradient(135deg,rgba(239,68,68,0.10),rgba(249,115,22,0.04))"
                    : "linear-gradient(135deg,rgba(16,185,129,0.10),rgba(20,184,166,0.04))",
                }}
              >
                <p className="text-[11px] text-[#64748B]">{m.label}</p>
                <p className="mt-1 text-[15px] font-bold text-[#0F172A]">{m.amount}</p>
                <p
                  className="mt-1 flex items-center gap-0.5 text-[11px] font-medium"
                  style={{ color: m.down ? "#10B981" : "#EF4444" }}
                >
                  {m.down ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                  {m.delta}
                </p>
              </Card>
            );
          })}
        </div>

        {/* 支出分类占比 */}
        <Card className="mt-4 p-4">
          <p className="text-[15px] font-bold text-[#0F172A]">支出分类占比</p>
          <div className="mt-2 flex items-center gap-3">
            {/* 环形图 */}
            <div className="relative h-[140px] w-[140px] shrink-0">
              <div
                className="h-full w-full rounded-full"
                style={{ background: buildConicGradient() }}
              />
              <div className="absolute inset-[26px] flex flex-col items-center justify-center rounded-full bg-white">
                <span className="text-[10px] text-[#94A3B8]">总支出</span>
                <span className="text-[14px] font-bold text-[#0F172A]">{totalExpense}</span>
              </div>
            </div>
            {/* 分类列表 */}
            <div className="flex-1 space-y-1.5">
              {categoryShares.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="flex-1 text-[12px] text-[#475569]">{c.name}</span>
                  <span className="text-[12px] font-semibold text-[#0F172A]">{c.amount}</span>
                  <span className="w-9 text-right text-[11px] text-[#94A3B8]">{c.percent}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* 每日支出趋势 */}
        <Card className="mt-4 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-bold text-[#0F172A]">每日支出趋势</p>
            <span className="text-[11px] text-[#94A3B8]">日均支出 {dailyAverage}</span>
          </div>
          <div className="mt-3 h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend} margin={{ top: 6, right: 6, left: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E5E7EB" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: "#94A3B8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ stroke: "#2563EB", strokeWidth: 1 }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E5E7EB",
                    fontSize: 12,
                    boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
                  }}
                  formatter={(v: number) => [`¥${v}`, "支出"]}
                  labelFormatter={(l) => `6月${l}日`}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#trendFill)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#2563EB", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* 本月支出 Top 商家 */}
        <Card className="mt-4 p-4">
          <p className="text-[15px] font-bold text-[#0F172A]">本月支出 Top 商家</p>
          <div className="mt-3 space-y-2.5">
            {topMerchants.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold text-white"
                  style={{ backgroundColor: m.color }}
                >
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-[13px] font-semibold text-[#0F172A]">{m.name}</p>
                  <p className="text-[11px] text-[#94A3B8]">{m.category}</p>
                </div>
                <span className="text-[14px] font-bold text-[#0F172A]">{m.amount}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* AI 智能分析 */}
        <Card
          className="mt-4 p-4"
          style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.07),rgba(37,99,235,0.04))", border: "1px solid rgba(139,92,246,0.18)" }}
        >
          <div className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: "linear-gradient(135deg,#8B5CF6,#2563EB)" }}
            >
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-[15px] font-bold text-[#0F172A]">AI 智能分析</span>
          </div>
          <ul className="mt-3 space-y-2">
            {aiInsights.map((ai) => (
              <li key={ai.id} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B5CF6]" />
                <span className="text-[12.5px] leading-relaxed text-[#475569]">{ai.text}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-5">
          <GradientButton>
            <Sparkles size={18} /> 生成 AI 月报
          </GradientButton>
        </div>
      </div>
    </motion.div>
  );
}
