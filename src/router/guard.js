import router from "./index";
import store from "@/store";
import { ElMessage } from "element-plus";
import { getToken } from "@/utils/auth";

const whiteList = ["/login", "/404"];

router.beforeEach(async (to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title
    ? `${to.meta.title} - 智能物流系统`
    : "智能物流系统";

  // 判断是否有token
  const hasToken = getToken();

  if (hasToken) {
    if (to.path === "/login") {
      // 已登录，跳转到首页
      next({ path: "/" });
    } else {
      // 检查用户信息
      const hasRoles = store.getters.roles && store.getters.roles.length > 0;

      if (hasRoles) {
        // 有角色信息，直接放行
        next();
      } else {
        try {
          // 获取用户信息
          await store.dispatch("auth/getUserInfo");
          const roles = store.getters.roles;

          // 生成可访问路由
          const accessRoutes = await store.dispatch("generateRoutes", roles);
          accessRoutes.forEach((route) => {
            router.addRoute(route);
          });

          // hack方法确保addRoutes已完成
          next({ ...to, replace: true });
        } catch (error) {
          // 获取用户信息失败，清除token并跳转到登录页
          await store.dispatch("auth/logout");
          ElMessage.error("获取用户信息失败，请重新登录");
          next(`/login?redirect=${to.path}`);
        }
      }
    }
  } else {
    // 没有token
    if (whiteList.includes(to.path)) {
      // 在免登录白名单，直接进入
      next();
    } else {
      // 其他没有访问权限的页面被重定向到登录页面
      next(`/login?redirect=${to.path}`);
    }
  }
});

router.afterEach(() => {
  // 关闭页面加载动画
});
