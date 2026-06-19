import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateTransactionDto, UpdateTransactionCategoryDto } from './dto';
import { BillingService } from './billing.service';

@Controller()
export class BillingController {
  constructor(private readonly billing: BillingService) { }

  @Get('health')
  health() {
    return this.billing.health();
  }

  @Get('categories')
  listCategories() {
    return this.billing.listCategories();
  }

  @Get('imports')
  listImports(@Query('userId', new DefaultValuePipe(1), ParseIntPipe) userId: number) {
    return this.billing.listImports(userId);
  }

  @Post('imports/upload')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  uploadImport(
    @UploadedFile() file: Express.Multer.File,
    @Body('userId') userId?: string,
    @Body('source') source?: string,
    @Body('originalName') originalName?: string,
  ) {
    return this.billing.uploadImport(file, {
      userId: userId ? Number(userId) : 1,
      source,
      originalName,
    });
  }

  @Post('imports/:id/confirm')
  confirmImport(@Param('id', ParseIntPipe) id: number) {
    return this.billing.confirmImport(id);
  }

  @Get('transactions')
  listTransactions(
    @Query('userId') userId?: string,
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('categoryName') categoryName?: string,
  ) {
    return this.billing.listTransactions({
      userId: userId ? Number(userId) : 1,
      year: year ? Number(year) : undefined,
      month: month ? Number(month) : undefined,
      categoryName,
    });
  }

  @Post('transactions')
  createTransaction(@Body() payload: CreateTransactionDto) {
    return this.billing.createTransaction(payload);
  }

  @Patch('transactions/:id/category')
  updateTransactionCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateTransactionCategoryDto,
  ) {
    return this.billing.updateTransactionCategory(id, payload);
  }

  @Get('reports/monthly')
  monthlyReport(
    @Query('userId') userId?: string,
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('mode') mode?: 'current' | 'historical',
  ) {
    const now = new Date();
    return this.billing.monthlyReport(
      userId ? Number(userId) : 1,
      year ? Number(year) : now.getFullYear(),
      month ? Number(month) : now.getMonth() + 1,
      mode as 'current' | 'historical' | undefined,
    );
  }

  @Get('reports/recent')
  recentReports(
    @Query('userId') userId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.billing.recentReports(userId ? Number(userId) : 1, limit ? Number(limit) : 3);
  }

  @Post('reports/monthly/ai')
  generateAiAnalysis(
    @Body('userId') userId?: number,
    @Body('year') year?: number,
    @Body('month') month?: number,
    @Body('force') force?: boolean,
  ) {
    const now = new Date();
    return this.billing.generateAiAnalysis(
      Number(userId || 1),
      Number(year || now.getFullYear()),
      Number(month || now.getMonth() + 1),
      Boolean(force),
    );
  }
}
