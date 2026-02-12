# 智能物流配送管理系统

## 项目简介
智能物流配送管理系统是一个基于Vue3的现代化物流管理前端项目，专为计算机专业毕业设计打造。系统实现了订单管理、配送调度、物流追踪、数据可视化等核心功能。

## 技术栈
- **前端框架**: Vue 3 + Composition API
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **路由管理**: Vue Router 4
- **状态管理**: Vuex 4
- **HTTP客户端**: Axios
- **数据可视化**: ECharts 5
- **地图服务**: 高德地图 JS API
- **实时通信**: WebSocket
- **样式预处理器**: SCSS

## 功能模块
- ✅ 用户登录与权限管理
- ✅ 订单管理（CRUD、状态流转）
- ✅ 智能配送调度（遗传算法路径优化）
- ✅ 物流地图轨迹展示
- ✅ 数据可视化大屏
- ✅ 系统日志监控
- ✅ WebSocket实时推送

## 快速开始

### 1. 环境准备
```bash
# 安装 Node.js (>= 16.0.0)
# 安装 pnpm 或 npm
npm install -g pnpm
```

### 2. 安装依赖与运行
```bash
cd smart-logistics-full-front
npm install
npm run dev
```
生产构建：`npm run build`。开发环境默认使用 Mock 数据，无需后端即可运行。

---

## 后端接口约定（API 对接说明）

当前前端使用 **Mock 数据**，以下为各模块接口的 **请求参数** 与 **响应数据类型** 约定，便于后端实现后对接。统一说明：

- 所有接口响应建议包一层：`{ code: number, message?: string, data?: T }`，其中 `code === 200` 表示成功。
- 列表类接口统一支持分页：请求 `page`（从 1 开始）、`pageSize`；响应 `data: { list: T[], total: number }` 或带 `page/pageSize`。

### 1. 认证模块 `auth`

| 接口 | 方法 | 请求体/参数 | 响应 data 类型 |
|------|------|-------------|----------------|
| 登录 | POST | `{ username: string, password: string }` | `{ token: string, userInfo: { id, username, name?, avatar? }, roles: string[] }` |
| 获取当前用户信息 | GET | 无（Header: Authorization） | `{ id, username, name?, avatar? }` |
| 退出登录 | POST | 无 | `null` |
| 注册 | POST | `{ username, password?, email?, ... }` | `{ id, username, email?, role? }` |
| 修改密码 | POST | `{ oldPassword, newPassword }` | `null` |
| 刷新 Token | POST | `{ refreshToken: string }` | `{ token, refreshToken }` |

### 2. 订单模块 `order`

| 接口 | 方法 | 请求参数/体 | 响应 data 类型 |
|------|------|-------------|----------------|
| 订单列表 | GET | `page?, pageSize?, status?, keyword?, orderNo?, customerName?, dateRange?` | `{ list: Order[], total }` |
| 订单详情 | GET | 路径 `id` | `OrderDetail` |
| 创建订单 | POST | `{ orderNo?, customerName, customerPhone, address, cargoInfo?, amount, ... }` | `Order` |
| 更新订单 | PUT | 路径 `id` + body 同创建 | `Order` |
| 删除订单 | DELETE | 路径 `id` | `null` |
| 批量删除 | POST | `{ ids: number[] }` | `null` |
| 更新订单状态 | PUT | 路径 `id` + `{ status: string }` | `{ id, status, updateTime }` |
| 订单统计 | GET | 可选时间范围 | `{ total, today, week, month, pending, delivering, delivered, cancelled, revenue?, avgDeliveryTime? }` |
| 订单趋势/图表 | GET | `type?: 'orders'|'cities'` | 图表用：`{ dates?: string[], values?: number[], series? }` |
| 订单类型分布 | GET | 无 | `{ categories: string[], values: number[] }` |

**Order 列表项**：`id, orderNo, customerName?, customerPhone?, address, cargoInfo?, amount, status, createTime, ...`  
**OrderDetail**：在 Order 基础上可含 `tracking: { time, action, location }[]`、`items: { name, quantity, weight, value }[]`。

### 3. 车辆模块 `vehicle`

| 接口 | 方法 | 请求参数/体 | 响应 data 类型 |
|------|------|-------------|----------------|
| 车辆列表 | GET | `page?, pageSize?, status?, type?, licensePlate?` | `{ list: Vehicle[], total }` |
| 车辆详情 | GET | 路径 `id` | `Vehicle` |
| 创建车辆 | POST | `{ licensePlate, vehicleType?, maxLoadKg?, maxVolumeM3?, status? }` | `Vehicle` |
| 更新车辆 | PUT | 路径 `id` + body | `Vehicle` |
| 删除车辆 | DELETE | 路径 `id` | `null` |
| 车辆监控数据 | GET | 可选筛选 | `VehicleMonitor[]`（含位置、状态、lastUpdate） |
| 维保记录列表 | GET | `page?, pageSize?, vehicleId?, vehiclePlate?, type?, status?` | `{ list: MaintenanceRecord[], total }` |
| 创建/更新/删除维保记录 | POST/PUT/DELETE | 路径或 body | 单条记录或 null |

**Vehicle**：`id, licensePlate, vehicleType, maxLoadKg?, maxVolumeM3?, status, lastMaintenanceTime?, ...`  
**MaintenanceRecord**：`id, vehicleId?, vehiclePlate, type, description?, cost?, operator?, status, startTime?, endTime?`。

### 4. 仓库模块 `warehouse`

