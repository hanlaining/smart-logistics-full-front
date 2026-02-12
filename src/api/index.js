// src/api/index.js
export * from "./modules/auth";
export * from "./modules/order";
export * from "./modules/dispatch";
export * from "./modules/map";
export * from "./modules/vehicle";
export * from "./modules/warehouse";
export * from "./modules/system";
export * from "./modules/dashboard";
export * from "./modules/log";

// 导出 Mock API 供测试使用
export { mockApi } from "./mock.js";
export { mockAdapter } from "./mockAdapter.js";
