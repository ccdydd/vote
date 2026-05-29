# VOTE 技术栈迁移报告

## 新技术栈

### 前端

前端已新增 uni-app 版本：

```text
frontend-uniapp
```

技术：

- uni-app
- Vue 3
- `view` / `image` / `button` 等跨端组件
- `uni.navigateTo` / `uni.navigateBack` 页面路由
- `uni.request` 请求后端接口

主要页面：

```text
frontend-uniapp/src/pages/vote/vote.vue
frontend-uniapp/src/pages/history/history.vue
```

接口地址集中配置：

```text
frontend-uniapp/src/config.js
```

上线时把 `apiBase` 改成 HTTPS 域名。

### 后端

后端已新增 Spring Boot 版本：

```text
backend-springboot
```

技术：

- Spring Boot 3.3
- Spring Web
- Spring Data JPA
- Bean Validation
- MySQL Connector/J
- Java 21

主要接口：

- `GET /api/vote/current`
- `GET /api/vote/history`
- `GET /api/vote/{id}`
- `POST /api/vote/submit`
- `GET /admin/vote/list`
- `GET /admin/vote/result/{id}`
- `POST /admin/vote/create`
- `PUT /admin/vote/{id}`
- `DELETE /admin/vote/{id}`
- `POST /admin/upload`
- `GET /healthz`

后台管理页面由 Spring Boot 静态资源提供：

```text
http://localhost:8080/admin
```

后台接口通过 `x-admin-token` 保护。

### 数据库

数据库改为 MySQL，并通过 Docker 内网访问。

安全策略：

- MySQL 容器不映射宿主机端口
- 只有 `vote-api` 容器可通过 Docker network 访问数据库
- 后台接口需要 `ADMIN_TOKEN`
- 小程序只访问后端 API，不直接接触数据库

数据库表：

- `vote_topic`
- `vote_record`
- `app_setting`

SQL 参考：

```text
sql/schema-springboot.sql
```

Spring Boot 默认使用 JPA 自动建表：

```yaml
spring.jpa.hibernate.ddl-auto=update
```

## Docker 部署

已新增：

```text
docker-compose.yml
Dockerfile
backend-springboot/Dockerfile
.env.deploy.example
```

部署步骤：

```bash
cp .env.deploy.example .env.deploy
```

修改 `.env.deploy` 中的密码和 Token 后运行：

```bash
docker compose --env-file .env.deploy up -d --build
```

健康检查：

```bash
curl http://localhost:8080/healthz
```

后台：

```text
http://localhost:8080/admin
```

## Git 状态

当前目录还不是 Git 仓库，也没有远程地址：

```text
fatal: not a git repository
```

因此无法直接上传到你的 Git。需要你提供：

```text
Git 仓库地址
分支名
是否需要初始化仓库
```

拿到地址后可执行：

```bash
git init
git add .
git commit -m "Migrate to uni-app Spring Boot Docker stack"
git branch -M main
git remote add origin <your-git-url>
git push -u origin main
```
