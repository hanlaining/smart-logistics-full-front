// src/api/mockAdapter.js
import { mockApi } from "./mock.js";

/**
 * 🎭 Mock 适配器
 * 用于拦截 HTTP 请求并返回模拟数据
 */
export const mockAdapter = {
  // 存储请求拦截器
  interceptors: {},

  // 安装适配器
  install(axiosInstance) {
    console.log("🎭 安装 Mock 适配器");

    // 存储原始的 request 方法
    const originalRequest = axiosInstance.request.bind(axiosInstance);

    // 重写 request 方法
    axiosInstance.request = async function (config) {
      // 检查是否启用 Mock
      const useMock =
        config.useMock !== false &&
        localStorage.getItem("mock_enabled") === "true";

      if (useMock) {
        try {
          // 调用 Mock API
          const mockResponse = await this.mockRequest(config);

          // 标记为 Mock 响应
          mockResponse.config = {
            ...config,
            isMockResponse: true,
          };

          return mockResponse;
        } catch (error) {
          console.error("🎭 Mock 请求失败:", error);
          // Mock 失败时，尝试真实请求
          return originalRequest(config);
        }
      }

      // 不使用 Mock，直接发起真实请求
      return originalRequest(config);
    };

    // 绑定 mockRequest 方法到 axios 实例
    axiosInstance.mockRequest = this.mockRequest.bind(this);

    // 保存引用
    this.axiosInstance = axiosInstance;
  },

  // Mock 请求处理方法
  async mockRequest(config) {
    const { url, method, params, data } = config;

    console.log(`🎭 处理 Mock 请求: ${method.toUpperCase()} ${url}`);

    // 根据 URL 和方法映射到不同的 Mock API
    if (url.includes("/auth/login") && method === "post") {
      const result = await mockApi.login(data.username, data.password);
      return { data: result };
    }

    if (url.includes("/auth/user-info") && method === "get") {
      const result = await mockApi.getUserInfo();
      return { data: result };
    }

    if (url.includes("/orders") && method === "get") {
      const result = await mockApi.getOrders(params);
      return { data: result };
    }

    if (
      url.includes("/orders/") &&
      !url.includes("/orders/export") &&
      method === "get"
    ) {
      const id = url.split("/").pop();
      const result = await mockApi.getOrderDetail(parseInt(id));
      return { data: result };
    }

    if (url.includes("/dashboard/stats") && method === "get") {
      const result = await mockApi.getDashboardStats();
      return { data: result };
    }

    if (url.includes("/chart/")) {
      const type = url.split("/").pop();
      const result = await mockApi.getChartData(type);
      return { data: result };
    }

    if (url.includes("/vehicles") && method === "get") {
      const result = await mockApi.getVehicles(params);
      return { data: result };
    }

    if (url.includes("/warnings") && method === "get") {
      const result = await mockApi.getWarnings();
      return { data: result };
    }

    if (url.includes("/dispatches") && method === "get") {
      // 返回模拟的调度列表
      await new Promise((resolve) => setTimeout(resolve, 500));

      const dispatches = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        dispatchNo: `DISP${1000 + i}`,
        status: ["pending", "assigned", "in_progress", "completed"][i % 4],
        vehicleCount: Math.floor(Math.random() * 5) + 1,
        orderCount: Math.floor(Math.random() * 10) + 1,
        createTime: new Date(Date.now() - i * 3600000).toISOString(),
      }));

      return {
        data: {
          code: 200,
          message: "获取成功",
          data: {
            list: dispatches,
            total: 156,
            page: params?.page || 1,
            pageSize: params?.pageSize || 10,
          },
        },
      };
    }

    // 默认返回成功响应
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      data: {
        code: 200,
        message: "Mock 请求成功",
        data: {
          mock: true,
          url,
          method,
          params,
          data,
          timestamp: new Date().toISOString(),
        },
      },
    };
  },

  // 启用 Mock
  enable() {
    localStorage.setItem("mock_enabled", "true");
    console.log("🎭 Mock 已启用");
  },

  // 禁用 Mock
  disable() {
    localStorage.removeItem("mock_enabled");
    console.log("🔗 Mock 已禁用，使用真实 API");
  },

  // 检查 Mock 状态
  isEnabled() {
    return localStorage.getItem("mock_enabled") === "true";
  },
};

export default mockAdapter;
