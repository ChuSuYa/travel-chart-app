# TravelChart 途划 · 移动端

基于 uni-app 的旅行规划客户端。搜索页面使用服务端的 POI 搜索接口。本仓库只包含客户端；可参阅 [TravelChart 后端](https://github.com/ChuSuYa/travel-chart-server) 配置本地服务。

## 本地开发

```sh
npm ci
npm run dev:h5
```

生产构建：`npm run build:h5`。如需连接本地或已部署的后端，按环境配置 `VITE_API_BASE_URL`；未设置时的默认值为 `http://localhost:8080/api`。

## 许可范围

本仓库由项目维护者有权授权的原创软件和相关文档采用 [MIT License](LICENSE)。第三方依赖继续适用各自的许可。

`public/images/`、`static/` 中的照片、图标和其他媒体，以及任何其他第三方素材，不包含在本仓库的 MIT 授权中，除非该素材另有明确许可。分发这些素材前，请查验其来源及授权。其他 TravelChart 仓库不适用本文件。
