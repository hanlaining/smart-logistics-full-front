// src/permission.js
import router from "./router";
import store from "./store";
import { getToken } from "@/utils/auth";
import { ElMessage } from "element-plus";

console.log("🔒 权限控制已加载");

// 白名单
const whiteList = ["/login", "/404", "/401", "/403", "/500", "/register"];

router.beforeEach(async (to, from, next) => {
  console.log("🔐 路由守卫检查:", {
    目标: to.path,
    来源: from.path,
    需要认证: to.meta?.requiresAuth || false,
  });

  const hasToken = getToken();

  if (hasToken) {
    console.log("✅ 用户已登录");

    // 已登录用户访问登录页 → 跳转到 dashboard
    if (to.path === "/login") {
      console.log("⚠️ 已登录用户访问登录页，重定向到 dashboard");
      next({ path: "/dashboard" });
      return;
    }

    // 检查用户信息是否已加载
    const hasUserInfo =
      store.state.auth.userInfo && store.state.auth.userInfo.username;

    if (hasUserInfo) {
      console.log("✅ 用户信息已存在");
      next();
    } else {
      console.log("🔄 正在获取用户信息...");
      try {
        await store.dispatch("auth/getUserInfo");
        console.log("✅ 用户信息获取成功");
        next();
      } catch (error) {
        console.error("❌ 获取用户信息失败:", error);
        await store.dispatch("auth/logout");
        ElMessage.error("会话已过期，请重新登录");
        next(`/login?redirect=${to.path}`);
      }
    }
  } else {
    console.log("❌ 用户未登录");

    // 检查白名单
    if (whiteList.includes(to.path)) {
      console.log("✅ 在白名单中，直接放行");
      next();
    } else {
      console.log("⏳ 重定向到登录页");
      next(`/login?redirect=${to.path}`);
    }
  }
});

router.afterEach((to, from) => {
  console.log("✅ 路由跳转完成:", {
    从: from.path,
    到: to.path,
    页面标题: to.meta?.title || "无标题",
  });

  // 设置页面标题
  if (to.meta?.title) {
    document.title = `${to.meta.title} - 智能物流系统`;
  }
});
