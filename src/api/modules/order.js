import request from "../request";

// 🎭 Mock 版本的订单管理 API
export const orderApi = {
  // 获取订单列表 - Mock
  async getOrderList(params = {}) {
    console.log("🎭 Mock getOrderList:", params);
    const result = await request.mock.getOrders(params);
    return result;
  },

  // 获取订单详情 - Mock
  async getOrderDetail(id) {
    console.log("🎭 Mock getOrderDetail:", id);
    const result = await request.mock.getOrderDetail(id);
    return result;
  },

  // 创建订单 - Mock
  async createOrder(data) {
    console.log("🎭 Mock createOrder:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      code: 200,
      message: "创建订单成功",
      data: {
        id: Date.now(),
        orderNo: `ORD${Date.now()}`,
        ...data,
        status: "pending",
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新订单 - Mock
  async updateOrder(id, data) {
    console.log("🎭 Mock updateOrder:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));

    return {
      code: 200,
      message: "更新订单成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除订单 - Mock
  async deleteOrder(id) {
    console.log("🎭 Mock deleteOrder:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "删除订单成功",
      data: null,
    };
  },

  // 批量删除订单 - Mock
  async batchDeleteOrders(ids) {
    console.log("🎭 Mock batchDeleteOrders:", ids);
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      code: 200,
      message: `成功删除 ${ids.length} 个订单`,
      data: null,
    };
  },

  // 更新订单状态 - Mock
  async updateOrderStatus(id, status) {
    console.log("🎭 Mock updateOrderStatus:", { id, status });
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

  // 分配订单给司机 - Mock
  async assignOrderToDriver(orderId, driverId) {
    console.log("🎭 Mock assignOrderToDriver:", { orderId, driverId });
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      code: 200,
      message: "订单分配成功",
      data: {
        orderId,
        driverId,
        assignedTime: new Date().toISOString(),
      },
    };
  },

  // 获取订单统计信息 - Mock
  async getOrderStats(params = {}) {
    console.log("🎭 Mock getOrderStats:", params);
    await new Promise((resolve) => setTimeout(resolve, 400));

    const stats = {
      total: 1568,
      today: 42,
      week: 256,
      month: 1256,
      pending: 23,
      delivering: 156,
      delivered: 1256,
      cancelled: 89,
      revenue: 1256800.5,
      avgDeliveryTime: 3.2,
    };

    return {
      code: 200,
      message: "获取统计成功",
      data: stats,
    };
  },

  // 导出订单列表 - Mock
  async exportOrders(params = {}) {
    console.log("🎭 Mock exportOrders:", params);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 模拟导出文件
    const csvContent =
      "订单号,客户,金额,状态,创建时间\n" +
      "ORD001,客户1,1000,已发货,2024-01-15\n" +
      "ORD002,客户2,2000,配送中,2024-01-15\n" +
      "ORD003,客户3,1500,已完成,2024-01-14";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });

    return {
      code: 200,
      message: "导出成功",
      data: blob,
    };
  },

  // 导入订单 - Mock
  async importOrders(file) {
    console.log("🎭 Mock importOrders:", file.name);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    return {
      code: 200,
      message: "导入成功，共导入 15 条订单",
      data: {
        success: 15,
        failed: 0,
        total: 15,
      },
    };
  },

  // 获取订单趋势数据 - Mock
  async getOrderTrend(params = {}) {
    console.log("🎭 Mock getOrderTrend:", params);
    const result = await request.mock.getChartData("orders");
    return result;
  },

  // 获取订单地域分布 - Mock
  async getOrderDistribution(params = {}) {
    console.log("🎭 Mock getOrderDistribution:", params);
    const result = await request.mock.getChartData("cities");
    return result;
  },

  // 获取订单类型分布 - Mock
  async getOrderTypeStats() {
    console.log("🎭 Mock getOrderTypeStats");
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "获取成功",
      data: {
        categories: ["普通快递", "生鲜冷链", "大件物流", "同城急送", "国际件"],
        values: [45, 20, 15, 12, 8],
      },
    };
  },
};

// 🚨 命名导出
export const getOrderList = orderApi.getOrderList;
export const getOrderDetail = orderApi.getOrderDetail;
export const createOrder = orderApi.createOrder;
export const updateOrder = orderApi.updateOrder;
export const deleteOrder = orderApi.deleteOrder;
export const batchDeleteOrders = orderApi.batchDeleteOrders;
export const updateOrderStatus = orderApi.updateOrderStatus;
export const assignOrderToDriver = orderApi.assignOrderToDriver;
export const getOrderStats = orderApi.getOrderStats;
export const exportOrders = orderApi.exportOrders;
export const importOrders = orderApi.importOrders;
export const getOrderTrend = orderApi.getOrderTrend;
export const getOrderDistribution = orderApi.getOrderDistribution;
export const getOrderTypeStats = orderApi.getOrderTypeStats;

// 也导出原对象
export default orderApi;
