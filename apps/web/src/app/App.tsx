import { useState } from "react";
import { StatusBar } from "./components/StatusBar";
import { BottomTabBar } from "./components/BottomTabBar";
import { HomePage } from "./components/pages/HomePage";
import { TutorialPage } from "./components/pages/TutorialPage";
import { ImportPage } from "./components/pages/ImportPage";
import { ConfirmPage } from "./components/pages/ConfirmPage";
import { ReportPage } from "./components/pages/ReportPage";
import { MinePage } from "./components/pages/MinePage";
import type { PageKey } from "./data/mockData";

// 各二级页返回时回到的上级页面
const backTarget: Partial<Record<PageKey, PageKey>> = {
  tutorial: "home",
  import: "home",
  confirm: "import",
  report: "home",
};

export default function App() {
  const [page, setPage] = useState<PageKey>("home");

  const navigate = (next: PageKey) => setPage(next);
  const goBack = () => setPage(backTarget[page] ?? "home");

  const showTabBar = page === "home" || page === "mine";
  const tabActive = page === "report" ? "report" : page === "mine" ? "mine" : "home";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#E2E8F0] p-4">
      {/* 手机框 */}
      <div
        className="relative flex h-[812px] w-[375px] flex-col overflow-hidden rounded-[40px] bg-[#F6F8FB]"
        style={{ boxShadow: "0 30px 80px rgba(15,23,42,0.25)" }}
      >
        <StatusBar />

        {/* 页面内容（可滚动） */}
        <div className="flex-1 overflow-y-auto">
          {page === "home" && <HomePage onNavigate={navigate} />}
          {page === "tutorial" && <TutorialPage onNavigate={navigate} onBack={goBack} />}
          {page === "import" && <ImportPage onNavigate={navigate} onBack={goBack} />}
          {page === "confirm" && <ConfirmPage onNavigate={navigate} onBack={goBack} />}
          {page === "report" && <ReportPage onBack={goBack} onNavigate={navigate} />}
          {page === "mine" && <MinePage onNavigate={navigate} />}
        </div>

        {showTabBar && <BottomTabBar active={tabActive} onChange={navigate} />}
      </div>
    </div>
  );
}
