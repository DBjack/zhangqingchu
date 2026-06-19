# 账清楚 Monorepo

当前仓库已拆为 monorepo：

- `apps/web`：React + Vite 前端原型
- `apps/miniprogram`：原生微信小程序
- `apps/api`：NestJS + TypeORM + MySQL 后端服务

## 启动 Web

```powershell
pnpm install
pnpm web:dev
```

## 启动 API

先创建 MySQL 数据库：

```sql
CREATE DATABASE zhangqingchu DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

再启动服务：

```powershell
pnpm install
Copy-Item apps/api/.env.example apps/api/.env
pnpm api:dev
```

接口前缀：`http://127.0.0.1:8000/api/v1`

Web 前端可通过 `apps/web/.env` 配置：

```ini
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```
