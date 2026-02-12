# 前端错误排查指南

## 错误：`ERR_CONNECTION_REFUSED` 和 `Failed to fetch dynamically imported module`

### 问题说明

这个错误**不是后端 API 问题**，而是 **Vite 开发服务器的 HMR（热模块替换）连接问题**。

### 原因分析

1. **Vite 开发服务器未启动**：`localhost:3000` 是前端开发服务器端口，不是后端端口
2. **端口被占用**：3000 端口可能被其他程序占用
3. **浏览器缓存问题**：旧的 HMR 连接信息缓存

### 解决方案

#### 方案 1：重启 Vite 开发服务器（推荐）

```bash
# 1. 停止当前运行的开发服务器（Ctrl+C）
# 2. 重新启动
cd smart-logistics-full-front
npm run dev
```

#### 方案 2：检查端口占用

```bash
# Windows
netstat -ano | findstr :3000

# 如果端口被占用，杀死进程或修改 vite.config.js 中的端口
```

#### 方案 3：清除浏览器缓存

1. 打开浏览器开发者工具（F12）
2. 右键刷新按钮 → 选择"清空缓存并硬性重新加载"
3. 或使用 `Ctrl+Shift+R` 强制刷新

#### 方案 4：修改端口（如果 3000 被占用）

编辑 `vite.config.js`：

```javascript
server: {
  port: 3001, // 改为其他端口，如 3001
  // ...
}
```

### 确认 Mock 是否正常工作

**重要**：我没有替换前端的 Mock，Mock 仍然在使用！

检查方法：
1. 打开浏览器控制台（F12）
2. 查看是否有 `🎭 Mock 请求` 或 `🎭 开发环境：启用 Mock 模式` 的日志
3. 如果有，说明 Mock 正常工作

### Mock vs 真实后端

- **Mock 模式**（当前默认）：
  - 开发环境自动启用
  - 不需要后端服务器
  - 数据来自 `src/api/mock.js`

- **真实后端模式**：
  - 需要配置 `.env.development` 中的 `VITE_API_BASE_URL`
  - 需要后端服务器运行在对应端口（如 `http://localhost:8081/api`）
  - 当前**未启用**，Mock 仍在工作

### 常见问题

**Q: 这个错误会影响功能吗？**
A: 不会。这只是 HMR（热更新）的连接问题，不影响页面功能。如果页面能正常显示和操作，可以忽略这个错误。

**Q: 如何确认是 HMR 问题还是后端问题？**
A: 
- HMR 问题：页面能正常显示，只是控制台有连接错误
- 后端问题：页面数据加载失败，API 请求返回错误

**Q: 如何完全禁用 HMR？**
A: 在 `vite.config.js` 中设置 `hmr: false`（不推荐，会失去热更新功能）

### 联系支持

如果以上方案都无法解决，请提供：
1. 完整的错误日志
2. `vite.config.js` 配置
3. 浏览器控制台的完整输出
