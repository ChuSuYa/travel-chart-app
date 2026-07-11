# 移动端下一阶段任务清单

审查日期：2026-07-11。范围为 `travel-chart-app` 与当前 `travel-chart-server` 控制器契约；本文件不代表接口已经在网关/Nacos 的外部配置中被补齐。

## P0：先建立可构建、可联调基线

1. 修复 H5 构建的 uview-plus Sass 变量注入：`u-icon` 引用 `$u-primary`，但项目全局 Sass 未在组件编译前提供该变量。按 uview-plus 当前版本的安装方式在 Vite/uni 配置中注入其主题变量后，执行 `npm.cmd run build:h5`。
2. 将接口前缀定为唯一规则：建议所有公网接口均为 `/api/**`，并将 plan/social 服务及网关 Nacos 路由落实为该规则。当前客户端基址固定为 `http://localhost:8080/api`，但计划与社交控制器分别映射到 `/plan`、`/social`；若网关没有重写，这两组请求会得到 404。
3. 为 H5 开发环境配置 `/api` 代理或用 `.env.development` 指向可访问网关；小程序/App 环境使用各自的已备案 HTTPS 基址。不要将 `localhost` 当作真机默认地址。

验收：`npm.cmd run build:h5` 成功；通过网关分别请求首页、用户、计划、社交、搜索和天气的一个只读接口均不返回 404/CORS 错误。

## P0：冻结并补齐移动端—服务端契约

以下问题已经由客户端调用和现有 Controller 对比确认；应由后端与未来 manage 共用同一份 OpenAPI/DTO 定义，而不是在各前端各自猜测字段。

| 域 | 客户端调用 | 当前服务端 | 要求 |
| --- | --- | --- | --- |
| 行程保存 | `PUT /plan/{id}`，JSON 行程体 | `POST /plan/{id}/save`，无请求体 | 选择一种资源式接口并统一；推荐 `PUT /api/plan/{id}`，明确可编辑字段与返回行程。 |
| 行程生成 | `POST /plan/generate/free-text` | 无此路由 | 新增自由文本生成端点，或删去客户端 API 并将入口改为已有 `generate` DTO。 |
| 行程筛选 | 客户端传 `status,page,size` | 服务端只接受 `page,size` | 增加/明确 status 枚举与分页响应（`records,total,page,size`），统一状态大小写。 |
| 天气 | `summary/{id}`、`forecast/{id}`、`packing/{id}`、`alert/{id}`、订阅接口 | 仅有 query 参数形式的 `forecast`、`luggage-checklist`、`daily-motivation` | 删除旧客户端方法或补齐服务端；统一按 `planId` 获取城市和日期范围的归属规则。 |
| 社交卡片/回调 | JSON body：`{planId}` / `{planId,channel}` | `@RequestParam` | 服务端改为 `@RequestBody` DTO，或客户端改为 query/form；二者必须同一 Content-Type。 |
| 社交列表 | `/social/shares`、`/social/recommendations` | 无对应路由 | 定义“我的分享”和“推荐行程”的分页、可见性、审核状态与 DTO；这是 manage 审核功能必须消费的契约。 |
| 个人资料 | `PUT /user/profile`、`POST /user/logout`（空 body）、`POST /user/avatar` | 无 profile 更新/avatar；logout 需要 `LogoutDTO` | 补齐资料更新、头像上传（multipart）与登出请求体/服务端可选体，并定义文件存储返回 URL。 |

额外必须修复：`src/store/weather.js` 导入不存在的 `weatherApi`（实际导出为 `weatherAPI`），且调用 `getClimateSummary`、`getAlerts` 等不存在方法。该 store 一旦被使用会运行时失败。

验收：将上述接口写入 OpenAPI 3.0（包含鉴权、示例、错误码与分页结构）；移动端基于该文档的契约测试全部通过，manage 只复用而不另建同义接口。

## P1：移动端功能收口

1. 统一 Pinia 状态、页面字段和后端 DTO（计划 ID、状态、日期、预算、目的地、封面）。先完成首页、创建行程、行程库、详情、天气、分享、发现、我的的真实数据流，再补视觉细节。
2. 补齐页面注册与跳转：发现页跳转到 `/pages/search/search`，但 `pages.json` 中不存在该页；实现搜索页或移除入口。
3. 补充加载、空态、网络错误、401 续期失败和上传失败的统一交互；对 GET 查询参数采用平台兼容的序列化方式。
4. 为登录、创建行程、编辑出行人、删除/克隆/分享、天气查询建立 H5 冒烟测试；至少覆盖 token 刷新并发队列。
5. 清理重复备份页面 `src/pages/mine/traveler-list_20260630_190646_317.vue`，但仅在确认无引用后处理。

验收：H5 与微信小程序各跑一遍核心用户旅程；接口错误可见且可重试，不依赖静态假数据。

## 为 manage/后台预留的移动端协作边界

manage 不应直接读写移动端私有状态。后台模块应通过 `/api/manage/**` 使用独立的管理员身份、RBAC 权限、审计日志和分页/筛选契约，至少覆盖：用户、POI/首页内容、行程模板/公开分享、同伴请求审核、运营指标、天气/搜索同步任务。移动端仅消费“已发布/已审核”的内容，并在社交内容 DTO 中接收 `status`、`publishedAt`、`rejectionReason`（必要时）等服务端字段。

## 建议执行顺序

1. P0 构建修复和统一 API 前缀。
2. 服务端先发布 OpenAPI 与上述 P0 DTO/路由；manage 与 app 共同评审。
3. 移动端按契约修正 `api.js`、stores 和页面数据流。
4. 搭建 manage 前端与 `manage` 服务模块，并复用公共认证、Result、审计和内容状态模型。
5. 端到端联调与部署前安全检查（管理员权限、上传校验、限流、日志脱敏）。

## 当前验证命令

```powershell
cd "E:\Program Files\AI work\Marvis\travel-chart\travel-chart-app"
npm.cmd run build:h5
npm.cmd run build:mp-weixin
```

当前 `build:h5` 已复现失败：`uview-plus/components/u-icon/u-icon.vue` 编译时报 `Undefined variable: $u-primary`。
