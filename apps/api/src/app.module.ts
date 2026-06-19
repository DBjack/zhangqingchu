import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as mysql from 'mysql2/promise';
import { BillImport, Category, MonthlyAiReport, Transaction, User } from './entities';
import { BillingModule } from './modules/billing.module';

async function createDatabaseIfNotExists(config: ConfigService) {
  const host = config.get<string>('DB_HOST', '127.0.0.1');
  const port = Number(config.get<string>('DB_PORT', '3306'));
  const username = config.get<string>('DB_USERNAME', 'root');
  const password = config.get<string>('DB_PASSWORD', 'password');
  const database = config.get<string>('DB_DATABASE', 'zhangqingchu');

  const connection = await mysql.createConnection({
    host,
    port,
    user: username,
    password,
  });

  await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await connection.end();
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        await createDatabaseIfNotExists(config);
        return {
          type: 'mysql',
          host: config.get<string>('DB_HOST', '127.0.0.1'),
          port: Number(config.get<string>('DB_PORT', '3306')),
          username: config.get<string>('DB_USERNAME', 'root'),
          password: config.get<string>('DB_PASSWORD', 'password'),
          database: config.get<string>('DB_DATABASE', 'zhangqingchu'),
          entities: [User, Category, BillImport, Transaction, MonthlyAiReport],
          synchronize: config.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
          charset: 'utf8mb4',
        };
      },
    }),
    BillingModule,
  ],
})
export class AppModule { }
