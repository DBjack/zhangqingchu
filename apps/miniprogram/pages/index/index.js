// 导入API配置
const { API_BASE_URL } = require('./config.js');

const recentReports = [];
const mineHistory = [];

const tutorials = [
  {
    id: "t-wechat",
    platform: "微信账单",
    icon: "微",
    color: "#10B981",
    bg: "#ECFDF5",
    steps: ["我 → 服务 → 钱包", "右上角「账单」", "右上角「…」→「导出账单」", "选择用途并导出（推荐：用于个人对账）"]
  },
  {
    id: "t-alipay",
    platform: "支付宝账单",
    icon: "支",
    color: "#2563EB",
    bg: "#EFF6FF",
    steps: ["我的 → 账单", "右上角「…」", "选择「开具账单」", "选择时间并导出 Excel 文件"]
  },
  {
    id: "t-bank",
    platform: "银行卡流水",
    icon: "卡",
    color: "#8B5CF6",
    bg: "#F5F3FF",
    steps: ["登录手机银行", "查询「交易明细」或「流水」", "选择时间范围并导出", "导出为 Excel 或 CSV 文件"]
  }
].map((item) => ({
  ...item,
  iconStyle: `background:${item.bg};color:${item.color};`,
  stepStyle: `background:${item.color};`,
  phoneBlockStyle: `background:${item.bg};`
}));

const parseResult = null;

const categoryClassMap = {
  "餐饮": "food",
  "交通": "traffic",
  "购物": "shop",
  "日用超市": "life",
  "娱乐": "fun",
  "其他": "other",
  "待确认": "pending"
};

const transactions = [];
const reportMetrics = [];
const categoryShares = [];
const dailyTrend = [];
const topMerchants = [];
const aiInsights = [];

const now = new Date();
const categoryOptions = ["餐饮", "交通", "购物", "日用超市", "娱乐", "其他", "待确认"];

function countPending(items) {
  return items.filter((item) => item.pending).length;
}

const navTitles = {
  tutorial: "导入教程",
  import: "导入账单",
  confirm: "分类确认",
  report: "6 月消费报告"
};

const backTarget = {
  tutorial: "home",
  import: "home",
  confirm: "import",
  report: "home"
};

