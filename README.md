# TravelChart 途划 · 移动端

基于 uni-app 的旅行规划客户端。搜索页面使用服务端的 POI 搜索接口。本仓库只包含客户端；可参阅 [TravelChart 后端](https://github.com/ChuSuYa/travel-chart-server) 配置本地服务。

## 本地开发

```sh
npm ci
npm run dev:h5
```

生产构建：`npm run build:h5`。如需连接本地或已部署的后端，按环境配置 `VITE_API_BASE_URL`；未设置时的默认值为 `http://localhost:8080/api`。

## 提交前检查

使用 Node.js 24 和 npm：

```sh
npm ci
npm test           # 运行 Node.js 测试
npm run check:h5   # 运行测试，再依次构建普通版和免登录试用版
```

两种构建共用 `dist/build/h5`，因此检查通过后目录中保留的是试用版。如需普通版产物，再运行 `npm run build:h5`。目标分支为 `master` 或 `preview/h5-trial` 的拉取请求会自动执行同样的检查，不会部署。

## 许可范围

本仓库由项目维护者有权授权的原创软件和相关文档采用 [MIT License](LICENSE)。第三方依赖继续适用各自的许可。

`public/images/`、`static/` 中的照片、图标和其他媒体，以及任何其他第三方素材，不包含在本仓库的 MIT 授权中，除非该素材另有明确许可。分发这些素材前，请查验其来源及授权。其他 TravelChart 仓库不适用本文件。

## 免登录 H5 试用

```bash
npm ci
npm run build:demo
npx --offline vite preview --outDir dist/build/h5 --host 127.0.0.1
```

试用模式只提供青岛、杭州、成都的本地样例：搜索景点、把选中的地点放到第 1 天第一站、生成 1–3 天游览示例、保存并从行程库重新打开。不需账号，不连接真实 API，不采集体验数据；行程保存在当前浏览器。示例费用仅计演示餐费，不是旅行报价。天气、实时导航、分享与线上账号不是本次试用范围。正常 H5 构建 `npm run build:h5` 不启用试用模式。

通常构建输出在 `dist/build/h5`。试用版使用可在普通静态主机上直接刷新的哈希路由。
