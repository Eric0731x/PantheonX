# AI Community Membership System

AI 社区会员管理系统 — 后端 + 数据库

## 快速启动

### 前置条件
- Node.js 20 LTS
- Docker & Docker Compose
- MySQL 8.0（或使用 Docker）

### 1. 启动数据库
```bash
docker-compose up -d
# 等待 MySQL 就绪（约 30s）
docker-compose logs -f mysql
```

### 2. 初始化后端环境
```bash
cd backend
cp .env.example .env
# 编辑 .env，填入真实的 JWT_SECRET 和 ENCRYPTION_KEY
npm install
```

### 3. 启动后端开发服务器
```bash
cd backend
npm run dev
# 服务运行在 http://localhost:3000
```

### 4. 健康检查
```bash
curl http://localhost:3000/health
# {"status":"ok","ts":...}
```

---

## 环境变量说明（backend/.env）

| 变量 | 说明 |
|------|------|
| `PORT` | 服务端口，默认 3000 |
| `DB_HOST/PORT/NAME/USER/PASS` | MySQL 连接信息 |
| `JWT_SECRET` | JWT 签名密钥（建议 32+ 字符随机字符串） |
| `JWT_EXPIRES_IN` | Token 有效期，默认 7d |
| `ENCRYPTION_KEY` | AES-256 加密密钥（64 位十六进制，即 32 字节） |
| `LOG_LEVEL` | 日志级别（debug/info/warn/error） |
| `LOG_DIR` | 日志目录，默认 ./logs |

### 生成 ENCRYPTION_KEY
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## API Base URL

```
http://localhost:3000/api/v1
```

所有受保护接口需携带 Header：
```
Authorization: Bearer <token>
```

## 主要模块

| 路径前缀 | 说明 |
|---------|------|
| `/api/v1/auth` | 注册/登录/登出 |
| `/api/v1/members` | 会员管理 |
| `/api/v1/activities` | 活动管理 |
| `/api/v1/records` | 参与记录与审核 |
| `/api/v1/benefits` | 福利商城 |
| `/api/v1/orders` | 兑换订单 |
| `/api/v1/config` | 等级配置 & 数据统计 |

---

## 默认超级管理员账号

| 字段 | 值 |
|------|-----|
| 邮箱 | `admin@ai-community.com` |
| 密码 | `Admin@123456` |
| 角色 | `admin` |

**首次部署后请立即修改密码。**

---

## 项目结构

```
backend/src/
├── app.ts               # Express 入口
├── config/              # 数据库连接、日志
├── models/              # 7 个 Sequelize 模型
├── middlewares/         # auth、roleGuard、errorHandler、rateLimiter
├── validators/          # Joi 校验规则
├── utils/
│   ├── crypto.ts        # AES-256-GCM 加密/解密
│   ├── tracker.ts       # 埋点事件追踪（写入 logs/tracker.log）
│   ├── errors.ts        # BizError
│   ├── id.ts            # UUID 生成
│   └── response.ts      # 统一响应格式
├── services/            # 业务逻辑（含核心事务）
└── controllers/         # HTTP 请求处理
```

## 埋点事件

关键操作均写入 `logs/tracker.log`（JSON Lines 格式），可接入 ELK/ClickHouse 等分析管道：

| 事件 | 触发时机 |
|------|---------|
| `order.exchange_success` | 积分兑换成功 |
| `order.exchange_failed` | 积分兑换失败 |
| `order.level_grant` | 等级福利自动发放 |
| `settlement.rewards_granted` | 活动奖励结算 |
| `settlement.level_upgrade` | 会员等级晋升 |
| `benefit.create` | 运营上架福利 |
| `benefit.status_change` | 福利上下架 |
| `record.audit` | 产出审核 |
| `activity.audit` | 活动审核 |
| `member.score_adjust` | 管理员手动调整积分 |
