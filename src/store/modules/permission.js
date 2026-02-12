import { asyncRoutes, constantRoutes } from "@/router/routes";

/**
 * Use meta.role to determine if the current user has permission
 * @param roles
 * @param route
 */
function hasPermission(roles, route) {
  if (route.meta && route.meta.roles) {
    return roles.some((role) => route.meta.roles.includes(role));
  } else {
    return true;
  }
}

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param roles
 */
export function filterAsyncRoutes(routes, roles) {
  const res = [];

  routes.forEach((route) => {
    const tmp = { ...route };
    if (hasPermission(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles);
      }
      res.push(tmp);
    }
  });

  return res;
}

const state = {
  routes: [],
  addRoutes: [],
  buttons: [],
};

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes;
    state.routes = constantRoutes.concat(routes);
  },
  SET_BUTTONS: (state, buttons) => {
    state.buttons = buttons;
  },
  RESET_PERMISSION: (state) => {
    state.routes = [];
    state.addRoutes = [];
    state.buttons = [];
  },
};

const actions = {
  generateRoutes({ commit }, roles) {
    return new Promise((resolve) => {
      let accessedRoutes;

      // 如果是超级管理员，拥有所有权限
      if (roles.includes("admin")) {
        accessedRoutes = asyncRoutes;
      } else {
        // 根据角色过滤路由
        accessedRoutes = filterAsyncRoutes(asyncRoutes, roles);
      }

      // 添加按钮权限
      const buttons = generateButtonPermissions(roles);
      commit("SET_BUTTONS", buttons);

      commit("SET_ROUTES", accessedRoutes);
      resolve(accessedRoutes);
    });
  },

  resetPermission({ commit }) {
    commit("RESET_PERMISSION");
  },
};

/**
 * 根据角色生成按钮权限
 * @param {Array} roles 用户角色
 * @returns {Array} 按钮权限列表
 */
function generateButtonPermissions(roles) {
  const buttonPermissions = {
    admin: [
      "order:create",
      "order:edit",
      "order:delete",
      "order:export",
      "dispatch:optimize",
      "dispatch:assign",
      "map:realtime",
      "map:history",
      "dashboard:view",
      "user:manage",
      "log:view",
    ],
    dispatcher: [
      "order:create",
      "order:edit",
      "dispatch:optimize",
      "dispatch:assign",
      "map:realtime",
      "map:history",
      "dashboard:view",
    ],
    operator: ["order:create", "order:edit", "map:realtime", "dashboard:view"],
    viewer: ["order:view", "map:realtime", "dashboard:view"],
  };

  // 合并所有角色的按钮权限
  const buttons = [];
  roles.forEach((role) => {
    if (buttonPermissions[role]) {
      buttons.push(...buttonPermissions[role]);
    }
  });

  // 去重
  return [...new Set(buttons)];
}

/**
 * 检查是否有按钮权限
 * @param {String} permission 权限字符串
 * @param {Array} buttons 按钮权限列表
 * @returns {Boolean}
 */
export function hasButtonPermission(permission, buttons) {
  if (!permission) return true;
  return buttons.includes(permission);
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
