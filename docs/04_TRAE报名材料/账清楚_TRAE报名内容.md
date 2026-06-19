# 账清楚｜TRAE 报名内容

## 项目名称

账清楚

## 一句话介绍

**每月 5 分钟，自动整理微信、支付宝、银行卡账单，让用户真正知道钱花哪了。**

## 项目简介

账清楚是一款智能账单整理工具，面向不想每天手动记账、但又希望定期复盘消费的人群。

用户只需要每月导入微信、支付宝、银行卡或信用卡账单，系统就能自动完成账单解析、去重、分类、统计和 AI 消费分析，生成一份清晰的月度消费报告。

## 解决的问题

现在大多数人的消费分散在微信、支付宝、银行卡、信用卡等多个平台。  
单个平台看不完整，手动记账又很难坚持。

账清楚希望解决的是：

> 不是让用户每天记账，而是帮用户每月快速整理账单。

## 核心功能

1. 支持导入微信、支付宝、银行卡、信用卡账单
2. 自动解析交易时间、金额、商户、支付方式等信息
3. 自动识别收入、支出、转账、还款等类型
4. 自动去重，避免同一笔消费重复统计
5. AI 自动分类消费记录
6. 生成月度消费报告
7. 分析异常支出和高频消费
8. 给出简单可执行的省钱建议

## 目标用户

- 上班族
- 学生
- 自由职业者
- 家庭记账用户
- 有记账意愿但不想每天手动记录的人

## 项目亮点

- 不要求用户每天手动记账
- 聚合多个消费平台账单
- 用 AI 自动完成分类和分析
- 每月只需几分钟即可完成消费复盘
- 不需要用户提供微信、支付宝、银行卡密码，隐私风险更低

## 技术方案

- 前端：Vue3 / React + TypeScript
- 后端：NestJS + MySQL
- 文件解析：CSV / Excel / PDF
- 数据可视化：ECharts
- AI 能力：消费分类、异常识别、月度总结、省钱建议

## 参赛方向

AI 应用 / 效率工具 / 生活服务 / 个人财务管理

## 报名总结

账清楚的目标是降低记账门槛，让用户不再依赖每天手动输入，而是通过账单导入和 AI 分析，快速完成个人消费复盘。

核心卖点是：

> **每月 5 分钟，自动整理微信、支付宝、银行卡账单。**

---

# 附：详细介绍 HTML

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>账清楚 - 智能账单整理工具</title>
  <style>
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      background: #f6f8fb;
      color: #1f2937;
      line-height: 1.7;
    }

    .page {
      max-width: 960px;
      margin: 0 auto;
      padding: 48px 24px;
    }

    .hero {
      padding: 56px 40px;
      border-radius: 28px;
      background: linear-gradient(135deg, #2563eb, #14b8a6);
      color: #ffffff;
      box-shadow: 0 20px 60px rgba(37, 99, 235, 0.24);
    }

    .hero h1 {
      margin: 0 0 16px;
      font-size: 42px;
      line-height: 1.2;
    }

    .hero p {
      margin: 0;
      font-size: 20px;
      opacity: 0.95;
    }

    .section {
      margin-top: 32px;
      padding: 32px;
      border-radius: 24px;
      background: #ffffff;
      box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06);
    }

    .section h2 {
      margin-top: 0;
      font-size: 26px;
      color: #111827;
    }

    .highlight {
      padding: 20px 24px;
      border-left: 5px solid #2563eb;
      background: #eff6ff;
      border-radius: 16px;
      font-size: 18px;
      font-weight: 600;
      color: #1d4ed8;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .card {
      padding: 20px;
      border-radius: 18px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
    }

    .card h3 {
      margin: 0 0 8px;
      font-size: 18px;
      color: #111827;
    }

    .card p {
      margin: 0;
      color: #4b5563;
    }

    .flow {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 16px;
    }

    .step {
      padding: 12px 16px;
      border-radius: 999px;
      background: #ecfeff;
      color: #0f766e;
      font-weight: 600;
    }

    .footer {
      margin-top: 32px;
      text-align: center;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <main class="page">
    <section class="hero">
      <h1>账清楚</h1>
      <p>每月 5 分钟，自动整理微信、支付宝、银行卡账单。</p>
    </section>

    <section class="section">
      <h2>项目简介</h2>
      <p>
        账清楚是一款智能账单整理工具，帮助用户把微信、支付宝、银行卡、信用卡等多个平台的账单统一整理成一份清晰的月度消费报告。
      </p>
      <div class="highlight">
        我们不要求用户每天手动记账，而是让用户每月导入一次账单，由系统自动完成整理和分析。
      </div>
    </section>

    <section class="section">
      <h2>用户痛点</h2>
      <div class="grid">
        <div class="card">
          <h3>消费平台分散</h3>
          <p>微信、支付宝、银行卡、信用卡各有账单，用户很难看到完整消费情况。</p>
        </div>
        <div class="card">
          <h3>手动记账麻烦</h3>
          <p>每天记录每一笔消费成本太高，大多数人很难长期坚持。</p>
        </div>
        <div class="card">
          <h3>账单不会分析</h3>
          <p>即使导出了账单，普通用户也很难自己整理、分类和复盘。</p>
        </div>
        <div class="card">
          <h3>不知道钱花哪了</h3>
          <p>月底只知道钱少了，却不知道哪类消费超支、哪些消费可以减少。</p>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>核心功能</h2>
      <div class="grid">
        <div class="card">
          <h3>多平台账单导入</h3>
          <p>支持微信、支付宝、银行卡、信用卡账单文件导入。</p>
        </div>
        <div class="card">
          <h3>自动解析与去重</h3>
          <p>自动提取时间、金额、商户、支付方式，并识别重复账单。</p>
        </div>
        <div class="card">
          <h3>AI 自动分类</h3>
          <p>根据商户和交易说明，将消费自动归类到餐饮、交通、购物等类别。</p>
        </div>
        <div class="card">
          <h3>月度消费报告</h3>
          <p>生成总支出、分类占比、消费趋势、高频商户和异常支出分析。</p>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>使用流程</h2>
      <div class="flow">
        <span class="step">1. 导出账单</span>
        <span class="step">2. 上传文件</span>
        <span class="step">3. 自动解析</span>
        <span class="step">4. AI 分类</span>
        <span class="step">5. 生成报告</span>
      </div>
    </section>

    <section class="section">
      <h2>项目亮点</h2>
      <ul>
        <li>把“每天记账”变成“每月整理一次账单”。</li>
        <li>降低记账门槛，更适合普通用户长期使用。</li>
        <li>聚合多个消费平台，形成完整消费视图。</li>
        <li>AI 自动分类和总结，帮助用户快速发现消费问题。</li>
        <li>不需要用户提供微信、支付宝、银行卡密码，隐私风险更低。</li>
      </ul>
    </section>

    <section class="section">
      <h2>技术方案</h2>
      <p>
        前端使用 Vue3 或 React，后端使用 NestJS 和 MySQL。文件解析支持 CSV、Excel、PDF 等格式，图表展示使用 ECharts，AI 能力用于消费分类、异常支出识别、月度总结和省钱建议生成。
      </p>
    </section>

    <section class="section">
      <h2>一句话总结</h2>
      <div class="highlight">
        账清楚：每月 5 分钟，自动整理微信、支付宝、银行卡账单，让用户真正知道钱花哪了。
      </div>
    </section>

    <footer class="footer">
      账清楚 · 智能账单整理工具
    </footer>
  </main>
</body>
</html>
```
