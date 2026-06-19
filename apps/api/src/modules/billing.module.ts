import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillImport, Category, MonthlyAiReport, Transaction, User } from '../entities';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Category, BillImport, Transaction, MonthlyAiReport])],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule { }
