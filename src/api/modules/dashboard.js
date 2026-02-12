import request from "../request";

// 🎭 Mock 版本的数据大屏 API
export const dashboardApi = {
  // 获取统计数据 - Mock
  async getStats() {
    console.log("🎭 Mock getStats");
    const result = await request.mock.getDashboardStats();
    return result;
  },

  // 获取订单趋势 - Mock
  async getOrderTrend(params = {}) {
    console.log("🎭 Mock getOrderTrend:", params);
    const result = await request.mock.getChartData("orders");
    return result;
  },

  // 获取城市分布 - Mock
  async getCityDistribution(params = {}) {
    console.log("🎭 Mock getCityDistribution:", params);
    const result = await request.mock.getChartData("cities");
    return result;
  },

  // 获取效率分析 - Mock
  async getEfficiencyAnalysis(params = {}) {
    console.log("🎭 Mock getEfficiencyAnalysis:", params);
    const result = await request.mock.getChartData("efficiency");
    return result;
  },

  // 获取预警统计 - Mock
  async getWarningStats(params = {}) {
    console.log("🎭 Mock getWarningStats:", params);
    const result = await request.mock.getWarnings();
    return result;
  },

  // 获取实时数据 - Mock
  async getRealtimeData() {
    console.log("🎭 Mock getRealtimeData");
    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      code: 200,
      message: "获取成功",
      data: {
        onlineVehicles: 45,
        activeOrders: 156,
        todayDelivered: 89,
        avgSpeed: 65,
        warningCount: 3,
        timestamp: new Date().toISOString(),
      },
    };
  },

  // 获取KPI数据 - Mock
  async getKpiData(params = {}) {
    console.log("🎭 Mock getKpiData:", params);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "获取成功",
      data: {
        onTimeRate: 95.6,
        customerSatisfaction: 98.2,
        costReduction: 12.5,
        efficiencyImprovement: 15.3,
        accidentRate: 0.2,
        revenueGrowth: 18.7,
      },
    };
  },
};

// 🚨 关键：添加命名导出（兼容其他文件）
export const getDashboardStats = dashboardApi.getStats;
export const getOrderTrend = dashboardApi.getOrderTrend;
export const getDistributionData = dashboardApi.getCityDistribution;
export const getEfficiencyData = dashboardApi.getEfficiencyAnalysis;
export const getAlertStats = dashboardApi.getWarningStats;
export const getRealtimeData = dashboardApi.getRealtimeData;

// 也导出原对象
export default dashboardApi;
