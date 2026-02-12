import {
  getDispatchList,
  getDispatchDetail,
  createDispatch,
  updateDispatch,
  deleteDispatch,
  optimizeRoute,
  dispatchApi,
  getDispatchStats,
} from "@/api/modules/dispatch";

const state = {
  dispatchList: [],
  dispatchDetail: null,
  currentDispatch: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
  loading: false,
  optimizing: false,
  assignedVehicles: [],
  dispatchStats: null,
};

const mutations = {
  SET_DISPATCH_LIST: (state, list) => {
    state.dispatchList = list;
  },

  SET_DISPATCH_DETAIL: (state, detail) => {
    state.dispatchDetail = detail;
  },

  SET_CURRENT_DISPATCH: (state, dispatch) => {
    state.currentDispatch = dispatch;
  },

  SET_PAGINATION: (state, pagination) => {
    state.pagination = { ...state.pagination, ...pagination };
  },

  SET_LOADING: (state, loading) => {
    state.loading = loading;
  },

  SET_OPTIMIZING: (state, optimizing) => {
    state.optimizing = optimizing;
  },

  SET_ASSIGNED_VEHICLES: (state, vehicles) => {
    state.assignedVehicles = vehicles;
  },

  SET_DISPATCH_STATS: (state, stats) => {
    state.dispatchStats = stats;
  },

  ADD_DISPATCH: (state, dispatch) => {
    state.dispatchList.unshift(dispatch);
  },

  UPDATE_DISPATCH: (state, updatedDispatch) => {
    const index = state.dispatchList.findIndex(
      (item) => item.id === updatedDispatch.id,
    );
    if (index !== -1) {
      state.dispatchList.splice(index, 1, updatedDispatch);
    }
  },

  REMOVE_DISPATCH: (state, id) => {
    const index = state.dispatchList.findIndex((item) => item.id === id);
    if (index !== -1) {
      state.dispatchList.splice(index, 1);
    }
  },

  CLEAR_DISPATCH_DATA: (state) => {
    state.dispatchList = [];
    state.dispatchDetail = null;
    state.currentDispatch = null;
    state.pagination = {
      page: 1,
      limit: 10,
      total: 0,
    };
    state.assignedVehicles = [];
    state.dispatchStats = null;
  },
};

