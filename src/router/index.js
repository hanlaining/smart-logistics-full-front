// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import { constantRoutes, asyncRoutes } from "./routes";
import store from "@/store";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes,
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const token = store.getters.token;

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 智能物流配送系统`;
  }

  // 不需要验证的路由
  if (to.meta?.noAuth) {
    next();
    return;
  }

  // 需要登录但未登录
  if (!token) {
    next("/login");
    return;
  }

  // 已登录但访问登录页
  if (to.path === "/login") {
    next("/dashboard");
    return;
  }

  // 检查用户信息是否已加载（userInfo 来自 auth 模块）
  if (!store.getters.userInfo || !store.getters.userInfo.username) {
    try {
      await store.dispatch("auth/getUserInfo");
    } catch (error) {
      store.dispatch("auth/logout");
      next("/login");
      return;
    }
  }

  // 动态添加路由（如果尚未添加）
  if (!store.getters.routesAdded) {
    const roles = store.getters.roles || [];
    const accessedRoutes = filterAsyncRoutes(asyncRoutes, roles);

    // 动态添加路由
    accessedRoutes.forEach((route) => {
      // 关键：把异步路由作为 Layout 的子路由挂载，确保顶栏/左侧栏常驻
      router.addRoute("Layout", route);
    });

    store.commit("auth/SET_ROUTES_ADDED", true);

    // 重新跳转以确保路由生效
    next({ ...to, replace: true });
    return;
  }

  next();
});

// 路由权限过滤
function filterAsyncRoutes(routes, roles) {
  const res = [];

  routes.forEach((route) => {
    const tmp = { ...route };

    if (hasPermission(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles);
        if (tmp.children.length > 0) {
          res.push(tmp);
        }
      } else {
        res.push(tmp);
      }
    }
  });

  return res;
}

// 检查权限
function hasPermission(roles, route) {
  if (route.meta && route.meta.roles) {
    return roles.some((role) => route.meta.roles.includes(role));
  }
  return true;
}

export default router;
