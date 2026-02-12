import request from "../request";

// 🎭 Mock 版本的配送调度 API
export const dispatchApi = {
  // 获取车辆列表 - Mock
  async getVehicles(params = {}) {
    console.log("🎭 Mock getVehicles:", params);
    const result = await request.mock.getVehicles(params);
    return result;
  },

  // 获取司机列表 - Mock
  async getDrivers(params = {}) {
    console.log("🎭 Mock getDrivers:", params);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const drivers = [
      {
        id: 1,
        name: "张师傅",
        phone: "13800138001",
        status: "available",
        vehicle: "沪A12345",
      },
      {
        id: 2,
        name: "李师傅",
        phone: "13800138002",
        status: "busy",
        vehicle: "京B67890",
      },
      {
        id: 3,
        name: "王师傅",
        phone: "13800138003",
        status: "available",
        vehicle: "粤C54321",
      },
      {
        id: 4,
        name: "赵师傅",
        phone: "13800138004",
        status: "resting",
        vehicle: "浙D98765",
      },
      {
        id: 5,
        name: "刘师傅",
        phone: "13800138005",
        status: "available",
        vehicle: "川E12345",
      },
    ];

    // 过滤
    let filteredDrivers = [...drivers];
    if (params.status) {
      filteredDrivers = filteredDrivers.filter(
        (d) => d.status === params.status,
      );
    }

    return {
      code: 200,
      message: "获取成功",
      data: {
        list: filteredDrivers,
        total: filteredDrivers.length,
      },
    };
  },

  // 路径优化 - Mock（模拟遗传算法）
  async optimizeRoute(data) {
    console.log("🎭 Mock optimizeRoute:", data);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // 模拟遗传算法优化结果
    const originalDistance = 156.8; // 公里
    const optimizedDistance = 132.5; // 公里
    const improvement = (
      ((originalDistance - optimizedDistance) / originalDistance) *
      100
    ).toFixed(1);

    // 模拟路径点
    const waypoints = [
      { lng: 116.397428, lat: 39.90923, name: "仓库" },
      { lng: 116.407428, lat: 39.91923, name: "客户A" },
      { lng: 116.417428, lat: 39.92923, name: "客户B" },
      { lng: 116.427428, lat: 39.93923, name: "客户C" },
      { lng: 116.437428, lat: 39.94923, name: "客户D" },
    ];

    return {
      code: 200,
      message: "路径优化成功",
      data: {
        originalDistance,
        optimizedDistance,
        improvement: `${improvement}%`,
        estimatedTime: `${Math.round((optimizedDistance / 40) * 60)}分钟`,
        waypoints,
        path: waypoints.map((wp) => [wp.lng, wp.lat]),
        totalStops: waypoints.length - 1,
      },
    };
  },

  // 分配任务 - Mock
  async assignTask(data) {
    console.log("🎭 Mock assignTask:", data);
    await new Promise((resolve) => setTimeout(resolve, 600));

    return {
      code: 200,
      message: "任务分配成功",
      data: {
        taskId: Date.now(),
        ...data,
        assignedTime: new Date().toISOString(),
        status: "assigned",
      },
    };
  },

  // 获取调度历史 - Mock
  async getDispatchHistory(params = {}) {
    console.log("🎭 Mock getDispatchHistory:", params);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const history = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      dispatchNo: `DISP${Date.now() - i * 86400000}`,
      vehicle: `车牌${String.fromCharCode(65 + (i % 5))}${1000 + i}`,
      driver: `司机${i + 1}`,
      orders: Math.floor(Math.random() * 10) + 1,
      distance: (Math.random() * 200 + 50).toFixed(1),
      startTime: new Date(Date.now() - i * 86400000).toISOString(),
      endTime: new Date(Date.now() - i * 86400000 + 8 * 3600000).toISOString(),
      status: i % 5 === 0 ? "ongoing" : "completed",
      efficiency: (Math.random() * 20 + 80).toFixed(1),
    }));

    return {
      code: 200,
      message: "获取成功",
      data: {
        list: history.slice(0, params.pageSize || 10),
        total: history.length,
      },
    };
  },

  // 实时获取车辆位置 - Mock
  async getVehiclePositions(vehicleIds) {
    console.log("🎭 Mock getVehiclePositions:", vehicleIds);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const positions = vehicleIds.map((id, index) => ({
      vehicleId: id,
      licensePlate: `车牌${String.fromCharCode(65 + index)}${1000 + index}`,
      location: [
        116.397428 + Math.random() * 0.1,
        39.90923 + Math.random() * 0.1,
      ],
      speed: Math.floor(Math.random() * 80) + 20,
      status: Math.random() > 0.8 ? "warning" : "normal",
      timestamp: new Date().toISOString(),
    }));

    return {
      code: 200,
      message: "获取成功",
      data: positions,
    };
  },

  // 批量调度 - Mock
  async batchDispatch(data) {
    console.log("🎭 Mock batchDispatch:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      code: 200,
      message: `批量调度成功，共分配 ${data.orders.length} 个订单`,
      data: {
        batchId: Date.now(),
        totalOrders: data.orders.length,
        assignedVehicles: data.vehicles.length,
        estimatedCompletion: new Date(Date.now() + 8 * 3600000).toISOString(),
      },
    };
  },

  // 🚨 添加缺失的函数（兼容其他文件）- Mock
  async createDispatch(data) {
    console.log("🎭 Mock createDispatch:", data);
    await new Promise((resolve) => setTimeout(resolve, 600));

    return {
      code: 200,
      message: "调度创建成功",
      data: {
        id: Date.now(),
        ...data,
        dispatchNo: `DISP${Date.now()}`,
        status: "pending",
        createTime: new Date().toISOString(),
      },
    };
  },

  async assignVehicle(dispatchId, vehicleId) {
    console.log("🎭 Mock assignVehicle:", { dispatchId, vehicleId });
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "车辆分配成功",
      data: {
        dispatchId,
        vehicleId,
        assignedTime: new Date().toISOString(),
      },
    };
  },

  async getDispatchList(params = {}) {
    console.log("🎭 Mock getDispatchList:", params);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const dispatches = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      dispatchNo: `DISP${1000 + i}`,
      orderCount: Math.floor(Math.random() * 10) + 1,
      vehicleCount: Math.floor(Math.random() * 5) + 1,
      totalDistance: (Math.random() * 200 + 50).toFixed(1),
      status: ["pending", "assigned", "in_progress", "completed", "cancelled"][
        i % 5
      ],
      startTime: new Date(Date.now() - i * 3600000).toISOString(),
      endTime:
        i % 3 === 0
          ? new Date(Date.now() - i * 3600000 + 6 * 3600000).toISOString()
          : null,
      planner: `调度员${(i % 3) + 1}`,
    }));

    return {
      code: 200,
      message: "获取成功",
      data: {
        list: dispatches,
        total: dispatches.length,
        page: params.page || 1,
        pageSize: params.pageSize || 10,
      },
    };
  },

  async getDispatchDetail(id) {
    console.log("🎭 Mock getDispatchDetail:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "获取成功",
      data: {
        id,
        dispatchNo: `DISP${id}`,
        status: "in_progress",
        vehicle: "沪A12345",
        driver: "张师傅",
        orders: [
          {
            id: 1,
            orderNo: "ORD001",
            address: "上海市浦东新区",
            status: "assigned",
          },
          {
            id: 2,
            orderNo: "ORD002",
            address: "上海市徐汇区",
            status: "picking",
          },
        ],
        path: [
          [116.397428, 39.90923],
          [116.407428, 39.91923],
          [116.417428, 39.92923],
        ],
        startTime: new Date(Date.now() - 2 * 3600000).toISOString(),
        estimatedEndTime: new Date(Date.now() + 4 * 3600000).toISOString(),
        distance: 45.6,
        efficiency: 92.5,
      },
    };
  },

  async updateDispatch(id, data) {
    console.log("🎭 Mock updateDispatch:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      code: 200,
      message: "更新成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  async deleteDispatch(id) {
    console.log("🎭 Mock deleteDispatch:", id);
    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      code: 200,
      message: "删除成功",
      data: null,
    };
  },

  async getDispatchStats(params = {}) {
    console.log("🎭 Mock getDispatchStats:", params);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "获取成功",
      data: {
        total: 156,
        today: 15,
        active: 8,
        completed: 125,
        avgEfficiency: 88.5,
        avgDistance: 68.3,
        avgTime: 4.2,
      },
    };
  },
};

// 🚨 命名导出
export const getVehicles = dispatchApi.getVehicles;
export const getDrivers = dispatchApi.getDrivers;
export const optimizeRoute = dispatchApi.optimizeRoute;
export const assignTask = dispatchApi.assignTask;
export const getDispatchHistory = dispatchApi.getDispatchHistory;
export const getVehiclePositions = dispatchApi.getVehiclePositions;
export const batchDispatch = dispatchApi.batchDispatch;

// 添加缺失的命名导出
export const createDispatch = dispatchApi.createDispatch;
export const assignVehicle = dispatchApi.assignVehicle;
export const getDispatchList = dispatchApi.getDispatchList;
export const getDispatchDetail = dispatchApi.getDispatchDetail;
export const updateDispatch = dispatchApi.updateDispatch;
export const deleteDispatch = dispatchApi.deleteDispatch;
export const getDispatchStats = dispatchApi.getDispatchStats;

// 也导出原对象
export default dispatchApi;