| 接口 | 方法 | 请求参数/体 | 响应 data 类型 |
|------|------|-------------|----------------|
| 仓库列表 | GET | `name?, city?` | `{ list: Warehouse[], total }` |
| 仓库详情 | GET | 路径 `id` | `Warehouse` |
| 创建/更新/删除仓库 | POST/PUT/DELETE | 路径或 body | 单条或 null |
| 库存列表 | GET | `warehouseId?, goodsName?` | `{ list: Inventory[], total }` |
| 更新库存 | PUT | 路径 `id` + `{ quantity?, price?, location? }` | 单条 |
| 出入库记录列表 | GET | `page?, pageSize?, type?, warehouseId?, status?, recordNo?` | `{ list: InOutRecord[], total }` |
| 创建入库/出库记录 | POST | `{ type: 'in'|'out', warehouseId, goodsName, quantity, operator?, remark? }` | 单条记录 |
| 更新出入库状态 | PUT | 路径 `id` + `{ status }` | 单条或 null |

**Warehouse**：`id, name, code, city, address, manager?, phone?, capacity?, used?, status, ...`  
**Inventory**：`id, warehouseId, warehouseName, goodsName, goodsCode, category, quantity, unit, price, totalValue?, location?`  
**InOutRecord**：`id, recordNo, type: 'in'|'out', warehouseId, warehouseName, goodsName, quantity, operator, status, remark?, createTime`。

### 5. 系统管理模块 `system`

| 接口 | 方法 | 请求参数/体 | 响应 data 类型 |
|------|------|-------------|----------------|
| 用户列表 | GET | `page?, pageSize?, username?, role?` | `{ list: SystemUser[], total }` |
| 用户详情 | GET | 路径 `id` | `SystemUser` |
| 创建/更新/删除用户 | POST/PUT/DELETE | 路径或 body | 单条或 null |
| 重置密码 | POST | 路径 `id` | `{ newPassword? }` |
| 角色列表 | GET | 无 | `{ list: Role[] }` 或数组 |
| 菜单列表 | GET | 无 | `{ list: Menu[] }` 或数组 |
| 操作日志列表 | GET | `page?, pageSize?, operator?, module?, action?, status?` | `{ list: Log[], total }` |
| 系统配置列表 | GET | 无 | `Config[]`（`key, value, description?, type?`） |
| 更新配置 | PUT | `key, value` | `{ key, value, updateTime }` |

**SystemUser**：`id, username, realName?, phone?, email?, role, roleName?, status: 'active'|'inactive', lastLoginTime?, createTime?`  
**Log**：`id, operator, module, action, content?, ip?, status: 'success'|'failed', createTime`。

### 6. 数据大屏/仪表盘 `dashboard`

| 接口 | 方法 | 请求参数 | 响应 data 类型 |
|------|------|----------|----------------|
| 统计数据 | GET | 无 | `{ 订单/车辆/仓库等汇总字段 }`（见 Mock） |
| 订单趋势 | GET | `type?` | 图表数据 `{ dates?, values?, series? }` |
| 城市/分布 | GET | 无 | 分布数组 |
| 预警统计 | GET | 无 | `{ list: Warning[], total? }` |
| 实时数据 | GET | 无 | `{ onlineVehicles?, activeOrders?, todayDelivered?, avgSpeed?, warningCount?, timestamp? }` |
| KPI 数据 | GET | 无 | `{ onTimeRate?, customerSatisfaction?, ... }` |

### 7. 配送调度 `dispatch`

| 接口 | 方法 | 请求参数/体 | 响应 data 类型 |
|------|------|-------------|----------------|
| 车辆列表 | GET | 同车辆模块列表参数 | `{ list: Vehicle[], total }` |
| 司机列表 | GET | `status?` | `{ list: { id, name, phone, status, vehicle }[], total }` |
| 路径优化 | POST | `{ orderIds?, waypoints? }` | `{ originalDistance, optimizedDistance, improvement, path, waypoints, totalStops?, estimatedTime? }` |
| 分配任务 | POST | `{ orderId?, driverId?, vehicleId? }` | `{ taskId, ... }` |
| 待分配订单/已分配任务 | GET | 分页等 | `{ list, total }` |

### 8. 地图 `map`

| 接口 | 方法 | 请求参数 | 响应 data 类型 |
|------|------|----------|----------------|
| 轨迹数据 | GET | `vehicleId, startTime?, endTime?` | `{ vehicleId, vehicleName?, trackPoints: { lng, lat, time, speed?, status? }[], totalDistance?, avgSpeed? }` |
| 车辆分布 | GET | 可选区域 | `Array<{ id?, plate, location: [lng,lat], status?, driver? }>` |
| 热力图数据 | GET | 无 | `Array<{ lng, lat, count }>` |
| 地理编码 | GET | `address` | `{ address, location: [lng, lat], formattedAddress? }` |

### 9. 系统监控（性能/日志）

| 接口 | 方法 | 请求参数 | 响应 data 类型 |
|------|------|----------|----------------|
| 性能指标 | GET | 无 | `{ avgResponseTime?, qps?, errorRate?, cacheHitRate?, responseTimeTrend?, ... }` |
| API 响应时间趋势 | GET | 无 | `{ labels: string[], values: number[] }`（时间点 + 毫秒） |
| 数据库性能趋势 | GET | 无 | `{ labels: string[], queryTime: number[], connections: number[] }` |
| 日志查询 | GET | 同 system 操作日志 | `{ list: Log[], total }` |

以上类型为前端 Mock 使用的结构，后端实现时请尽量保持一致或兼容，以便直接替换 Mock 后联调。