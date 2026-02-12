import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import zhCn from "element-plus/dist/locale/zh-cn.mjs";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import "normalize.css";

// 调试信息
console.log("🚀 智能物流系统启动中...");
console.log("环境:", import.meta.env.MODE);
console.log("当前URL:", window.location.href);

// 创建应用
const app = createApp(App);

// 注册所有 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 配置 Element Plus
app.use(ElementPlus, {
  locale: zhCn,
  size: "default",
  zIndex: 3000,
});

// 使用状态管理
app.use(createPinia());
app.use(store);

// 使用路由
app.use(router);

// 全局错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error("Vue错误:", err);
  console.error("组件实例:", instance);
  console.error("错误信息:", info);
};

// 挂载应用
console.log("正在挂载应用...");
app.mount("#app");
console.log("✅ 应用挂载成功");

// 延迟加载权限控制（避免阻塞主线程）
setTimeout(() => {
  import("./permission")
    .then(() => {
      console.log("✅ 权限控制已加载");
    })
    .catch((err) => {
      console.warn("⚠️ 权限控制加载失败:", err);
    });
}, 100);
