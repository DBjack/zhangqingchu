// 页面共享类型与静态教程。用户账单数据必须由真实导入或接口返回。

export type PageKey =
  | "home"
  | "tutorial"
  | "import"
  | "confirm"
  | "report"
  | "mine";

// 分类标签类型
export type CategoryKey =
  | "餐饮"
  | "交通"
  | "购物"
  | "日用超市"
  | "娱乐"
  | "其他"
  | "待确认";

// 最近报告（首页 / 我的页历史账单）
export interface ReportSummary {
  id: string;
  month: string;
  year: string;
  title: string;
  amount: string;
  delta: string;
  down: boolean;
}

export const recentReports: ReportSummary[] = [];

// 我的页历史账单横向卡片（含 2 月）
export const mineHistory: ReportSummary[] = [];

// 导入教程
export interface TutorialStep {
  id: string;
  platform: "微信账单" | "支付宝账单" | "银行卡流水";
  steps: string[];
}

export const tutorials: TutorialStep[] = [
  {
    id: "t-wechat",
    platform: "微信账单",
    steps: [
      "我 → 服务 → 钱包",
      "右上角「账单」",
      "右上角「…」→「导出账单」",
      "选择用途并导出（推荐：用于个人对账）",
    ],
  },
  {
    id: "t-alipay",
    platform: "支付宝账单",
    steps: [
      "我的 → 账单",
      "右上角「…」",
      "选择「开具账单」",
      "选择时间并导出 Excel 文件",
    ],
  },
  {
    id: "t-bank",
    platform: "银行卡流水",
    steps: [
      "登录手机银行",
      "查询「交易明细」或「流水」",
      "选择时间范围并导出",
      "导出为 Excel 或 CSV 文件",
    ],
  },
];

// 账单导入页解析结果
export const parseResult: null | {
  total: string;
  range: string;
  income: string;
  expense: string;
  progress: number;
} = null;

// 分类确认页交易列表
export interface Transaction {
  id: string;
  merchant: string;
  time: string; // "5月10日 12:34"
  channel: string; // "微信支付"
  amount: string; // "-¥38.50"
  category: CategoryKey;
  pending?: boolean;
}

export const transactions: Transaction[] = [];

// 月度报告页 — 顶部三数据卡
export const reportMetrics: Array<{
  id: string;
  label: string;
  amount: string;
  delta: string;
  down: boolean;
  tone: "danger" | "success";
}> = [];

// 支出分类占比（环形图 + 列表）
export interface CategoryShare {
  id: string;
  name: string;
  amount: string;
  percent: number;
  value: number;
  color: string;
}

export const categoryShares: CategoryShare[] = [];

// 每日支出趋势（折线图）
export const dailyTrend: Array<{ day: string; value: number }> = [];

export const dailyAverage = "";

// 本月支出 Top 商家
export interface TopMerchant {
  id: string;
  name: string;
  category: CategoryKey;
  amount: string;
  color: string;
}

export const topMerchants: TopMerchant[] = [];

// AI 智能分析建议
export const aiInsights: { id: string; text: string }[] = [];
