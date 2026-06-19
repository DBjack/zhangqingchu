import { motion } from "motion/react";
import {
  ShieldCheck,
  FolderOpen,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  MessageCircle,
} from "lucide-react";
import { NavBar } from "../NavBar";
import { GradientButton } from "../GradientButton";
import { Card } from "../Card";
import { parseResult, type PageKey } from "../../data/mockData";

interface ImportPageProps {
  onNavigate: (page: PageKey) => void;
  onBack: () => void;
}

export function ImportPage({ onNavigate, onBack }: ImportPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <NavBar title="导入账单" onBack={onBack} />
      <div className="px-5 pb-28">
        {/* 隐私提示 */}
        <div
          className="mt-2 flex items-center gap-2 rounded-2xl px-3.5 py-2.5"
          style={{ background: "rgba(20,184,166,0.08)", border: "1px solid rgba(20,184,166,0.18)" }}
        >
          <ShieldCheck size={16} className="shrink-0 text-[#14B8A6]" />
          <span className="text-[12.5px] text-[#475569]">文件通过安全连接上传，仅用于账单解析与报告生成</span>
        </div>

        {/* 上传区域 */}
        <Card className="mt-4 p-3">
          <div className="flex flex-col items-center rounded-[16px] border-2 border-dashed border-[#BFDBFE] bg-[#F8FBFF] px-4 py-8">
            <div className="relative flex items-center justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
              >
                <FolderOpen size={30} className="text-white" strokeWidth={1.8} />
              </div>
              <span className="absolute -right-4 -top-2 rounded-lg bg-[#10B981] px-1.5 py-0.5 text-[9px] font-bold text-white">
                CSV
              </span>
              <span className="absolute -bottom-1 -left-4 rounded-lg bg-[#2563EB] px-1.5 py-0.5 text-[9px] font-bold text-white">
                XLSX
              </span>
            </div>
            <p className="mt-4 text-[14px] font-semibold text-[#0F172A]">点击选择或拖拽文件到此处</p>
            <button
              type="button"
              className="mt-3 rounded-xl border-[1.5px] border-[#2563EB] bg-white px-6 py-2 text-[14px] font-semibold text-[#2563EB] active:scale-95"
            >
              选择文件
            </button>
          </div>
          {/* 格式标签 */}
          <div className="mt-3 flex items-center gap-2 px-1">
            <span className="rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-medium text-[#2563EB]">
              支持 CSV / Excel
            </span>
            <span className="rounded-lg bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
              单个文件 ≤ 10MB
            </span>
          </div>
        </Card>

        {parseResult && <>
        {/* 识别结果 */}
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#ECFDF5] px-4 py-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-[#10B981]" />
            <span className="text-[14px] font-semibold text-[#0F172A]">已识别：微信账单</span>
            <MessageCircle size={15} className="text-[#10B981]" />
          </div>
          <button className="flex items-center gap-1 text-[12px] text-[#64748B]">
            <RefreshCw size={13} /> 重新识别
          </button>
        </div>

        {/* 解析结果卡片 */}
        <Card className="mt-3 p-4">
          <p className="text-[15px] font-bold text-[#0F172A]">解析结果</p>
          <div className="mt-3 space-y-3">
            <Row label="账单总条数" value={parseResult.total} />
            <Row label="覆盖时间范围" value={parseResult.range} />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl p-3" style={{ background: "linear-gradient(135deg,rgba(16,185,129,0.10),rgba(20,184,166,0.04))" }}>
                <p className="text-[11px] text-[#64748B]">收入总额</p>
                <p className="mt-1 text-[18px] font-bold text-[#10B981]">{parseResult.income}</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.10),rgba(249,115,22,0.04))" }}>
                <p className="text-[11px] text-[#64748B]">支出总额</p>
                <p className="mt-1 text-[18px] font-bold text-[#EF4444]">{parseResult.expense}</p>
              </div>
            </div>
            {/* 解析进度 */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[#64748B]">解析完成</span>
                <span className="text-[12px] font-semibold text-[#2563EB]">{parseResult.progress}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFF6FF]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${parseResult.progress}%`, background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
                />
              </div>
            </div>
          </div>
        </Card>

        <div className="mt-5">
          <GradientButton onClick={() => onNavigate("confirm")}>
            开始分析 <ArrowRight size={20} />
          </GradientButton>
        </div>
        </>}
      </div>
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-[#64748B]">{label}</span>
      <span className="text-[13px] font-semibold text-[#0F172A]">{value}</span>
    </div>
  );
}
