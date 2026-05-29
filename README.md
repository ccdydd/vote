# 微信小程序二选一投票系统

这是一个 VOTE 投票系统项目。当前已新增上线版技术栈：

- `frontend-uniapp`：uni-app + Vue 3 小程序前端
- `backend-springboot`：Spring Boot + MySQL 后端
- `docker-compose.yml`：Spring Boot API + MySQL 内网部署

旧版原生小程序和 Node.js 版本仍保留在：

- `miniprogram`
- `server`

详细迁移说明见：[STACK_MIGRATION_REPORT.md](C:/Users/PC/Desktop/vote/STACK_MIGRATION_REPORT.md)

旧版轻量示例包含：

- 微信小程序原生投票页
- 往期 VOTE 搜索和结果查看页
- 后台管理页面
- 后台指定展示到小程序前端的 VOTE
- 后台编辑每期 VOTE 的结束时间
- Node.js 后端接口
- 本地 JSON 持久化数据
- 防重复投票逻辑
- MySQL 建表 SQL

## 目录结构

```text
.
├── miniprogram/        微信小程序原生页面
├── server/             后端服务、后台页面、上传目录
├── sql/schema.sql      MySQL 建表语句
└── package.json
```

## 启动后端和后台

上线部署请看：[DEPLOYMENT.md](C:/Users/PC/Desktop/vote/DEPLOYMENT.md)

推荐直接双击或运行：

```powershell
.\start-server.cmd
```

如果 PowerShell 允许运行脚本，也可以：

```powershell
.\start-server.ps1
```

也可以用 npm：

```bash
npm start
```

启动后访问：

- 后台管理：http://localhost:3000/admin
- 当前投票接口：http://localhost:3000/api/vote/current
- 往期投票接口：http://localhost:3000/api/vote/history

后台创建的新投票会写入 `server/data/vote-db.json`。

## 打开小程序

1. 打开微信开发者工具
2. 导入 `miniprogram` 目录
3. AppID 可先使用测试号或 touristappid
4. 确认详情里的“不校验合法域名”已开启
5. 后端保持运行在 `http://localhost:3000`

小程序端接口地址在 `miniprogram/app.js` 的 `apiBase` 中配置。

小程序页面：

- 首页：`pages/vote/vote`
- 往期 VOTE：`pages/history/history`

首页底部的“查看往期 VOTE”会跳转到往期页面，支持按标题搜索每一期 VOTE。

## 接口

### 获取当前投票

```http
GET /api/vote/current
```

请求头：

```text
x-openid: 用户 openid
```

### 提交投票

```http
POST /api/vote/submit
Content-Type: application/json
```

```json
{
  "topicId": 1,
  "choice": "A"
}
```

### 后台列表

```http
GET /admin/vote/list
```

### 后台查看某期结果

```http
GET /admin/vote/result/:id
```

### 后台指定前端展示某期

```http
POST /admin/vote/display/:id
```

### 后台新建

```http
POST /admin/vote/create
Content-Type: application/json
```

```json
{
  "title": "你更喜欢哪一个？",
  "optionAName": "选项 A",
  "optionAImage": "/uploads/a.jpg",
  "optionBName": "选项 B",
  "optionBImage": "/uploads/b.jpg",
  "startTime": "2026-05-29T00:00:00.000Z",
  "endTime": "2026-12-31T23:59:59.000Z",
  "status": "active"
}
```

### 后台上传

```http
POST /admin/upload
Content-Type: application/json
```

```json
{
  "fileName": "a.jpg",
  "dataUrl": "data:image/jpeg;base64,..."
}
```

## 替换为真实微信 openid

当前小程序为了本地演示，在 `miniprogram/app.js` 里生成了 demo openid。

上线时建议：

1. 小程序调用 `wx.login` 获取 `code`
2. 后端使用 `appid + secret + code` 调微信接口换取 `openid`
3. 后端签发自有登录态
4. 投票接口从登录态中读取 openid，而不是信任前端传入的 `x-openid`

## 替换为 MySQL

本项目先用 JSON 文件持久化，方便直接运行。迁移 MySQL 时，把 `server/index.js` 中的 `readStore/writeStore` 替换为数据库查询即可，表结构见 `sql/schema.sql`。
