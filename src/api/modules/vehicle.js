import request from "../request";

// 对接规范：baseURL 含 /api；后端返回 Result<T>（code/message/data），成功 code=200，取 data。Controller 路径参考 smart-logistics-back。
// 🎭 Mock 版本的车辆管理 API
export const vehicleApi = {
  // 获取车辆列表 - Mock
  async getVehicleList(params = {}) {
    console.log("🎭 Mock getVehicleList:", params);
    const result = await request.mock.getVehicles(params);
    return result;
  },

  // 获取车辆详情 - Mock
  async getVehicleDetail(id) {
    console.log("🎭 Mock getVehicleDetail:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const vehicles = await request.mock.getVehicles();
    const vehicle = vehicles.data.list.find(v => v.id === id) || vehicles.data.list[0];
    return {
      code: 200,
      message: "获取成功",
      data: vehicle,
    };
  },

  // 创建车辆 - Mock
  async createVehicle(data) {
    console.log("🎭 Mock createVehicle:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建车辆成功",
      data: {
        id: Date.now(),
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新车辆 - Mock
  async updateVehicle(id, data) {
    console.log("🎭 Mock updateVehicle:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新车辆成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除车辆 - Mock
  async deleteVehicle(id) {
    console.log("🎭 Mock deleteVehicle:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      code: 200,
      message: "删除车辆成功",
      data: null,
    };
  },

  // 更新车辆状态 - Mock
  async updateVehicleStatus(id, status) {
    console.log("🎭 Mock updateVehicleStatus:", { id, status });
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      code: 200,
      message: "状态更新成功",
      data: {
        id,
        status,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 获取车辆监控数据 - Mock
  async getVehicleMonitor(params = {}) {
    console.log("🎭 Mock getVehicleMonitor:", params);
    const result = await request.mock.getVehicleMonitor(params);
    return result;
  },

  // 获取维保记录 - Mock
  async getMaintenanceRecords(params = {}) {
    console.log("🎭 Mock getMaintenanceRecords:", params);
    const result = await request.mock.getMaintenanceRecords(params);
    return result;
  },

  // 创建维保记录 - Mock
  async createMaintenanceRecord(data) {
    console.log("🎭 Mock createMaintenanceRecord:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建维保记录成功",
      data: {
        id: Date.now(),
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新维保记录 - Mock
  async updateMaintenanceRecord(id, data) {
    console.log("🎭 Mock updateMaintenanceRecord:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新维保记录成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除维保记录 - Mock
  async deleteMaintenanceRecord(id) {
    console.log("🎭 Mock deleteMaintenanceRecord:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { code: 200, message: "删除维保记录成功" };
  },

  // 获取车辆分布数据（用于地图） - Mock
  async getVehicleDistribution() {
    console.log("🎭 Mock getVehicleDistribution");
    const result = await request.mock.getVehicleDistribution();
    return result;
  },
};

// 🚨 命名导出
export const getVehicleList = vehicleApi.getVehicleList;
export const getVehicleDetail = vehicleApi.getVehicleDetail;
export const createVehicle = vehicleApi.createVehicle;
export const updateVehicle = vehicleApi.updateVehicle;
export const deleteVehicle = vehicleApi.deleteVehicle;
export const updateVehicleStatus = vehicleApi.updateVehicleStatus;
export const getVehicleMonitor = vehicleApi.getVehicleMonitor;
export const getMaintenanceRecords = vehicleApi.getMaintenanceRecords;
export const createMaintenanceRecord = vehicleApi.createMaintenanceRecord;
export const updateMaintenanceRecord = vehicleApi.updateMaintenanceRecord;
export const deleteMaintenanceRecord = vehicleApi.deleteMaintenanceRecord;
export const getVehicleDistribution = vehicleApi.getVehicleDistribution;

// 也导出原对象
export default vehicleApi;

// 对接时：改为 request 调用后端路径，响应取 res.data（Result 格式见后端 Result.java）。
// TODO: 对接真实后端时，替换为以下代码：
// export const vehicleApi = {
//   async getVehicleList(params) {
//     return request.get('/api/vehicle/list', { params })
//   },
//   async getVehicleDetail(id) {
//     return request.get(`/api/vehicle/${id}`)
//   },
//   async createVehicle(data) {
//     return request.post('/api/vehicle', data)
//   },
//   async updateVehicle(id, data) {
//     return request.put(`/api/vehicle/${id}`, data)
//   },
//   async deleteVehicle(id) {
//     return request.delete(`/api/vehicle/${id}`)
//   },
//   async updateVehicleStatus(id, status) {
//     return request.put(`/api/vehicle/${id}/status`, { status })
//   },
//   async getVehicleMonitor(params) {
//     return request.get('/api/vehicle/monitor', { params })
//   },
//   async getMaintenanceRecords(params) {
//     return request.get('/api/vehicle/maintenance', { params })
//   },
//   async createMaintenanceRecord(data) {
//     return request.post('/api/vehicle/maintenance', data)
//   },
//   async updateMaintenanceRecord(id, data) {
//     return request.put(`/api/vehicle/maintenance/${id}`, data)
//   },
//   async getVehicleDistribution() {
//     return request.get('/api/vehicle/distribution')
//   },
// }