const actions = {
  // 获取调度列表
  async fetchDispatchList({ commit }, params = {}) {
    commit("SET_LOADING", true);

    try {
      const response = await getDispatchList({
        page: state.pagination.page,
        limit: state.pagination.limit,
        ...params,
      });

      if (response.code === 200) {
        commit("SET_DISPATCH_LIST", response.data.list);
        commit("SET_PAGINATION", {
          page: response.data.page,
          limit: response.data.limit,
          total: response.data.total,
        });
        return response.data;
      }
    } catch (error) {
      console.error("获取调度列表失败:", error);
      throw error;
    } finally {
      commit("SET_LOADING", false);
    }
  },

  // 获取调度详情
  async fetchDispatchDetail({ commit }, id) {
    try {
      const response = await getDispatchDetail(id);
      if (response.code === 200) {
        commit("SET_DISPATCH_DETAIL", response.data);
        return response.data;
      }
    } catch (error) {
      console.error("获取调度详情失败:", error);
      throw error;
    }
  },

  // 创建调度
  async createDispatch({ commit }, dispatchData) {
    try {
      const response = await createDispatch(dispatchData);
      if (response.code === 200) {
        commit("ADD_DISPATCH", response.data);
        return response.data;
      }
    } catch (error) {
      console.error("创建调度失败:", error);
      throw error;
    }
  },

  // 更新调度
  async updateDispatch({ commit }, { id, data }) {
    try {
      const response = await updateDispatch(id, data);
      if (response.code === 200) {
        commit("UPDATE_DISPATCH", response.data);
        return response.data;
      }
    } catch (error) {
      console.error("更新调度失败:", error);
      throw error;
    }
  },

  // 删除调度
  async deleteDispatch({ commit }, id) {
    try {
      const response = await deleteDispatch(id);
      if (response.code === 200) {
        commit("REMOVE_DISPATCH", id);
        return response.data;
      }
    } catch (error) {
      console.error("删除调度失败:", error);
      throw error;
    }
  },

  // 路径优化
  async optimizeRoute({ commit }, params) {
    commit("SET_OPTIMIZING", true);

    try {
      const response = await optimizeRoute(params);
      if (response.code === 200) {
        return response.data;
      }
    } catch (error) {
      console.error("路径优化失败:", error);
      throw error;
    } finally {
      commit("SET_OPTIMIZING", false);
    }
  },

  // 分配车辆
  async assignVehicle({ commit }, { dispatchId, vehicleId }) {
    try {
      const response = await assignVehicle(dispatchId, vehicleId);
      if (response.code === 200) {
        // 更新车辆分配状态
        commit("UPDATE_DISPATCH", response.data.dispatch);
        return response.data;
      }
    } catch (error) {
      console.error("分配车辆失败:", error);
      throw error;
    }
  },

  // 批量分配车辆
  async batchAssignVehicles({ commit }, { dispatchIds, vehicleIds }) {
    try {
      // 这里需要后端支持批量分配接口
      const promises = dispatchIds.map(
        (dispatchId) => assignVehicle(dispatchId, vehicleIds[0]), // 简化处理，实际应该更复杂
      );

      const results = await Promise.all(promises);
      return results;
    } catch (error) {
      console.error("批量分配车辆失败:", error);
      throw error;
    }
  },

  // 获取调度统计
  async fetchDispatchStats({ commit }, params = {}) {
    try {
      const response = await getDispatchStats(params);
      if (response.code === 200) {
        commit("SET_DISPATCH_STATS", response.data);
        return response.data;
      }
    } catch (error) {
      console.error("获取调度统计失败:", error);
      throw error;
    }
  },

  // 设置当前调度
  setCurrentDispatch({ commit }, dispatch) {
    commit("SET_CURRENT_DISPATCH", dispatch);
  },

  // 清空调度数据
  clearDispatchData({ commit }) {
    commit("CLEAR_DISPATCH_DATA");
  },

  // 更新分页
  updatePagination({ commit }, pagination) {
    commit("SET_PAGINATION", pagination);
  },
};

const getters = {
  // 调度列表
  dispatchList: (state) => state.dispatchList,

  // 调度详情
  dispatchDetail: (state) => state.dispatchDetail,

  // 当前调度
  currentDispatch: (state) => state.currentDispatch,

  // 分页信息
  pagination: (state) => state.pagination,

  // 加载状态
  isLoading: (state) => state.loading,

  // 优化状态
  isOptimizing: (state) => state.optimizing,

  // 已分配的车辆
  assignedVehicles: (state) => state.assignedVehicles,

  // 调度统计
  dispatchStats: (state) => state.dispatchStats,

  // 待处理的调度
  pendingDispatches: (state) => {
    return state.dispatchList.filter(
      (item) => item.status === "pending" || item.status === "0",
    );
  },

  // 进行中的调度
  activeDispatches: (state) => {
    return state.dispatchList.filter(
      (item) =>
        item.status === "active" || item.status === "1" || item.status === "2",
    );
  },

  // 已完成的调度
  completedDispatches: (state) => {
    return state.dispatchList.filter(
      (item) => item.status === "completed" || item.status === "3",
    );
  },

  // 今日调度统计
  todayDispatchStats: (state) => {
    if (!state.dispatchStats) return null;

    return {
      total: state.dispatchStats.todayTotal || 0,
      completed: state.dispatchStats.todayCompleted || 0,
      efficiency: state.dispatchStats.todayEfficiency || 0,
      distance: state.dispatchStats.todayDistance || 0,
    };
  },

  // 调度状态分布
  statusDistribution: (state) => {
    const distribution = {
      pending: 0,
      active: 0,
      completed: 0,
      cancelled: 0,
    };

    state.dispatchList.forEach((item) => {
      if (item.status === "pending" || item.status === "0") {
        distribution.pending++;
      } else if (
        item.status === "active" ||
        item.status === "1" ||
        item.status === "2"
      ) {
        distribution.active++;
      } else if (item.status === "completed" || item.status === "3") {
        distribution.completed++;
      } else if (item.status === "cancelled" || item.status === "4") {
        distribution.cancelled++;
      }
    });

    return distribution;
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
