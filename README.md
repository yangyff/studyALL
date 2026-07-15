# Study Space — 个人学习平台

Vue 3 + Vite 前端，Express + MongoDB 后端，学习进度持久化存储。

涵盖三个学科：日语（假名 + N2 词汇）、Launchpad X、架子鼓。

---

## 环境要求

- Node.js 18+
- MongoDB（本地或远程）
- PM2（生产部署）：`npm install -g pm2`

---

## 首次安装

```bash
# 安装依赖
npm install

# 复制环境变量配置
cp .env.example .env
```

`.env` 默认内容，本地 MongoDB 直接可用，无需修改：

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=study_progress
USER_ID=default
```

---

## 开发模式

需要两个终端分别运行：

```bash
# 终端 1：启动 Express 后端（连 MongoDB）
node server.js

# 终端 2：启动 Vite 开发服务器（/api 自动代理到 3000）
npm run dev
```

浏览器访问 Vite 输出的地址（通常是 `http://localhost:5173`）。

---

## 生产部署（PM2）

```bash
# 1. 启动 MongoDB
brew services start mongodb-community@7.0

# 2. 构建前端
npm run build

# 3. 用 PM2 启动服务
pm2 start ecosystem.config.cjs

# 浏览器访问
open http://localhost:3000
```

### 常用 PM2 命令

```bash
pm2 logs study      # 查看日志
pm2 restart study   # 重启
pm2 stop study      # 停止
pm2 status          # 查看所有进程状态
```

### 开机自启

```bash
pm2 save
pm2 startup
# 按照输出的提示执行一条 sudo 命令即可
```

---

## 数据持久化说明

进度数据存储在 MongoDB `study_progress` 库，`progress` 集合，单文档结构：

```json
{
  "userId": "default",
  "jp":       { ... },   // 日语假名进度
  "n2":       { ... },   // N2 词汇 Leitner 卡片状态
  "drums":    { ... },   // 架子鼓课程进度
  "launchpad":{ ... }    // Launchpad X 章节进度
}
```

- 前端每次保存操作会在 800ms 防抖后同步到服务端
- 页面刷新 / 重启服务器时，从 MongoDB 加载进度，不再依赖浏览器 localStorage
- 服务端不可用时自动降级到 localStorage，恢复后继续同步
