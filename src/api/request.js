// src/api/request.js
import axios from "axios";
import { ElMessage } from "element-plus";
import store from "@/store"; // ✅ 直接导入store，不要用useStore()
import router from "@/router";

// 🎭 导入 Mock 相关
import { mockApi } from "./mock.js";
import { mockAdapter } from "./mockAdapter.js";

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  timeout: import.meta.env.VITE_API_TIMEOUT || 30000,
  headers: {
    "Content-Type": "application/json;charset=utf-8",
  },
});

// 🎭 开发环境启用 Mock
if (import.meta.env.MODE === "development") {
  console.log("🎭 开发环境：启用 Mock 模式");

  // 安装 Mock 适配器
  mockAdapter.install(service);

  // 设置默认的 Mock 数据
  localStorage.setItem("mock_enabled", "true");
}

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 🎭 检查是否使用 Mock
    const useMock =
      config.useMock !== false && import.meta.env.MODE === "development";

    if (useMock) {
      console.log(`🎭 Mock 请求: ${config.method.toUpperCase()} ${config.url}`);
    } else {
      console.log(`🔗 真实请求: ${config.method.toUpperCase()} ${config.url}`);
    }

    // ✅ 修复：直接从store.state获取token
    const token = store.state.auth?.token || localStorage.getItem("token");

    // 如果有token，添加到请求头
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    // 如果是表单数据，修改Content-Type
    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    }

    return config;
  },
  (error) => {
    console.error("请求错误:", error);
    return Promise.reject(error);
  },
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 🎭 检查是否为 Mock 响应
    if (response.config.isMockResponse) {
      console.log(`🎭 Mock 响应: ${response.config.url}`, response.data);
    } else {
      console.log(`📥 真实响应: ${response.config.url}`, response.data);
    }

    const res = response.data;

    // 根据您的后端接口结构调整
    if (res.code === 200 || res.success) {
      return res.data || res; // 🎭 Mock 数据通常放在 data 字段
    } else {
      // 业务错误处理
      const errorMessage = res.message || "请求失败";

      // 特定错误码处理
      if (res.code === 401) {
        // token过期，跳转到登录页
        ElMessage.error("登录已过期，请重新登录");
        store.dispatch("auth/logout"); // ✅ 直接使用store
        router.push("/login");
      } else if (res.code === 403) {
        ElMessage.error("没有权限访问该资源");
      } else {
        ElMessage.error(errorMessage);
      }

      return Promise.reject(new Error(errorMessage));
    }
  },
  (error) => {
    console.error("响应错误:", error);

    if (error.response) {
      // 服务器返回错误状态码
      const status = error.response.status;
      const message = error.response.data?.message || "请求失败";

      switch (status) {
        case 400:
          ElMessage.error(`请求错误: ${message}`);
          break;
        case 401:
          ElMessage.error("登录已过期，请重新登录");
          store.dispatch("auth/logout"); // ✅ 直接使用store
          router.push("/login");
          break;
        case 403:
          ElMessage.error("没有权限访问该资源");
          router.push("/403");
          break;
        case 404:
          ElMessage.error("请求的资源不存在");
          break;
        case 500:
          ElMessage.error("服务器内部错误");
          break;
        case 502:
          ElMessage.error("网关错误");
          break;
        case 503:
          ElMessage.error("服务不可用");
          break;
        case 504:
          ElMessage.error("网关超时");
          break;
        default:
          ElMessage.error(`请求失败: ${status}`);
      }
    } else if (error.request) {
      // 请求发出但没有收到响应
      if (error.code === "ECONNABORTED") {
        ElMessage.error("请求超时，请检查网络连接");
      } else {
        ElMessage.error("网络连接失败，请检查网络设置");
      }
    } else {
      // 请求配置错误
      ElMessage.error("请求配置错误");
    }

    return Promise.reject(error);
  },
);

