# 长期发布和更新说明

这个版本适合做成一个长期可访问、后续可更新的网站。

## 推荐发布方式

推荐使用 GitHub + Netlify：

1. 新建一个 GitHub 仓库。
2. 上传 `bag-shop-live` 文件夹里的所有文件。
3. 在 Netlify 选择 “Add new site” -> “Import an existing project”。
4. 连接 GitHub 仓库。
5. 构建设置保持简单：
   - Build command 留空
   - Publish directory 填 `.`
6. 发布后会得到一个 `https://你的站点名.netlify.app` 链接。

这样做的好处：以后你改商品、价格、图片，Netlify 会自动重新发布。

## 后续更新方式

### 简单更新

直接改这两个文件：

- `data/products.json`：商品、价格、图片、颜色
- `data/site.json`：店铺名、TikTok 链接、首页文字、AI 主播话术

改完上传到 GitHub，网站会自动更新。

### 后台更新

这个网站已经准备了 `/admin/` 后台配置。要启用后台，需要在 Netlify 里完成：

1. 进入站点设置。
2. 启用 Identity。
3. 启用 Git Gateway。
4. 邀请你的邮箱作为管理员。
5. 打开 `https://你的站点名.netlify.app/admin/` 登录。

登录后可以在线改商品、上传新包包图片、改首页文字。

## 图片建议

每款包最好准备：

- 正面图
- 背面图
- 内里图
- 细节图
- 上身图

当前首页只显示一张主图。如果你后续想做商品详情页，我可以继续加多图轮播和单品页面。
