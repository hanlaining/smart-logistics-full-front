import {
  getDashboardStats,
  getOrderTrend,
  getDistributionData,
  getEfficiencyData,
  getAlertStats,
} from "@/api/modules/dashboard";

const state = {
  dashboardData: {
    stats: null,
    orderTrend: null,
    distribution: null,
    efficiency: null,
    alerts: null,
  },
  loading: false,
  lastUpdated: null,
};

const mutations = {
  SET_DASHBOARD_DATA: (state, data) => {
    state.dashboardData = {
      ...state.dashboardData,
      ...data,
    };
  },
  SET_LOADING: (state, loading) => {
    state.loading = loading;
  },
  SET_LAST_UPDATED: (state, time) => {
    state.lastUpdated = time;
  },
  CLEAR_DASHBOARD_DATA: (state) => {
    state.dashboardData = {
      stats: null,
      orderTrend: null,
      distribution: null,
      efficiency: null,
      alerts: null,
    };
    state.lastUpdated = null;
  },
};

const actions = {
  // 获取仪表盘所有数据
  async fetchDashboardData({ commit, dispatch }) {
    commit("SET_LOADING", true);

    try {
      // 并行获取所有数据
      await Promise.all([
        dispatch("fetchStats"),
        dispatch("fetchOrderTrend"),
        dispatch("fetchDistribution"),
        dispatch("fetchEfficiency"),
        dispatch("fetchAlerts"),
      ]);

      commit("SET_LAST_UPDATED", new Date().toISOString());
    } catch (error) {
      console.error("获取仪表盘数据失败:", error);
      throw error;
    } finally {
      commit("SET_LOADING", false);
    }
  },

  // 获取统计数据
  async fetchStats({ commit }) {
    try {
      const response = await getDashboardStats();
      if (response.code === 200) {
        commit("SET_DASHBOARD_DATA", { stats: response.data });
        return response.data;
      }
    } catch (error) {
      console.error("获取统计数据失败:", error);
      throw error;
    }
  },

  // 获取订单趋势数据
  async fetchOrderTrend({ commit }, params = {}) {
    try {
      const response = await getOrderTrend(params);
      if (response.code === 200) {
        commit("SET_DASHBOARD_DATA", { orderTrend: response.data });
        return response.data;
      }
    } catch (error) {
      console.error("获取订单趋势失败:", error);
      throw error;
    }
  },

  // 获取地域分布数据
  async fetchDistribution({ commit }, params = {}) {
    try {
      const response = await getDistributionData(params);
      if (response.code === 200) {
        commit("SET_DASHBOARD_DATA", { distribution: response.data });
        return response.data;
      }
    } catch (error) {
      console.error("获取分布数据失败:", error);
      throw error;
    }
  },

  // 获取效率数据
  async fetchEfficiency({ commit }, params = {}) {
    try {
      const response = await getEfficiencyData(params);
      if (response.code === 200) {
        commit("SET_DASHBOARD_DATA", { efficiency: response.data });
        return response.data;
      }
    } catch (error) {
      console.error("获取效率数据失败:", error);
      throw error;
    }
  },

  // 获取预警统计数据
  async fetchAlerts({ commit }, params = {}) {
    try {
      const response = await getAlertStats(params);
      if (response.code === 200) {
        commit("SET_DASHBOARD_DATA", { alerts: response.data });
        return response.data;
      }
    } catch (error) {
      console.error("获取预警数据失败:", error);
      throw error;
    }
  },

  // 刷新数据
  async refreshData({ dispatch }) {
    await dispatch("fetchDashboardData");
  },

  // 清空数据
  clearDashboardData({ commit }) {
    commit("CLEAR_DASHBOARD_DATA");
  },
};

const getters = {
  // 统计数据
  stats: (state) => state.dashboardData.stats,

  // 订单趋势数据
  orderTrend: (state) => state.dashboardData.orderTrend,

  // 地域分布数据
  distribution: (state) => state.dashboardData.distribution,

  // 效率数据
  efficiency: (state) => state.dashboardData.efficiency,

  // 预警数据
  alerts: (state) => state.dashboardData.alerts,

  // 加载状态
  isLoading: (state) => state.loading,

  // 最后更新时间
  lastUpdated: (state) => state.lastUpdated,

  // 今日关键指标
  todayStats: (state) => {
    if (!state.dashboardData.stats) return null;

    return {
      todayOrders: state.dashboardData.stats.todayOrders || 0,
      todayIncome: state.dashboardData.stats.todayIncome || 0,
      todayDelivered: state.dashboardData.stats.todayDelivered || 0,
      todayPending: state.dashboardData.stats.todayPending || 0,
    };
  },

  // 月统计数据
  monthStats: (state) => {
    if (!state.dashboardData.stats) return null;

    return {
      monthOrders: state.dashboardData.stats.monthOrders || 0,
      monthIncome: state.dashboardData.stats.monthIncome || 0,
      monthEfficiency: state.dashboardData.stats.monthEfficiency || 0,
      monthGrowth: state.dashboardData.stats.monthGrowth || 0,
    };
  },

  // 格式化后的订单趋势数据（用于图表）
  formattedOrderTrend: (state) => {
    if (!state.dashboardData.orderTrend) return null;

    return state.dashboardData.orderTrend.map((item) => ({
      date: item.date,
      orders: item.count,
      amount: item.amount,
      completed: item.completed,
    }));
  },

  // 格式化后的分布数据（用于地图）
  formattedDistribution: (state) => {
    if (!state.dashboardData.distribution) return null;

    return state.dashboardData.distribution.map((item) => ({
      name: item.city,
      value: item.count,
      coordinates: item.coordinates || [116.4, 39.9], // 默认北京坐标
    }));
  },

  // 格式化后的效率数据（用于图表）
  formattedEfficiency: (state) => {
    if (!state.dashboardData.efficiency) return null;

    return {
      labels: state.dashboardData.efficiency.map((item) => item.date),
      values: state.dashboardData.efficiency.map((item) => item.efficiency),
      times: state.dashboardData.efficiency.map((item) => item.avgDeliveryTime),
    };
  },

  // 预警统计
  alertSummary: (state) => {
    if (!state.dashboardData.alerts) return null;

    return {
      total: state.dashboardData.alerts.total || 0,
      high: state.dashboardData.alerts.high || 0,
      medium: state.dashboardData.alerts.medium || 0,
      low: state.dashboardData.alerts.low || 0,
    };
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
