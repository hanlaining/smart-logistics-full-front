// 兼容层，解决导出不一致问题

// dashboard.js 兼容
import { dashboardApi } from "./modules/dashboard";
export const getDashboardStats = dashboardApi.getStats;
export const getOrderTrend = dashboardApi.getOrderTrend;
export const getAlertStats = dashboardApi.getWarningStats;
export const getEfficiencyData = dashboardApi.getEfficiencyAnalysis;
export const getDistributionData = dashboardApi.getCityDistribution;

// dispatch.js 兼容
import { dispatchApi } from "./modules/dispatch";
export const createDispatch =
  dispatchApi.createDispatch || (() => Promise.resolve({}));
export const assignVehicle =
  dispatchApi.assignVehicle || (() => Promise.resolve({}));
export const getDispatchList =
  dispatchApi.getDispatchList || (() => Promise.resolve({ list: [] }));
export const getDispatchDetail =
  dispatchApi.getDispatchDetail || (() => Promise.resolve({}));

// auth.js 兼容
import { authApi } from "./modules/auth";
export const login = authApi.login;
export const logout = authApi.logout;
export const getUserInfo = authApi.getUserInfo;

// 其他兼容...
