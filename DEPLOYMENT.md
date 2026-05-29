# VOTE Docker 上线部署说明

本项目当前推荐上线版本：

- 前端：`frontend-uniapp`
- 后端：`backend-springboot`
- 数据库：MySQL 8.4
- 部署：Docker Compose

## 1. 配置环境变量

复制模板：

```bash
cp .env.deploy.example .env.deploy
```

修改 `.env.deploy`：

```text
API_PORT=8080
MYSQL_USER=vote_app
MYSQL_PASSWORD=换成强密码
MYSQL_ROOT_PASSWORD=换成强密码
ADMIN_TOKEN=换成强后台Token
PUBLIC_BASE_URL=https://api.yourdomain.com
CORS_ORIGIN=https://api.yourdomain.com
```

## 2. 启动服务

```bash
docker compose --env-file .env.deploy up -d --build
```

检查：

```bash
docker compose ps
curl http://127.0.0.1:8080/healthz
```

后台：

```text
http://服务器IP:8080/admin
```

正式环境建议用 Nginx 绑定 HTTPS 域名。

## 3. 数据库安全策略

`docker-compose.yml` 中 MySQL 没有配置 `ports`，因此数据库不会暴露到公网或宿主机端口。

访问路径是：

```text
小程序 -> Spring Boot API -> Docker 内网 MySQL
```

数据库只在 Docker 网络 `vote_private` 内可见。

## 4. Nginx HTTPS 示例

```nginx
server {
  listen 443 ssl http2;
  server_name api.yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

  client_max_body_size 8m;

  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

## 5. 小程序配置

修改：

```text
frontend-uniapp/src/config.js
```

把：

```js
apiBase: "http://localhost:8080"
```

改为：

```js
apiBase: "https://api.yourdomain.com"
```

然后在微信公众平台配置合法请求域名。

## 6. 构建 uni-app 小程序

在 `frontend-uniapp` 中安装依赖并构建：

```bash
npm install
npm run build:mp-weixin
```

构建产物通常在：

```text
frontend-uniapp/dist/build/mp-weixin
```

也可以用 HBuilderX 打开 `frontend-uniapp` 运行到微信开发者工具。

## 7. 备份

MySQL 和上传文件都使用 Docker volume：

```text
vote_mysql
vote_uploads
```

备份示例：

```bash
docker exec vote-db mysqldump -u root -p vote > vote.sql
docker run --rm -v vote_uploads:/data -v "$PWD":/backup alpine tar -czf /backup/uploads.tar.gz /data
```
