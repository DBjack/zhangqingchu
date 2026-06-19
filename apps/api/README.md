# 账清楚 API

NestJS + TypeORM + MySQL 后端服务，覆盖账单导入、分类确认、月报和历史账单业务。

## 本地启动

先创建 MySQL 数据库：

```sql
CREATE DATABASE zhangqingchu DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

安装依赖并启动：

```powershell
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
pnpm api:dev
```

默认端口：`8000`

接口前缀：`/api/v1`

核心接口：

- `GET /api/v1/health`
- `GET /api/v1/categories`
- `GET /api/v1/transactions`
- `POST /api/v1/transactions`
- `PATCH /api/v1/transactions/:id/category`
- `GET /api/v1/imports`
- `POST /api/v1/imports/upload`
- `POST /api/v1/imports/:id/confirm`
- `GET /api/v1/reports/monthly`
- `GET /api/v1/reports/recent`
