# 末日异变 · 进化失控 V5.0

小卖部停电了。蜗牛、壁虎、小蚁和小强要接力穿过 16 站，把一颗发光的橡果送到屋顶。沿路选择进化、接应街坊、收集萤火罐，点亮三种不同的结局。

[在线开玩](https://afterglow-rooftop-garden.vercel.app/) · [玩家指南](./V5.0.md) · [挑战 71 号线](https://afterglow-rooftop-garden.vercel.app/?relay=71)

## 开始游戏

下载仓库并解压，直接用浏览器打开根目录的 V5.0 轻量版或高清版 HTML。存档保存在本机浏览器，不同网址和离线文件的进度相互独立。

## 本地开发

使用 Node.js 24 和 npm。在仓库根目录执行以下命令。

~~~sh
npm ci
npm test
npm run build
npm start
~~~

打开 [本机游戏](http://127.0.0.1:4179/)。修改 game 目录中的源码或素材后，重新执行构建。测试覆盖接力规则、奇遇、屋顶图鉴和旅途手记。

## 发布

将 web-v50 目录的内容部署到静态站点根目录即可。构建还会生成两种离线 HTML 和 qa/v50-assets.json 校验清单。不同平台的图片编码结果可能略有差别。

[Game Anything 许可声明](./tools/game-anything-LICENSE.txt)
