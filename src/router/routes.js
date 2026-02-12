// src/router/routes.js
import AppLayout from "@/components/layout/AppLayout.vue";
// 订单列表改为同步导入，避免项目路径含中文/特殊字符时动态 import 报错
import OrderList from "@/views/order/OrderList.vue";

// 常量路由（不需要权限，自动注册）
export const constantRoutes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/login/Login.vue"),
    meta: {
      title: "登录",
      hidden: true,
      noAuth: true,
    },
  },
  {
    path: "/",
    name: "Layout",
    component: AppLayout, // ✅ 使用正确的Layout组件
    redirect: "/dashboard",
    children: [
      // 基础页面放在常量路由中
      {
        path: "dashboard",
        name: "Dashboard",
        component: () => import("@/views/dashboard/Dashboard.vue"),
        meta: {
          title: "数据大屏",
          icon: "📊",
          roles: ["admin", "dispatcher", "courier", "viewer"],
        },
      },
      {
        path: "profile",
        name: "Profile",
        component: () => import("@/views/profile/Profile.vue"),
        meta: {
          title: "个人中心",
          icon: "👤",
          hidden: true,
          roles: ["admin", "dispatcher", "courier", "viewer"],
        },
      },
    ],
  },
  // 错误页面
  {
    path: "/401",
    name: "Unauthorized",
    component: () => import("@/views/error/401.vue"),
    meta: { title: "未授权", hidden: true, noAuth: true },
  },
  {
    path: "/403",
    name: "Forbidden",
    component: () => import("@/views/error/403.vue"),
    meta: { title: "禁止访问", hidden: true, noAuth: true },
  },
  {
    path: "/404",
    name: "NotFound",
    component: () => import("@/views/error/404.vue"),
    meta: {
      title: "页面不存在",
      hidden: true,
    },
  },
  {
    path: "/data-screen",
    name: "DataScreen",
    component: () => import("@/views/dashboard/SmartLogisticsDashboard.vue"),
    meta: {
      title: "可视化大屏",
      hidden: true,
      noAuth: false,
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/404",
    meta: { hidden: true },
  },
];

// 异步路由（需要权限）
export const asyncRoutes = [
  // 订单管理
  {
    path: "order/list",
    name: "OrderList",
    component: OrderList,
    meta: {
      title: "订单列表",
      icon: "📋",
      roles: ["admin", "dispatcher", "courier", "viewer"],
    },
  },
  {
    path: "order/create",
    name: "OrderCreate",
    redirect: () => ({ path: "/order/list", query: { openCreate: "1" } }),
    meta: {
      title: "新建订单",
      hidden: true,
      roles: ["admin", "dispatcher"],
    },
  },
  {
    path: "order/statistics",
    name: "OrderStatistics",
    component: () => import("@/views/order/OrderStatistics.vue"),
    meta: {
      title: "订单统计",
      icon: "📊",
      roles: ["admin", "dispatcher"],
    },
  },
  {
    path: "report",
    name: "Report",
    component: () => import("@/views/report/Report.vue"),
    meta: {
      title: "数据报表",
      icon: "📈",
      roles: ["admin", "dispatcher", "courier", "viewer"],
    },
  },
  // 配送调度
  {
    path: "dispatch",
    name: "Dispatch",
    component: () => import("@/views/dispatch/Dispatch.vue"),
    meta: {
      title: "配送调度",
      icon: "🚚",
      roles: ["admin", "dispatcher"],
    },
  },
  // 地图模块
  {
    path: "map/track",
    name: "MapTrack",
    component: () => import("@/views/map/MapTrack.vue"),
    meta: {
      title: "轨迹追踪",
      icon: "🗺️",
      roles: ["admin", "dispatcher", "courier", "viewer"],
    },
  },
  {
    path: "map/distribution",
    name: "MapDistribution",
    component: () => import("@/views/map/MapDistribution.vue"),
    meta: {
      title: "车辆分布",
      icon: "🚛",
      roles: ["admin", "dispatcher", "viewer"],
    },
  },
  {
    path: "map/heatmap",
    name: "MapHeatmap",
    component: () => import("@/views/map/MapHeatmap.vue"),
    meta: {
      title: "热力图",
      icon: "🔥",
      roles: ["admin", "dispatcher", "viewer"],
    },
  },
  // 车辆管理
  {
    path: "vehicle/list",
    name: "VehicleList",
    component: () => import("@/views/vehicle/VehicleList.vue"),
    meta: {
      title: "车辆列表",
      icon: "🚛",
      roles: ["admin", "dispatcher"],
    },
  },
  {
    path: "vehicle/monitor",
    name: "VehicleMonitor",
    component: () => import("@/views/vehicle/VehicleMonitor.vue"),
    meta: {
      title: "实时监控",
      icon: "👁️",
      roles: ["admin", "dispatcher", "viewer"],
    },
  },
  {
    path: "vehicle/maintenance",
    name: "VehicleMaintenance",
    component: () => import("@/views/vehicle/VehicleMaintenance.vue"),
    meta: {
      title: "维保记录",
      icon: "🔧",
      roles: ["admin", "dispatcher"],
    },
  },
  // 仓库管理
  {
    path: "warehouse/list",
    name: "WarehouseList",
    component: () => import("@/views/warehouse/WarehouseList.vue"),
    meta: {
      title: "仓库列表",
      icon: "🏭",
      roles: ["admin", "dispatcher"],
    },
  },
  {
    path: "warehouse/inventory",
    name: "WarehouseInventory",
    component: () => import("@/views/warehouse/WarehouseInventory.vue"),
    meta: {
      title: "库存管理",
      icon: "📦",
      roles: ["admin", "dispatcher"],
    },
  },
  {
    path: "warehouse/in-out",
    name: "WarehouseInOut",
    component: () => import("@/views/warehouse/WarehouseInOut.vue"),
    meta: {
      title: "出入库记录",
      icon: "📝",
      roles: ["admin", "dispatcher"],
    },
  },
  // 系统监控
  {
    path: "monitor",
    name: "Monitor",
    component: () => import("@/views/monitor/Monitor.vue"),
    meta: {
      title: "系统监控",
      icon: "👁️",
      roles: ["admin", "dispatcher"],
    },
  },
  // 系统管理
  {
    path: "system/user",
    name: "SystemUser",
    component: () => import("@/views/system/SystemUser.vue"),
    meta: {
      title: "用户管理",
      icon: "👤",
      roles: ["admin"],
    },
  },
  {
    path: "system/role",
    name: "SystemRole",
    component: () => import("@/views/system/SystemRole.vue"),
    meta: {
      title: "角色管理",
      icon: "🎭",
      roles: ["admin"],
    },
  },
  {
    path: "system/menu",
    name: "SystemMenu",
    component: () => import("@/views/system/SystemMenu.vue"),
    meta: {
      title: "菜单管理",
      icon: "📋",
      roles: ["admin"],
    },
  },
  {
    path: "system/log",
    name: "SystemLog",
    component: () => import("@/views/system/SystemLog.vue"),
    meta: {
      title: "操作日志",
      icon: "📜",
      roles: ["admin"],
    },
  },
  {
    path: "system/config",
    name: "SystemConfig",
    component: () => import("@/views/system/SystemConfig.vue"),
    meta: {
      title: "系统配置",
      icon: "⚙️",
      roles: ["admin"],
    },
  },
  {
    path: "message",
    name: "MessageCenter",
    component: () => import("@/views/message/MessageCenter.vue"),
    meta: {
      title: "消息中心",
      icon: "📬",
      hidden: true,
      roles: ["admin", "dispatcher", "courier", "viewer"],
    },
  },
];
