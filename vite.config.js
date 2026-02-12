import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path";

export default defineConfig({
  plugins: [vue()],

  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },

  optimizeDeps: {
    force: true,
    include: ["vue", "vue-router", "element-plus", "dayjs"],
  },

  server: {
    port: 3000,
    host: "0.0.0.0", // 允许外部访问
    open: true, // 启动时自动打开浏览器
    cors: true, // 允许跨域

    // 🚨 关键修复：支持 Vue Router 的 history 模式
    historyApiFallback: {
      rewrites: [
        {
          from: /^\/dashboard.*$/,
          to: "/index.html", // 所有 dashboard 相关路径都重定向到 index.html
        },
        {
          from: /^\/order.*$/,
          to: "/index.html",
        },
        {
          from: /^\/dispatch.*$/,
          to: "/index.html",
        },
        {
          from: /^\/map.*$/,
          to: "/index.html",
        },
        {
          from: /^\/profile.*$/,
          to: "/index.html",
        },
        {
          from: /^\/login.*$/,
          to: "/index.html",
        },
        {
          from: /^\/404.*$/,
          to: "/index.html",
        },
        {
          from: /^\/(?!api|ws|src|assets|favicon\.ico).*$/,
          to: "/index.html", // 所有其他非静态资源的路径都重定向到 index.html
        },
      ],
    },

    // 🚨 恢复热更新（先注释掉您原来的配置）
    // force: true, // 强制刷新 - 暂时注释
    hmr: true, // 启用热更新 - 暂时启用
    watch: {
      // 恢复文件监听
      ignored: ["!**/src/**"], // 只忽略非 src 目录的文件
    },

    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/ws": {
        target: "ws://localhost:3001",
        ws: true,
        rewrite: (path) => path.replace(/^\/ws/, ""),
      },
    },

    // 添加中间件处理 SPA 路由
    middlewareMode: false,
  },

  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import "@/assets/styles/variables.scss";
          @import "@/assets/styles/mixins.scss";
        `,
      },
    },
  },

  // 构建配置（使用 esbuild 压缩，无需安装 terser）
  build: {
    target: "es2015",
    minify: "esbuild",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
      },
      output: {
        manualChunks: {
          vue: ["vue", "vue-router", "pinia"],
          "element-plus": ["element-plus"],
          echarts: ["echarts"],
          vendors: ["axios", "dayjs"],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },

  // 环境变量配置
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
  },
});
