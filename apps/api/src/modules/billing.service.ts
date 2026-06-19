import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'crypto';
import * as XLSX from 'xlsx';
import { Between, Repository } from 'typeorm';
import {
  BillImport,
  Category,
  ImportStatus,
  MonthlyAiReport,
  Transaction,
  TransactionType,
  User,
} from '../entities';
import { CreateTransactionDto, UpdateTransactionCategoryDto } from './dto';

const defaultCategories = [
  ['餐饮', '#2563EB', 10],
  ['交通', '#8B5CF6', 20],
  ['购物', '#2DD4BF', 30],
  ['日用超市', '#F59E0B', 40],
  ['娱乐', '#14B8A6', 50],
  ['其他', '#94A3B8', 90],
  ['待确认', '#F59E0B', 99],
] as const;

type UploadRow = Record<string, unknown>;

@Injectable()
export class BillingService implements OnModuleInit {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(BillImport) private readonly imports: Repository<BillImport>,
    @InjectRepository(Transaction) private readonly transactions: Repository<Transaction>,
    @InjectRepository(MonthlyAiReport) private readonly aiReports: Repository<MonthlyAiReport>,
  ) { }

  async onModuleInit(): Promise<void> {
    await this.seedDefaults();
  }

  async health(): Promise<{ status: string }> {
    await this.users.query('SELECT 1');
    return { status: 'ok' };
  }

  async listCategories(): Promise<Category[]> {
    this.logger.debug('Listing categories');
    const categories = await this.categories.find({ order: { sortOrder: 'ASC' } });
    this.logger.debug(`Found ${categories.length} categories`);
    return categories;
  }

  async listImports(userId = 1): Promise<BillImport[]> {
    this.logger.debug(`Listing imports for user ${userId}`);
    const imports = await this.imports.find({ where: { userId }, order: { createdAt: 'DESC' } });
    this.logger.debug(`Found ${imports.length} imports for user ${userId}`);
    return imports;
  }

  async listTransactions(filters: {
    userId?: number;
    year?: number;
    month?: number;
    categoryName?: string;
  }): Promise<Transaction[]> {
    const userId = Number(filters.userId ?? 1);
    const query = this.transactions
      .createQueryBuilder('transaction')
      .where('transaction.user_id = :userId', { userId })
      .orderBy('transaction.traded_at', 'DESC');

    if (filters.year) {
      query.andWhere('YEAR(transaction.traded_at) = :year', { year: Number(filters.year) });
    }
    if (filters.month) {
      query.andWhere('MONTH(transaction.traded_at) = :month', { month: Number(filters.month) });
    }
    if (filters.categoryName) {
      query.andWhere('transaction.category_name = :categoryName', { categoryName: filters.categoryName });
    }

    return query.getMany();
  }

  async createTransaction(payload: CreateTransactionDto): Promise<Transaction> {
    this.logger.debug(`Creating transaction for merchant: ${payload.merchant}`);
    await this.ensureUser(payload.userId ?? 1);
    const transaction = this.transactions.create({
      userId: payload.userId ?? 1,
      importId: payload.importId ?? null,
      merchant: payload.merchant,
      tradedAt: this.parseDate(payload.tradedAt),
      channel: payload.channel ?? '微信支付',
      amount: this.parseAmount(payload.amount),
      transactionType: payload.transactionType ?? TransactionType.Expense,
      categoryName: payload.categoryName ?? this.inferCategory(payload.merchant),
      note: payload.note ?? null,
    });
    const saved = await this.transactions.save(transaction);
    this.logger.log(`Transaction created successfully: ${saved.id}`);
    return saved;
  }

  async updateTransactionCategory(
    id: number,
    payload: UpdateTransactionCategoryDto,
  ): Promise<Transaction> {
    this.logger.debug(`Updating transaction ${id} category to: ${payload.categoryName}`);
    const transaction = await this.transactions.findOneBy({ id });
    if (!transaction) {
      this.logger.warn(`Transaction not found: ${id}`);
      throw new NotFoundException('Transaction not found');
    }
    transaction.categoryName = payload.categoryName;
    const saved = await this.transactions.save(transaction);
    this.logger.log(`Transaction ${id} category updated to: ${payload.categoryName}`);
    return saved;
  }

  async uploadImport(
    file: Express.Multer.File,
    options: { userId?: number; source?: string; originalName?: string },
  ): Promise<{ import_record: BillImport; transactions: Transaction[] }> {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    const filename = options.originalName || file.originalname;
    const userId = Number(options.userId ?? 1);
    await this.ensureUser(userId);
    const fileHash = createHash('sha256').update(file.buffer).digest('hex');
    const existingImport = await this.imports.findOneBy({ userId, fileHash });
    if (existingImport) {
      throw new ConflictException('该账单文件已经导入，请勿重复上传');
    }
    this.logger.debug(`Uploading import file: ${filename}, size: ${file.size} bytes`);
    const rawRows = this.rowsFromUpload(file, filename);
    this.logger.debug(`Raw rows parsed: ${rawRows.length}`);
    if (rawRows.length > 0) {
      this.logger.debug(`First row keys: ${Object.keys(rawRows[0]).join(', ')}`);
      this.logger.debug(`First row sample: ${JSON.stringify(rawRows[0])}`);
    }
    const rows = this.normalizeRows(rawRows);
    this.logger.debug(`Normalized rows: ${rows.length}`);
    if (rows.length === 0) {
      throw new BadRequestException(`未解析到账单明细，请确认文件是微信支付导出的 Excel/CSV：${filename}`);
    }
    const dates = rows.map((row) => row.tradedAt.getTime());
    const expenseTotal = rows
      .filter((row) => row.transactionType === TransactionType.Expense)
      .reduce((sum, row) => sum + Number(row.amount), 0);
    const incomeTotal = rows
      .filter((row) => row.transactionType === TransactionType.Income)
      .reduce((sum, row) => sum + Number(row.amount), 0);

    const importRecord = await this.imports.save(
      this.imports.create({
        userId,
        source: options.source ?? 'wechat',
        filename,
        fileHash,
        status: ImportStatus.Parsed,
        totalCount: rows.length,
        startedOn: dates.length ? this.formatDate(new Date(Math.min(...dates))) : null,
        endedOn: dates.length ? this.formatDate(new Date(Math.max(...dates))) : null,
        incomeTotal: incomeTotal.toFixed(2),
        expenseTotal: expenseTotal.toFixed(2),
      }),
    );

    const transactions: Transaction[] = [];
    let newCount = 0;
    let updatedCount = 0;

    for (const row of rows) {
      let existingTransaction: Transaction | null = null;

      if (row.tradeNo) {
        existingTransaction = await this.transactions.findOneBy({ userId, tradeNo: row.tradeNo });
      }

      if (existingTransaction) {
        this.logger.debug(`Updating existing transaction with tradeNo: ${row.tradeNo}`);
        existingTransaction.merchant = row.merchant;
        existingTransaction.tradedAt = row.tradedAt;
        existingTransaction.channel = row.channel;
        existingTransaction.amount = row.amount;
        existingTransaction.transactionType = row.transactionType;
        existingTransaction.categoryName = row.categoryName;
        existingTransaction.importId = importRecord.id;
        const updated = await this.transactions.save(existingTransaction);
        transactions.push(updated);
        updatedCount++;
      } else {
        const newTransaction = await this.transactions.save(
          this.transactions.create({
            ...row,
            userId,
            importId: importRecord.id,
          }),
        );
        transactions.push(newTransaction);
        newCount++;
      }
    }

    this.logger.log(`Import ${importRecord.id} created: ${newCount} new, ${updatedCount} merged transactions`);
    return { import_record: importRecord, transactions };
  }

  async confirmImport(id: number): Promise<BillImport> {
    this.logger.debug(`Confirming import: ${id}`);
    const importRecord = await this.imports.findOneBy({ id });
    if (!importRecord) {
      this.logger.warn(`Import record not found: ${id}`);
      throw new NotFoundException('Import record not found');
    }
    importRecord.status = ImportStatus.Confirmed;
    const saved = await this.imports.save(importRecord);
    this.logger.log(`Import ${id} confirmed`);
    return saved;
  }

  async monthlyReport(
    userId = 1,
    year = new Date().getFullYear(),
    month = new Date().getMonth() + 1,
    mode: 'current' | 'historical' = 'current',
  ) {
    const now = new Date();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;

    let rows: Transaction[];

    if (isCurrentMonth || mode === 'current') {
      // 当前月份：使用交易时间过滤
      const start = new Date(year, month - 1, 1, 0, 0, 0);
      const end = new Date(year, month, 0, 23, 59, 59);
      rows = await this.transactions.find({
        where: { userId, tradedAt: Between(start, end) },
      });
    } else {
      // 历史月份：使用导入记录的时间范围过滤
      const start = new Date(year, month - 1, 1, 0, 0, 0);
      const end = new Date(year, month, 0, 23, 59, 59);

      // 查找在该月份有交易的导入记录
      const imports = await this.imports
        .createQueryBuilder('import')
        .where('import.user_id = :userId', { userId })
        .andWhere(
          '(import.started_on <= :end AND import.ended_on >= :start)',
        )
        .setParameters({ start: this.formatDate(start), end: this.formatDate(end) })
        .getMany();

      const importIds = imports.map(i => i.id);
      if (importIds.length === 0) {
        rows = [];
      } else if (importIds.length === 1) {
        rows = await this.transactions.find({
          where: { userId, importId: importIds[0] },
        });
      } else {
        rows = await this.transactions
          .createQueryBuilder('transaction')
          .where('transaction.user_id = :userId', { userId })
          .andWhere('transaction.import_id IN (:...importIds)', { importIds })
          .getMany();
      }
    }
    const categories = await this.listCategories();
    const colorMap = new Map(categories.map((category) => [category.name, category.color]));
    const expenseRows = rows.filter((row) => row.transactionType === TransactionType.Expense);
    const incomeRows = rows.filter((row) => row.transactionType === TransactionType.Income);
    const expenseTotal = this.sumAmounts(expenseRows);
    const incomeTotal = this.sumAmounts(incomeRows);

    const categoryMap = new Map<string, number>();
    const merchantMap = new Map<string, { name: string; category_name: string; amount: number }>();
    for (const row of expenseRows) {
      categoryMap.set(row.categoryName, (categoryMap.get(row.categoryName) ?? 0) + Number(row.amount));
      const key = `${row.merchant}::${row.categoryName}`;
      const existing = merchantMap.get(key);
      merchantMap.set(key, {
        name: row.merchant,
        category_name: row.categoryName,
        amount: (existing?.amount ?? 0) + Number(row.amount),
      });
    }

    const categoryShares = [...categoryMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount]) => ({
        name,
        amount: amount.toFixed(2),
        percent: expenseTotal ? Number(((amount / expenseTotal) * 100).toFixed(1)) : 0,
        color: colorMap.get(name) ?? '#94A3B8',
      }));

    const topMerchants = [...merchantMap.values()]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)
      .map((merchant) => ({ ...merchant, amount: merchant.amount.toFixed(2) }));

    const summary = {
      month: `${year}-${String(month).padStart(2, '0')}`,
      income_total: incomeTotal.toFixed(2),
      expense_total: expenseTotal.toFixed(2),
      net_balance: (incomeTotal - expenseTotal).toFixed(2),
      category_shares: categoryShares,
      top_merchants: topMerchants,
    };
    const fingerprint = this.buildReportFingerprint(summary);
    const cached = await this.aiReports.findOneBy({ userId, year, month });
    return {
      ...summary,
      ai_insights: cached?.dataFingerprint === fingerprint ? cached.insights : [],
    };
  }

  async generateAiAnalysis(
    userId = 1,
    year = new Date().getFullYear(),
    month = new Date().getMonth() + 1,
    force = false,
  ): Promise<{ insights: string[]; cached: boolean }> {
    const apiKey = this.config.get<string>('SILICONFLOW_API_KEY');
    if (!apiKey) {
      throw new ServiceUnavailableException('AI analysis is not configured');
    }

    const report = await this.monthlyReport(userId, year, month);
    if (Number(report.income_total) === 0 && Number(report.expense_total) === 0) {
      throw new BadRequestException('本月暂无账单数据，无法生成 AI 分析');
    }

    const baseUrl = this.config
      .get<string>('SILICONFLOW_BASE_URL', 'https://api.siliconflow.cn/v1')
      .replace(/\/$/, '');
    const model = this.config.get<string>('SILICONFLOW_MODEL', 'deepseek-ai/DeepSeek-V4-Flash');
    const promptVersion = 'monthly-analysis-v1';
    const fingerprint = this.buildReportFingerprint(report);
    const cachedReport = await this.aiReports.findOneBy({ userId, year, month });
    if (
      !force &&
      cachedReport?.dataFingerprint === fingerprint &&
      cachedReport.model === model &&
      cachedReport.promptVersion === promptVersion
    ) {
      return { insights: cachedReport.insights, cached: true };
    }
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              '你是严谨的个人消费分析助手。只能依据提供的账单汇总给出结论，不得编造趋势、预算或用户背景。输出严格 JSON：{"insights":["建议1","建议2"]}，包含 3 到 5 条简短、可执行的中文分析。',
          },
          {
            role: 'user',
            content: JSON.stringify({
              month: report.month,
              income_total: report.income_total,
              expense_total: report.expense_total,
              net_balance: report.net_balance,
              category_shares: report.category_shares,
              top_merchants: report.top_merchants,
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
    }).catch((error: unknown) => {
      this.logger.error('SiliconFlow request failed', error instanceof Error ? error.stack : String(error));
      throw new BadGatewayException('AI 服务暂时不可用，请稍后重试');
    });

    if (!response.ok) {
      this.logger.error(`SiliconFlow returned HTTP ${response.status}`);
      throw new BadGatewayException(`AI 服务返回异常 (${response.status})`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new BadGatewayException('AI 服务未返回分析内容');
    }

    const insights = this.parseAiInsights(content);
    if (insights.length === 0) {
      throw new BadGatewayException('AI 分析结果格式不正确');
    }
    const record = cachedReport ?? this.aiReports.create({ userId, year, month });
    record.dataFingerprint = fingerprint;
    record.model = model;
    record.promptVersion = promptVersion;
    record.insights = insights;
    await this.aiReports.save(record);
    return { insights, cached: false };
  }

  async recentReports(userId = 1, limit = 3) {
    const rows = await this.transactions
      .createQueryBuilder('transaction')
      .select('YEAR(transaction.traded_at)', 'year')
      .addSelect('MONTH(transaction.traded_at)', 'month')
      .addSelect(
        'SUM(CASE WHEN transaction.transaction_type = :expenseType THEN transaction.amount ELSE 0 END)',
        'amount',
      )
      .where('transaction.user_id = :userId', { userId })
      .setParameter('expenseType', TransactionType.Expense)
      .groupBy('YEAR(transaction.traded_at)')
      .addGroupBy('MONTH(transaction.traded_at)')
      .orderBy('year', 'DESC')
      .addOrderBy('month', 'DESC')
      .limit(limit)
      .getRawMany<{ year: number; month: number; amount: string }>();

    return rows.map((row) => ({
      year: Number(row.year),
      month_number: Number(row.month),
      month: `${row.month}月`,
      title: `${row.year}年${row.month}月账单`,
      amount: Number(row.amount).toFixed(2),
      // 暂无上月对比计算时不伪造环比数据。
      delta: '',
      down: false,
    }));
  }

  private async seedDefaults(): Promise<void> {
    await this.ensureUser(1);
    await this.removeLegacyDemoData();

    for (const [name, color, sortOrder] of defaultCategories) {
      const exists = await this.categories.findOneBy({ name });
      if (!exists) {
        await this.categories.save(this.categories.create({ name, color, sortOrder }));
      }
    }

    // 分类规则属于应用配置，可以初始化；用户账单必须来自真实导入，不能自动造数。
  }

  private async removeLegacyDemoData(): Promise<void> {
    const legacyImports = await this.imports.find({
      where: {
        userId: 1,
        source: 'wechat',
        filename: 'demo.csv',
        totalCount: 6,
        startedOn: '2024-05-08',
        endedOn: '2024-05-10',
        incomeTotal: '12560.00',
        expenseTotal: '6742.80',
      },
    });

    for (const legacyImport of legacyImports) {
      await this.transactions.delete({ importId: legacyImport.id });
      await this.imports.delete(legacyImport.id);
      this.logger.log(`Removed legacy demo import ${legacyImport.id}`);
    }
  }

  private async ensureUser(id: number): Promise<User> {
    const existing = await this.users.findOneBy({ id });
    if (existing) {
      return existing;
    }
    return this.users.save(this.users.create({ id, nickname: '小清楚' }));
  }

  private rowsFromUpload(file: Express.Multer.File, filename: string): UploadRow[] {
    const isCsv = filename.toLowerCase().endsWith('.csv') || !this.looksLikeXlsx(file.buffer);
    if (isCsv) {
      return this.parseCsv(file.buffer.toString('utf8').replace(/^\uFEFF/, ''));
    }
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
    return this.rowsFromWechatBillSheet(rawRows);
  }

  private looksLikeXlsx(buffer: Buffer): boolean {
    return buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;
  }

  private rowsFromWechatBillSheet(rows: unknown[][]): UploadRow[] {
    const headerIndex = rows.findIndex((row) => {
      const values = row.map((value) => String(value).trim());
      return values.includes('交易时间') && values.includes('交易对方') && values.some((value) => value.includes('金额'));
    });

    if (headerIndex === -1) {
      return XLSX.utils.sheet_to_json<UploadRow>(
        XLSX.utils.aoa_to_sheet(rows),
        { defval: '' },
      );
    }

    const headers = rows[headerIndex].map((value) => String(value).trim());
    return rows
      .slice(headerIndex + 1)
      .filter((row) => row.some((value) => String(value).trim() !== ''))
      .map((row) =>
        headers.reduce<UploadRow>((record, header, index) => {
          if (header) {
            record[header] = row[index] ?? '';
          }
          return record;
        }, {}),
      );
  }

  private parseCsv(content: string): UploadRow[] {
    const [headerLine, ...lines] = content.split(/\r?\n/).filter(Boolean);
    const headers = headerLine.split(',').map((header) => header.trim());
    return lines.map((line) => {
      const values = line.split(',').map((value) => value.trim());
      return headers.reduce<UploadRow>((row, header, index) => {
        row[header] = values[index] ?? '';
        return row;
      }, {});
    });
  }

  private normalizeRows(rows: UploadRow[]): Array<{
    merchant: string;
    tradedAt: Date;
    channel: string;
    amount: string;
    transactionType: TransactionType;
    categoryName: string;
    note: null;
    tradeNo: string | null;
  }> {
    return rows
      .map((row) => {
        const merchant = String(
          row.merchant ??
          row['商户'] ??
          row['交易对方'] ??
          row['商品'] ??
          row['__EMPTY_1'] ??
          row['__EMPTY_2'] ??
          '').trim();
        if (!merchant) {
          return null;
        }
        const tradedAt = String(
          row.tradedAt ??
          row.traded_at ??
          row['交易时间'] ??
          row['时间'] ??
          row['微信支付账单明细'] ??
          '').trim();
        const amount =
          row.amount ??
          row['金额'] ??
          row['金额(元)'] ??
          row['支出'] ??
          row['收入'] ??
          row['__EMPTY_4'] ??
          '0';
        const channel = String(
          row.channel ??
          row['支付方式'] ??
          row['渠道'] ??
          row['__EMPTY_5'] ??
          '微信支付').trim();
        const explicitDirection = row['收/支'] ?? row['收支'];
        const transactionTypeStr = String(
          row.transactionType ??
          explicitDirection ??
          row['交易类型'] ??
          row['__EMPTY_3'] ??
          '').trim();
        const categoryName = String(
          row.categoryName ??
          row.category_name ??
          row['分类'] ??
          this.inferCategory(merchant)).trim();
        const tradeNo = String(
          row.tradeNo ??
          row.trade_no ??
          row['交易单号'] ??
          row['商户订单号'] ??
          row['订单号'] ??
          row['__EMPTY_7'] ??
          row['__EMPTY_8'] ??
          '').trim() || null;

        let transactionType = TransactionType.Expense;
        if (transactionTypeStr.includes('收入') || transactionTypeStr.includes('收款')) {
          transactionType = TransactionType.Income;
        }
        if (
          transactionTypeStr.includes('中性') ||
          (explicitDirection !== undefined && !transactionTypeStr.includes('收入') && !transactionTypeStr.includes('支出'))
        ) {
          return null;
        }

        return {
          merchant,
          tradedAt: this.parseDate(tradedAt),
          channel,
          amount: this.parseAmount(amount),
          transactionType,
          categoryName,
          note: null,
          tradeNo,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }

  private inferCategory(merchant: string): string {
    const rules: Array<[string[], string]> = [
      [['美团', '星巴克', '餐', '咖啡', '外卖'], '餐饮'],
      [['滴滴', '地铁', '公交', '出行'], '交通'],
      [['淘宝', '京东', '拼多多'], '购物'],
      [['盒马', '超市', '便利店'], '日用超市'],
      [['抖音', '电影', '游戏'], '娱乐'],
    ];
    return rules.find(([keywords]) => keywords.some((keyword) => merchant.includes(keyword)))?.[1] ?? '待确认';
  }

  private parseAmount(raw: unknown): string {
    const amount = Math.abs(Number(String(raw).replace(/[¥,]/g, '').trim() || '0'));
    return amount.toFixed(2);
  }

  private parseDate(raw: string): Date {
    const numValue = parseFloat(raw);
    if (!isNaN(numValue)) {
      const excelDate = numValue;
      const unixTimestamp = (excelDate - 25569) * 86400 * 1000;
      const date = new Date(unixTimestamp);
      if (!Number.isNaN(date.getTime())) {
        return date;
      }
    }

    const normalized = raw.includes('T') ? raw : raw.replace(/-/g, '/');
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date: ${raw}`);
    }
    return date;
  }

  private formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  private sumAmounts(rows: Transaction[]): number {
    return rows.reduce((sum, row) => sum + Number(row.amount), 0);
  }

  private parseAiInsights(content: string): string[] {
    const start = content.indexOf('{');
    const end = content.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const parsed = JSON.parse(content.slice(start, end + 1)) as { insights?: unknown };
        if (Array.isArray(parsed.insights)) {
          return parsed.insights
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 5);
        }
      } catch {
        // 下方使用纯文本行作为兼容回退。
      }
    }

    return content
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-*\d.、\s]+/, '').trim())
      .filter((line) => line && !line.startsWith('```'))
      .slice(0, 5);
  }

  private buildReportFingerprint(report: {
    month: string;
    income_total: string;
    expense_total: string;
    net_balance: string;
    category_shares: unknown[];
    top_merchants: unknown[];
  }): string {
    return createHash('sha256')
      .update(JSON.stringify({
        month: report.month,
        income_total: report.income_total,
        expense_total: report.expense_total,
        net_balance: report.net_balance,
        category_shares: report.category_shares,
        top_merchants: report.top_merchants,
      }))
      .digest('hex');
  }
}
