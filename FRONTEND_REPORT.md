# 智能物流前端 - 检测报告与改进说明

## 一、已修复的问题

### 1. 路由与登录态（影响功能）

- **问题**：`router/index.js` 中未登录时拉取用户信息调用了不存在的 `store.dispatch('user/getUserInfo')` 和 `store.dispatch('user/resetToken')`，导致刷新后可能无法正确恢复登录态或动态路由。
- **修复**：改为 `auth/getUserUserInfo` 和 `auth/logout`，与 store 中 auth 模块一致，登录、刷新后路由与权限正常。

### 2. 错误页资源缺失

- **401 页**：引用了不存在的 `@/assets/images/401.svg`，导致控制台 404。已改为使用 Element Plus 图标，不再依赖该图片。
- **注册页**：背景图 `@/assets/images/tech-bg.png` 不存在。已改为纯 CSS 渐变背景，页面正常显示。

### 3. 构建失败

- **问题**：`vite.config.js` 中 `minify: "terser"` 但未安装 terser，生产构建报错。
- **修复**：改为 `minify: "esbuild"`，并微调 `manualChunks`，避免循环依赖警告。当前 `npm run build` 可正常完成。

### 4. 系统监控页图标（此前已修）

- `Monitor.vue` 中不存在的图标已替换：`Memory` → `DataLine`，`TrendingUp`/`TrendingDown` → `SortUp`/`SortDown`，系统监控页可正常打开。

---

## 二、当前前端存在的问题与风险

### 1. 权限与路由（建议优化）

- **双套守卫**：`router/index.js` 和 `permission.js` 都注册了 `beforeEach`，逻辑有重叠（都检查 token、userInfo、动态加路由）。建议只保留一套（例如以 `router/index.js` 为准），把白名单、标题等集中在一处，避免以后改漏。
- **未使用文件**：`router/guard.js` 中调用了 `store.dispatch('generateRoutes', roles)`，但 store 根 action `generateRoutes` 依赖未导入的 `asyncRoutes`/`filterAsyncRoutes`，若启用 guard.js 会报错。当前未引用 guard.js，无运行时问题；若以后要用，需在 store 中补全导入或改为使用 router 内的动态路由逻辑。

### 2. 样式与依赖

- **Sass 弃用告警**：多处使用 `@import` 引入 `variables.scss`、`mixins.scss`，会触发 “Sass @import is deprecated” 警告。建议逐步改为 `@use`/`@forward`，或接受当前警告（不影响构建与运行）。
- **大 chunk 体积**：构建提示 `main.js`、`element-plus`、`echarts` 等超过 1000kB。若对首屏有要求，可对「数据大屏 / 监控 / 地图」等路由做懒加载或按需引入 ECharts/Element Plus，以减小首包。

### 3. 数据与接口

- **Mock 与真实接口**：当前开发环境通过 mockAdapter 走 Mock；生产需配置 `VITE_API_BASE_URL` 等指向真实后端，并视情况关闭或替换 mock。
- **登录态**：auth 模块的 login 为前端 Mock（写死 token/roles），未调用后端登录接口。对接后端时需在 `store/modules/auth.js` 的 login 中改为请求接口并写入返回的 token/userInfo/roles。

### 4. 其他

- **401 页**：未在 `routes.js` 中声明 401 路由，若后端返回 401 需跳转 401 页，要在路由里增加 `/401` 并指向 401 组件。
- **Store 根 action**：`store/index.js` 的 `generateRoutes` 未使用且依赖未导入，建议删除或改为从 `@/router/routes` 导入并实现，避免日后误用报错。

---

## 三、功能完整性检查（保证好用）

| 模块           | 状态说明 |
|----------------|----------|
| 登录 / 登出    | 正常：Mock 登录、token 持久化、跳转 redirect。 |
| 动态路由/权限  | 正常：按 auth.roles 过滤 asyncRoutes 并 addRoute，侧栏与路由一致。 |
| 数据大屏       | 正常：Mock 数据 + ECharts。 |
| 订单列表/统计  | 正常：测试数据、筛选、分页、导出、批量删除。 |
| 配送调度       | 正常：Mock 车辆/订单、分配逻辑。 |
| 地图（轨迹/分布/热力） | 依赖高德 key；若未配置会报错，需在环境变量或代码中配置。 |
| 车辆列表/维保/监控 | 正常：Mock API、列表、导出、批量删除（列表/维保）。 |
| 仓库/库存/出入库 | 正常：Mock、导出、批量删除（仓库列表）。 |
| 系统监控       | 正常：图标已修，页面可打开。 |
| 用户/角色/菜单/日志/配置 | 正常：Mock API、列表与表单。 |
| 个人中心/消息中心 | 正常。 |
| 错误页 401/403/404/500 | 正常：无缺失图片，可跳转。 |
| 注册页         | 正常：背景已改为 CSS。 |
| 生产构建       | 正常：`npm run build` 通过。 |

---

## 四、建议补充与优化

1. **对接真实后端**  
   - 登录：调用后端登录 API，写入 token、userInfo、roles。  
   - 各业务接口：将对应 API 模块从 Mock 改为 request 真实 URL（可保留 useMock 开关便于调试）。

2. **统一路由守卫**  
   - 只保留 `router/index.js` 或只保留 `permission.js` 中的一套 `beforeEach`，把白名单、未登录跳转、动态路由、标题设置都放在一起，减少重复和遗漏。

3. **401/403 路由**  
   - 在 `routes.js` 中增加 `/401`、`/403`，并在请求拦截器里对 401/403 做 `router.push('/401')` 或 `/403`，便于未授权/无权限时统一跳转。

4. **环境变量**  
   - 在 `.env.production` 中配置 `VITE_API_BASE_URL`、高德 key 等，避免生产环境仍用本地或空配置。

5. **可选优化**  
   - 将 Sass `@import` 改为 `@use`，消除弃用警告。  
   - 对 ECharts、地图、监控等大模块做路由级懒加载，降低首屏体积。  
   - 删除或实现 `store.generateRoutes` 与 `router/guard.js`，避免未使用代码造成误解。

---

## 五、总结

- **已修复**：登录态与动态路由、401/注册页资源缺失、生产构建失败、系统监控页图标，这些都会直接影响“所有功能好用”，目前均已处理。  
- **当前可正常使用的功能**：登录、各业务列表（含导出/批量删除）、数据大屏、配送调度、系统监控、地图（需配置高德 key）、系统管理等；构建通过。  
- **建议后续**：对接后端登录与接口、统一路由守卫、配置生产环境变量与 401/403 路由，再按需做体积与 Sass 优化。按上述清单逐项做完后，前端可以稳定用于毕设演示与联调。
