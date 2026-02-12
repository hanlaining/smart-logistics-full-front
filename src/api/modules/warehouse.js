import request from "../request";

// 对接规范：baseURL 含 /api；后端返回 Result<T>（code/message/data），成功 code=200，取 data。Controller 路径参考 smart-logistics-back。
// 🎭 Mock 版本的仓库管理 API
export const warehouseApi = {
  // 获取仓库列表 - Mock
  async getWarehouseList(params = {}) {
    console.log("🎭 Mock getWarehouseList:", params);
    const result = await request.mock.getWarehouses(params);
    return result;
  },

  // 获取仓库详情 - Mock
  async getWarehouseDetail(id) {
    console.log("🎭 Mock getWarehouseDetail:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const warehouses = await request.mock.getWarehouses();
    const warehouse = warehouses.data.list.find(w => w.id === id) || warehouses.data.list[0];
    return {
      code: 200,
      message: "获取成功",
      data: warehouse,
    };
  },

  // 创建仓库 - Mock
  async createWarehouse(data) {
    console.log("🎭 Mock createWarehouse:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建仓库成功",
      data: {
        id: Date.now(),
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新仓库 - Mock
  async updateWarehouse(id, data) {
    console.log("🎭 Mock updateWarehouse:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新仓库成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除仓库 - Mock
  async deleteWarehouse(id) {
    console.log("🎭 Mock deleteWarehouse:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      code: 200,
      message: "删除仓库成功",
      data: null,
    };
  },

  // 获取库存列表 - Mock
  async getInventoryList(params = {}) {
    console.log("🎭 Mock getInventoryList:", params);
    const result = await request.mock.getInventory(params);
    return result;
  },

  // 更新库存 - Mock
  async updateInventory(id, data) {
    console.log("🎭 Mock updateInventory:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新库存成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 获取出入库记录 - Mock
  async getInOutRecords(params = {}) {
    console.log("🎭 Mock getInOutRecords:", params);
    const result = await request.mock.getInOutRecords(params);
    return result;
  },

  // 创建入库记录 - Mock
  async createInRecord(data) {
    console.log("🎭 Mock createInRecord:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建入库记录成功",
      data: {
        id: Date.now(),
        type: "in",
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 创建出库记录 - Mock
  async createOutRecord(data) {
    console.log("🎭 Mock createOutRecord:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建出库记录成功",
      data: {
        id: Date.now(),
        type: "out",
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新出入库记录状态 - Mock
  async updateInOutRecordStatus(id, status) {
    console.log("🎭 Mock updateInOutRecordStatus:", { id, status });
    await new Promise((resolve) => setTimeout(resolve, 400));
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
};

// 🚨 命名导出
export const getWarehouseList = warehouseApi.getWarehouseList;
export const getWarehouseDetail = warehouseApi.getWarehouseDetail;
export const createWarehouse = warehouseApi.createWarehouse;
export const updateWarehouse = warehouseApi.updateWarehouse;
export const deleteWarehouse = warehouseApi.deleteWarehouse;
export const getInventoryList = warehouseApi.getInventoryList;
export const updateInventory = warehouseApi.updateInventory;
export const getInOutRecords = warehouseApi.getInOutRecords;
export const createInRecord = warehouseApi.createInRecord;
export const createOutRecord = warehouseApi.createOutRecord;
export const updateInOutRecordStatus = warehouseApi.updateInOutRecordStatus;

// 也导出原对象
export default warehouseApi;

// 对接时：改为 request 调用后端路径，响应取 res.data（Result 格式见后端 Result.java）。
// TODO: 对接真实后端时，替换为以下代码：
// export const warehouseApi = {
//   async getWarehouseList(params) {
//     return request.get('/api/warehouse/list', { params })
//   },
//   async getWarehouseDetail(id) {
//     return request.get(`/api/warehouse/${id}`)
//   },
//   async createWarehouse(data) {
//     return request.post('/api/warehouse', data)
//   },
//   async updateWarehouse(id, data) {
//     return request.put(`/api/warehouse/${id}`, data)
//   },
//   async deleteWarehouse(id) {
//     return request.delete(`/api/warehouse/${id}`)
//   },
//   async getInventoryList(params) {
//     return request.get('/api/warehouse/inventory', { params })
//   },
//   async updateInventory(id, data) {
//     return request.put(`/api/warehouse/inventory/${id}`, data)
//   },
//   async getInOutRecords(params) {
//     return request.get('/api/warehouse/in-out', { params })
//   },
//   async createInRecord(data) {
//     return request.post('/api/warehouse/in', data)
//   },
//   async createOutRecord(data) {
//     return request.post('/api/warehouse/out', data)
//   },
//   async updateInOutRecordStatus(id, status) {
//     return request.put(`/api/warehouse/in-out/${id}/status`, { status })
//   },
// }
