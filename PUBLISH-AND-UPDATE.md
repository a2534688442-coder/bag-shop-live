# 长期发布和更新说明

这个版本适合做成一个长期可访问、后续可更新的网站。现在推荐使用内置的简单后台 `/manage/`。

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

### 推荐：简单后台

后台地址：

`https://impenza.netlify.app/manage/`

第一次启用步骤看 `SIMPLE-MANAGE-SETUP.md`。

### 备用：直接改文件

如果后台暂时不能用，也可以直接改这两个文件：

- `data/products.json`：商品、参考单价、MOQ、材质、交期、图片、颜色
- `data/site.json`：品牌名、联系链接、付款链接、付款说明、首页文字、首页主图

## 付款说明

这个网站默认是批发询盘站，不是零售结账站。客户先提交询盘，你确认数量、材质、包装、交期和正式报价后，再通过银行转账、PayPal、Stripe 或其他真实付款链接收款。

改完上传到 GitHub，网站会自动更新。

## 图片建议

每款包最好准备：

- 正面图
- 背面图
- 内里图
- 细节图
- 上身图

当前首页只显示一张主图。如果你后续想做商品详情页，我可以继续加多图轮播和单品页面。
