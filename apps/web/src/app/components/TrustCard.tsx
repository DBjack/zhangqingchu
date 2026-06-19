import { ShieldCheck } from "lucide-react";

// 数据用途说明卡片
export function TrustCard() {
  return (
    <div
      className="flex items-center gap-3 rounded-[20px] p-4"
      style={{
        background: "linear-gradient(135deg, rgba(20,184,166,0.10), rgba(37,99,235,0.05))",
        border: "1px solid rgba(20,184,166,0.20)",
      }}
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ background: "linear-gradient(135deg,#14B8A6,#2DD4BF)" }}
      >
        <ShieldCheck size={22} className="text-white" strokeWidth={2.2} />
      </div>
      <div>
        <p className="text-[15px] font-semibold text-[#0F172A]">最小化数据处理</p>
        <p className="mt-0.5 text-[12px] leading-relaxed text-[#64748B]">
          账单通过安全连接发送到服务端，仅用于解析、分类和生成报告，不读取账号密码
        </p>
      </div>
    </div>
  );
}
