# 简单后台启用步骤

后台地址：

`https://impenza.netlify.app/manage/`

旧后台地址 `/admin/` 也会自动跳到 `/manage/`。

## 1. 上传这版文件

把 `bag-shop-live` 文件夹里的新文件上传到 GitHub 仓库 `bag-shop-live`。

需要新增/更新的重点文件：

- `manage/`
- `netlify/functions/`
- `package.json`
- `app.js`
- `netlify.toml`
- `_redirects`
- `admin/index.html`

上传后点 GitHub 的 `Commit changes`。

## 2. 等 Netlify 自动部署

回到 Netlify 的 `impenza` 项目，进入 `Deploys`，等最新部署变成 Published。

## 3. 设置管理密码

在 Netlify 里打开：

`Project configuration` -> `Environment variables`

新增变量：

- Key: `SHOP_ADMIN_PASSWORD`
- Value: 你自己的管理密码

密码建议至少 12 位，包含字母和数字。不要发给别人。

保存后，去 `Deploys` 重新触发一次部署：

`Trigger deploy` -> `Deploy site`

## 4. 打开后台

打开：

`https://impenza.netlify.app/manage/`

输入你刚设置的管理密码。

进去后可以改：

- 店铺名
- TikTok 链接
- 首页文案
- AI 主播话术
- 商品名
- 商品价格
- 商品图片地址
- 商品颜色

点 `保存并更新网站` 后，前台网站通常几秒内更新。

## 图片怎么填

现在后台的图片字段可以填：

- 已有图片：`assets/structured-shoulder.png`
- 已有图片：`assets/canvas-tote.png`
- 已有图片：`assets/crossbody.png`
- 外部图片链接：`https://...`

如果你想直接在后台上传图片，我可以继续给后台加“上传图片”按钮。