function requestApi(path, options = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE_URL}${path}`,
      method: options.method || "GET",
      data: options.data,
      header: {
        "content-type": "application/json",
        ...(options.header || {})
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }
        reject(new Error(`API ${res.statusCode}: ${JSON.stringify(res.data)}`));
      },
      fail: reject
    });
  });
}

function formatMoney(value) {
  const amount = Number(value || 0);
  return `¥${amount.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatSignedMoney(value, type) {
  const sign = type === "income" ? "+" : "-";
  return `${sign}${formatMoney(value)}`;
}

function formatTxTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = date.getMonth() + 1;
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${month}月${day}日 ${hour}:${minute}`;
}

function mapTransaction(item) {
  const category = item.categoryName || item.category_name || item.category || "待确认";
  const merchant = item.merchant || "未知商户";
  return {
    id: String(item.id),
    merchant,
    time: formatTxTime(item.tradedAt || item.traded_at),
    channel: item.channel || "微信支付",
    amount: formatSignedMoney(item.amount, item.transactionType || item.transaction_type),
    category,
    pending: category === "待确认",
    avatar: merchant.slice(0, 1),
    avatarStyle: `background:${item.avatarColor || "#2563EB"};`,
    categoryClass: categoryClassMap[category] || "other"
  };
}

function mapRecentReport(item, index) {
  const yearValue = Number(item.year || String(item.title || "").match(/\d{4}/)?.[0]);
  const monthValue = Number(item.month_number || String(item.month || "").match(/\d{1,2}/)?.[0]);
  return {
    id: `remote-report-${yearValue}-${monthValue}-${index}`,
    month: item.month,
    year: yearValue ? `${yearValue}年` : "",
    yearValue,
    monthValue,
    reportKey: `${yearValue}-${monthValue}`,
    title: item.title,
    amount: formatMoney(item.amount),
    delta: item.delta || "-",
    down: item.down !== false
  };
}

function mapCategoryShare(item, index) {
  const color = item.color || "#94A3B8";
  return {
    id: `remote-category-${index}`,
    name: item.name,
    amount: formatMoney(item.amount),
    percent: Number(item.percent || 0),
    color,
    dotStyle: `background:${color};`
  };
}

function buildDonutStyle(shares) {
  let acc = 0;
  const stops = shares.map((item) => {
    const start = acc;
    acc += Number(item.percent || 0);
    return `${item.color} ${start}% ${acc}%`;
  });
  return stops.length
    ? `background: conic-gradient(${stops.join(", ")});`
    : "background:#E2E8F0;";
}

function buildReportMetrics(report) {
  return [
    { id: "m-expense", label: "本月总支出", amount: formatMoney(report.expense_total), tone: "danger" },
    { id: "m-income", label: "本月总收入", amount: formatMoney(report.income_total), tone: "success" },
    { id: "m-net", label: "净结余", amount: formatMoney(report.net_balance), tone: "success" }
  ].map((item) => ({
    ...item,
    cardClass: item.tone === "danger" ? "metric-danger" : "metric-success"
  }));
}

function buildOverview(items) {
  const countMap = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});
  const colorMap = {
    "餐饮": "#10B981",
    "交通": "#2563EB",
    "购物": "#8B5CF6",
    "日用超市": "#10B981",
    "娱乐": "#14B8A6",
    "待确认": "#F59E0B",
    "其他": "#94A3B8"
  };
  return Object.keys(countMap).map((label) => ({
    id: `overview-${label}`,
    label,
    count: countMap[label],
    dotStyle: `background:${colorMap[label] || "#94A3B8"};`
  }));
}

Page({
  data: {
    page: "home",
    apiBaseUrl: API_BASE_URL,
    apiStatus: "idle",
    selectedYear: now.getFullYear(),
    selectedMonth: now.getMonth() + 1,
    activeReportKey: `${now.getFullYear()}-${now.getMonth() + 1}`,
    navTitle: "",
    showNavBar: false,
    showTabBar: true,
    activeTab: "home",
    recentReports,
    mineHistory,
    tutorials,
    parseResult,
    transactions,
    visibleTransactions: [],
    visibleTransactionCount: 30,
    hasMoreTransactions: false,
    reportMetrics,
    categoryShares,
    dailyTrend,
    topMerchants,
    aiInsights,
    reportHasData: false,
    reportExpenseTotal: "",
    reportLoading: false,
    reportError: "",
    aiLoading: false,
    pendingCount: 0,
    categoryOptions,
    donutStyle: "background:#E2E8F0;",
    features: [
      { id: "f1", icon: "分", label: "自动分类", desc: "智能识别消费类别", style: "background:#EFF6FF;color:#2563EB;" },
      { id: "f2", icon: "报", label: "月度报告", desc: "一目了然看清支出", style: "background:#F0FDFA;color:#14B8A6;" },
      { id: "f3", icon: "AI", label: "AI 建议", desc: "智能消费优化建议", style: "background:#F5F3FF;color:#8B5CF6;" },
      { id: "f4", icon: "隐", label: "隐私保护", desc: "仅传输账单解析所需内容", style: "background:#ECFDF5;color:#10B981;" }
    ],
    overview: [],
    settings: [
      { id: "s1", icon: "分", label: "分类规则", desc: "管理智能分类与自定义规则", style: "background:#EFF6FF;color:#2563EB;" },
      { id: "s2", icon: "隐", label: "隐私说明", desc: "了解本地优先与数据安全", style: "background:#ECFDF5;color:#10B981;" },
      { id: "s3", icon: "清", label: "清除本地数据", desc: "删除已导入的账单与缓存", style: "background:#FFF7ED;color:#F97316;" },
      { id: "s4", icon: "客", label: "联系客服", desc: "遇到问题随时联系我们", style: "background:#F5F3FF;color:#8B5CF6;" }
    ]
  },

  onLoad() {
    this.loadBackendData();
  },

  navigate(event) {
    const next = event.currentTarget.dataset.page;
    if (!next) return;
    const year = Number(event.currentTarget.dataset.year);
    const month = Number(event.currentTarget.dataset.month);
    if (next === "report" && year && month) {
      this.setData({
        selectedYear: year,
        selectedMonth: month,
        activeReportKey: `${year}-${month}`
      }, () => this.setPage(next));
      return;
    }
    this.setPage(next);
  },

  goBack() {
    this.setPage(backTarget[this.data.page] || "home");
  },

  switchTab(event) {
    const next = event.currentTarget.dataset.page;
    if (!next) return;
    this.setPage(next);
  },

  setPage(next) {
    const activeTab = next === "mine" ? "mine" : next === "report" ? "report" : "home";
    this.setData({
      page: next,
      navTitle: next === "report" ? `${this.data.selectedMonth} 月消费报告` : (navTitles[next] || ""),
      showNavBar: next !== "home" && next !== "mine",
      showTabBar: next === "home" || next === "report" || next === "mine",
      activeTab
    });
    if (next === "report") {
      this.loadMonthlyReport();
    }
    if (next === "confirm" && !this.data.parseResult) {
      this.loadTransactions();
    }
  },

  selectReportMonth(event) {
    if (this.data.aiLoading) {
      wx.showToast({ title: "AI 分析完成后再切换月份", icon: "none" });
      return;
    }
    const year = Number(event.currentTarget.dataset.year);
    const month = Number(event.currentTarget.dataset.month);
    if (!year || !month || (year === this.data.selectedYear && month === this.data.selectedMonth)) return;
    this.setData({
      selectedYear: year,
      selectedMonth: month,
      activeReportKey: `${year}-${month}`,
      navTitle: `${month} 月消费报告`,
      reportHasData: false,
      reportMetrics: [],
      categoryShares: [],
      topMerchants: [],
      aiInsights: []
    }, () => this.loadMonthlyReport());
  },

  async refreshRecentReports() {
    try {
      const reports = await requestApi("/reports/recent?limit=12");
      const mappedReports = reports.map(mapRecentReport);
      this.setData({ recentReports: mappedReports, mineHistory: mappedReports });
    } catch (error) {
      console.warn("刷新月报列表失败", error);
    }
  },

  async loadBackendData() {
    this.setData({ apiStatus: "loading" });
    try {
      const [reports, txs, report] = await Promise.all([
        requestApi("/reports/recent?limit=12"),
        requestApi(`/transactions?year=${this.data.selectedYear}&month=${this.data.selectedMonth}`),
        requestApi(`/reports/monthly?year=${this.data.selectedYear}&month=${this.data.selectedMonth}`)
      ]);
      const mappedReports = reports.map(mapRecentReport);
      const mappedTransactions = txs.map(mapTransaction);
      const mappedShares = report.category_shares.map(mapCategoryShare);
      const reportHasData = Number(report.income_total) !== 0 || Number(report.expense_total) !== 0;
      const mappedTopMerchants = report.top_merchants.map((item, index) => ({
        id: `remote-top-${index}`,
        name: item.name,
        category: item.category_name,
        amount: formatMoney(item.amount),
        rank: index + 1,
        rankStyle: `background:${categoryShares[index]?.color || "#2563EB"};`
      }));
      this.setData({
        apiStatus: "ready",
        recentReports: mappedReports,
        mineHistory: mappedReports,
        transactions: mappedTransactions,
        visibleTransactions: mappedTransactions.slice(0, 30),
        visibleTransactionCount: 30,
        hasMoreTransactions: mappedTransactions.length > 30,
        pendingCount: countPending(mappedTransactions),
        overview: buildOverview(mappedTransactions),
        reportHasData,
        reportExpenseTotal: reportHasData ? formatMoney(report.expense_total) : "",
        reportMetrics: reportHasData ? buildReportMetrics(report) : [],
        categoryShares: mappedShares,
        donutStyle: buildDonutStyle(mappedShares),
        topMerchants: mappedTopMerchants,
        aiInsights: report.ai_insights.map((text, index) => ({ id: `remote-ai-${index}`, text }))
      });
    } catch (error) {
      console.warn("加载后端数据失败", error);
      this.setData({ apiStatus: "error" });
    }
  },

  async loadTransactions() {
    try {
      const txs = await requestApi(`/transactions?year=${this.data.selectedYear}&month=${this.data.selectedMonth}`);
      const mappedTransactions = txs.map(mapTransaction);
      this.setData({
        transactions: mappedTransactions,
        visibleTransactions: mappedTransactions.slice(0, 30),
        visibleTransactionCount: 30,
        hasMoreTransactions: mappedTransactions.length > 30,
        pendingCount: countPending(mappedTransactions),
        overview: buildOverview(mappedTransactions)
      });
    } catch (error) {
      console.warn("加载交易列表失败", error);
    }
  },

  async loadMonthlyReport() {
    const requestId = (this.reportRequestId || 0) + 1;
    this.reportRequestId = requestId;
    const year = this.data.selectedYear;
    const month = this.data.selectedMonth;
    this.setData({ reportLoading: true, reportError: "" });
    try {
      const report = await requestApi(`/reports/monthly?year=${year}&month=${month}`);
      if (this.reportRequestId !== requestId) return;
      const mappedShares = report.category_shares.map(mapCategoryShare);
      const reportHasData = Number(report.income_total) !== 0 || Number(report.expense_total) !== 0;
      this.setData({
        reportHasData,
        reportExpenseTotal: reportHasData ? formatMoney(report.expense_total) : "",
        reportMetrics: reportHasData ? buildReportMetrics(report) : [],
        categoryShares: mappedShares,
        donutStyle: buildDonutStyle(mappedShares),
        topMerchants: report.top_merchants.map((item, index) => ({
          id: `remote-top-${index}`,
          name: item.name,
          category: item.category_name,
          amount: formatMoney(item.amount),
          rank: index + 1,
          rankStyle: `background:${mappedShares[index] ? mappedShares[index].color : "#2563EB"};`
        })),
        aiInsights: report.ai_insights.map((text, index) => ({ id: `remote-ai-${index}`, text }))
      });
    } catch (error) {
      if (this.reportRequestId !== requestId) return;
      console.warn("加载月报失败", error);
      this.setData({ reportHasData: false, reportError: "月报加载失败，请检查网络后重试" });
    } finally {
      if (this.reportRequestId === requestId) this.setData({ reportLoading: false });
    }
  },

  changeCategory(event) {
    const id = String(event.currentTarget.dataset.id || "");
    const transaction = this.data.transactions.find((item) => item.id === id);
    if (!transaction) return;
    wx.showActionSheet({
      itemList: categoryOptions,
      success: async ({ tapIndex }) => {
        const category = categoryOptions[tapIndex];
        if (!category || category === transaction.category) return;
        wx.showLoading({ title: "保存中" });
        try {
          await requestApi(`/transactions/${id}/category`, {
            method: "PATCH",
            data: { categoryName: category }
          });
          const transactions = this.data.transactions.map((item) => item.id === id
            ? {
                ...item,
                category,
                pending: category === "待确认",
                categoryClass: categoryClassMap[category] || "other"
              }
            : item);
          this.setData({
            transactions,
            visibleTransactions: transactions.slice(0, this.data.visibleTransactionCount),
            pendingCount: countPending(transactions),
            overview: buildOverview(transactions)
          });
          wx.showToast({ title: "分类已更新", icon: "success" });
        } catch (error) {
          console.warn("更新分类失败", error);
          wx.showToast({ title: "保存失败，请重试", icon: "none" });
        } finally {
          wx.hideLoading();
        }
      }
    });
  },

  loadMoreTransactions() {
    const nextCount = Math.min(this.data.visibleTransactionCount + 30, this.data.transactions.length);
    this.setData({
      visibleTransactionCount: nextCount,
      visibleTransactions: this.data.transactions.slice(0, nextCount),
      hasMoreTransactions: nextCount < this.data.transactions.length
    });
  },

  generateReportFromConfirm() {
    if (this.data.pendingCount === 0) {
      this.setPage("report");
      return;
    }
    wx.showModal({
      title: "仍有待确认交易",
      content: `还有 ${this.data.pendingCount} 笔交易未分类，可能影响月报准确性。是否继续？`,
      confirmText: "继续生成",
      cancelText: "先去分类",
      success: ({ confirm }) => {
        if (confirm) this.setPage("report");
      }
    });
  },

  showCategoryRules() {
    wx.showModal({
      title: "分类提示",
      content: "点击任意交易即可修改分类。建议优先处理“待确认”交易，分类越完整，月报和 AI 分析越准确。",
      showCancel: false,
      confirmText: "知道了"
    });
  },

  async generateAiReport() {
    if (!this.data.reportHasData || this.data.aiLoading) return;
    this.setData({ aiLoading: true });
    const year = this.data.selectedYear;
    const month = this.data.selectedMonth;
    const reportKey = this.data.activeReportKey;
    wx.showLoading({ title: "AI 分析中" });
    try {
      const result = await requestApi("/reports/monthly/ai", {
        method: "POST",
        data: {
          userId: 1,
          year,
          month,
          force: this.data.aiInsights.length > 0
        }
      });
      if (this.data.activeReportKey === reportKey) {
        this.setData({
          aiInsights: (result.insights || []).map((text, index) => ({ id: `ai-${index}`, text }))
        });
        wx.showToast({ title: result.cached ? "已读取历史分析" : "分析完成", icon: "success" });
      }
    } catch (error) {
      console.warn("生成 AI 分析失败", error);
      wx.showToast({ title: "AI 分析失败，请重试", icon: "none" });
    } finally {
      wx.hideLoading();
      this.setData({ aiLoading: false });
    }
  },

  chooseFile() {
    if (!wx.chooseMessageFile) {
      wx.showToast({ title: "当前环境暂不支持", icon: "none" });
      return;
    }
    wx.chooseMessageFile({
      count: 1,
      type: "file",
      extension: ["csv", "xls", "xlsx"],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) {
          wx.showToast({ title: "未选择文件", icon: "none" });
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          wx.showToast({ title: "文件不能超过 10MB", icon: "none" });
          return;
        }
        wx.showLoading({ title: "上传解析中" });
        wx.uploadFile({
          url: `${API_BASE_URL}/imports/upload`,
          filePath: file.path,
          name: "file",
          formData: {
            userId: "1",
            source: "wechat",
            originalName: file.name || "wechat-bill.xlsx"
          },
          success: (uploadRes) => {
            wx.hideLoading();
            let data = {};
            try {
              data = JSON.parse(uploadRes.data || "{}");
            } catch (error) {
              console.warn("解析上传响应失败", error);
            }
            if (uploadRes.statusCode < 200 || uploadRes.statusCode >= 300) {
              const duplicate = uploadRes.statusCode === 409;
              wx.showToast({ title: duplicate ? "该文件已经导入" : "账单解析失败，请检查文件", icon: "none" });
              return;
            }
            const importRecord = data.import_record || data.importRecord;
            const mappedTransactions = (data.transactions || []).map(mapTransaction);
            const endedOn = importRecord.endedOn || importRecord.ended_on;
            const endedDate = endedOn ? new Date(endedOn) : null;
            const selectedYear = endedDate && !Number.isNaN(endedDate.getTime())
              ? endedDate.getFullYear()
              : this.data.selectedYear;
            const selectedMonth = endedDate && !Number.isNaN(endedDate.getTime())
              ? endedDate.getMonth() + 1
              : this.data.selectedMonth;
            this.setData({
              selectedYear,
              selectedMonth,
              activeReportKey: `${selectedYear}-${selectedMonth}`,
              parseResult: {
                total: `${importRecord.totalCount || importRecord.total_count || mappedTransactions.length} 条`,
                range: `${importRecord.startedOn || importRecord.started_on || "-"} ～ ${importRecord.endedOn || importRecord.ended_on || "-"}`,
                income: formatMoney(importRecord.incomeTotal || importRecord.income_total),
                expense: formatMoney(importRecord.expenseTotal || importRecord.expense_total),
                progress: 100
              },
              transactions: mappedTransactions,
              visibleTransactions: mappedTransactions.slice(0, 30),
              visibleTransactionCount: 30,
              hasMoreTransactions: mappedTransactions.length > 30,
              pendingCount: countPending(mappedTransactions),
              overview: buildOverview(mappedTransactions)
            });
            this.refreshRecentReports();
            wx.showToast({ title: "解析完成", icon: "success" });
          },
          fail: (error) => {
            wx.hideLoading();
            console.warn("上传账单失败", error);
            wx.showToast({ title: "无法连接后端", icon: "none" });
          }
        });
      }
    });
  }
});