// 请求方法封装（添加 Mock 参数支持）
export default {
  // GET请求
  get(url, params = {}, config = {}) {
    return service.get(url, { params, ...config });
  },

  // POST请求
  post(url, data = {}, config = {}) {
    return service.post(url, data, config);
  },

  // PUT请求
  put(url, data = {}, config = {}) {
    return service.put(url, data, config);
  },

  // DELETE请求
  delete(url, config = {}) {
    return service.delete(url, config);
  },

  // 上传文件
  upload(url, file, config = {}) {
    const formData = new FormData();
    formData.append("file", file);

    return service.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      ...config,
    });
  },

  // 下载文件
  download(url, params = {}, filename = "download") {
    return service
      .get(url, {
        params,
        responseType: "blob",
      })
      .then((response) => {
        const blob = new Blob([response.data]);
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      });
  },

  // 🎭 Mock 专用方法（绕过拦截器，直接调用 Mock API）
  mock: {
    // 模拟登录
    login(username, password) {
      console.log("🎭 调用 Mock login");
      return mockApi.login(username, password);
    },

    // 获取用户信息
    getUserInfo() {
      console.log("🎭 调用 Mock getUserInfo");
      return mockApi.getUserInfo();
    },

    // 获取订单列表
    getOrders(params = {}) {
      console.log("🎭 调用 Mock getOrders", params);
      return mockApi.getOrders(params);
    },

    // 获取订单详情
    getOrderDetail(id) {
      console.log("🎭 调用 Mock getOrderDetail", id);
      return mockApi.getOrderDetail(id);
    },

    // 获取车辆列表
    getVehicles(params = {}) {
      console.log("🎭 调用 Mock getVehicles", params);
      return mockApi.getVehicles(params);
    },

    // 获取统计数据
    getDashboardStats() {
      console.log("🎭 调用 Mock getDashboardStats");
      return mockApi.getDashboardStats();
    },

    // 获取图表数据
    getChartData(type) {
      console.log("🎭 调用 Mock getChartData", type);
      return mockApi.getChartData(type);
    },

    // 获取预警数据
    getWarnings() {
      console.log("🎭 调用 Mock getWarnings");
      return mockApi.getWarnings();
    },

    // 获取实时数据流
    getRealtimeData() {
      console.log("🎭 调用 Mock getRealtimeData");
      return mockApi.getRealtimeData();
    },

    // 获取仓库列表
    getWarehouses(params = {}) {
      console.log("🎭 调用 Mock getWarehouses", params);
      return mockApi.getWarehouses(params);
    },

    // 获取库存列表
    getInventory(params = {}) {
      console.log("🎭 调用 Mock getInventory", params);
      return mockApi.getInventory(params);
    },

    // 获取出入库记录
    getInOutRecords(params = {}) {
      console.log("🎭 调用 Mock getInOutRecords", params);
      return mockApi.getInOutRecords(params);
    },

    // 获取系统用户列表
    getSystemUsers(params = {}) {
      console.log("🎭 调用 Mock getSystemUsers", params);
      return mockApi.getSystemUsers(params);
    },

    updateSystemUser(id, data) {
      return mockApi.updateSystemUser(id, data);
    },
    createSystemUser(data) {
      return mockApi.createSystemUser(data);
    },
    deleteSystemUser(id) {
      return mockApi.deleteSystemUser(id);
    },

    // 获取角色列表
    getRoles() {
      console.log("🎭 调用 Mock getRoles");
      return mockApi.getRoles();
    },

    // 获取菜单列表
    getMenus() {
      console.log("🎭 调用 Mock getMenus");
      return mockApi.getMenus();
    },

    // 获取操作日志
    getLogs(params = {}) {
      console.log("🎭 调用 Mock getLogs", params);
      return mockApi.getLogs(params);
    },

    // 获取系统配置
    getConfigs() {
      console.log("🎭 调用 Mock getConfigs");
      return mockApi.getConfigs();
    },

    // 获取维保记录
    getMaintenanceRecords(params = {}) {
      console.log("🎭 调用 Mock getMaintenanceRecords", params);
      return mockApi.getMaintenanceRecords(params);
    },

    // 获取车辆监控数据
    getVehicleMonitor(params = {}) {
      console.log("🎭 调用 Mock getVehicleMonitor", params);
      return mockApi.getVehicleMonitor(params);
    },

    // 获取车辆分布数据（用于地图）
    getVehicleDistribution() {
      console.log("🎭 调用 Mock getVehicleDistribution");
      return mockApi.getVehicleDistribution();
    },

    // 获取热力图数据
    getHeatmapData() {
      console.log("🎭 调用 Mock getHeatmapData");
      return mockApi.getHeatmapData();
    },
  },

  // 🎭 切换 Mock 模式
  toggleMock(enabled) {
    if (enabled) {
      localStorage.setItem("mock_enabled", "true");
      console.log("🎭 Mock 模式已启用");
    } else {
      localStorage.removeItem("mock_enabled");
      console.log("🔗 真实 API 模式已启用");
    }
  },

  // 🎭 检查 Mock 状态
  isMockEnabled() {
    return (
      localStorage.getItem("mock_enabled") === "true" &&
      import.meta.env.MODE === "development"
    );
  },

  // 获取当前的service实例（用于调试）
  getService() {
    return service;
  },
};
