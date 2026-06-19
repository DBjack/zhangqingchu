import { motion } from "motion/react";
import { MessageCircle, Wallet, CreditCard, Info, Smartphone } from "lucide-react";
import { NavBar } from "../NavBar";
import { GradientButton } from "../GradientButton";
import { Card } from "../Card";
import { tutorials, type PageKey } from "../../data/mockData";

interface TutorialPageProps {
  onNavigate: (page: PageKey) => void;
  onBack: () => void;
}

const platformStyle: Record<string, { icon: typeof Wallet; color: string; bg: string }> = {
  微信账单: { icon: MessageCircle, color: "#10B981", bg: "#ECFDF5" },
  支付宝账单: { icon: Wallet, color: "#2563EB", bg: "#EFF6FF" },
  银行卡流水: { icon: CreditCard, color: "#8B5CF6", bg: "#F5F3FF" },
};

export function TutorialPage({ onNavigate, onBack }: TutorialPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <NavBar title="导入教程" onBack={onBack} />
      <div className="px-5 pb-28">
        {/* Hero */}
        <div
          className="relative mt-2 overflow-hidden rounded-[24px] p-5"
          style={{ background: "linear-gradient(180deg,#F8FBFF 0%,#EEF6FF 100%)" }}
        >
          <h1 className="text-[24px] font-bold leading-snug text-[#0F172A]">
            <span className="text-[#2563EB]">3</span> 步导出账单，轻松导入
          </h1>
          <p className="mt-2 text-[13px] text-[#64748B]">
            支持微信、支付宝、银行卡账单导入，安全快速
          </p>
          <div className="pointer-events-none absolute -right-3 top-4 opacity-90">
            <div
              className="flex h-20 w-16 rotate-6 items-center justify-center rounded-2xl"
              style={{ background: "linear-gradient(135deg,#2563EB,#2DD4BF)" }}
            >
              <Smartphone size={32} className="text-white/90" strokeWidth={1.6} />
            </div>
          </div>
        </div>

        {/* 教程卡片 */}
        <div className="mt-4 space-y-3">
          {tutorials.map((t) => {
            const s = platformStyle[t.platform];
            const Icon = s.icon;
            return (
              <Card key={t.id} className="p-4">
                <div className="flex gap-3">
                  {/* 左侧：图标 + 步骤 */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl"
                        style={{ backgroundColor: s.bg }}
                      >
                        <Icon size={18} style={{ color: s.color }} strokeWidth={2.2} />
                      </div>
                      <span className="text-[16px] font-bold text-[#0F172A]">{t.platform}</span>
                    </div>
                    <ol className="mt-3 space-y-2">
                      {t.steps.map((step, i) => (
                        <li key={`${t.id}-${i}`} className="flex items-start gap-2">
                          <span
                            className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: s.color }}
                          >
                            {i + 1}
                          </span>
                          <span className="text-[12.5px] leading-snug text-[#475569]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {/* 右侧：浅色手机示意 */}
                  <div className="flex w-[72px] shrink-0 items-center justify-center">
                    <div className="flex h-[120px] w-[64px] flex-col gap-1.5 rounded-[14px] border border-[#E5E7EB] bg-[#F8FAFC] p-2">
                      <div className="h-1.5 w-6 self-center rounded-full bg-[#CBD5E1]" />
                      <div className="h-2 w-full rounded bg-[#E2E8F0]" />
                      <div className="h-2 w-3/4 rounded bg-[#E2E8F0]" />
                      <div className="mt-1 h-6 w-full rounded" style={{ backgroundColor: s.bg }} />
                      <div className="h-2 w-full rounded bg-[#E2E8F0]" />
                      <div className="h-2 w-2/3 rounded bg-[#E2E8F0]" />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* 文件传输助手提示 */}
        <div
          className="mt-4 flex items-start gap-2.5 rounded-[20px] p-4"
          style={{ background: "rgba(37,99,235,0.06)", border: "1px solid rgba(37,99,235,0.15)" }}
        >
          <Info size={18} className="mt-px shrink-0 text-[#2563EB]" />
          <p className="text-[12.5px] leading-relaxed text-[#475569]">
            将文件发送到微信「文件传输助手」后，再在小程序中选择文件即可导入。
          </p>
        </div>

        <div className="mt-5">
          <GradientButton onClick={() => onNavigate("import")}>我已准备好</GradientButton>
        </div>
      </div>
    </motion.div>
  );
}
