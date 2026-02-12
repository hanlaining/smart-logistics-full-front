import request from "@/api/request";

/**
 * 日志管理 API
 */

// 获取操作日志列表
export const getOperationLogs = (params) => {
  return request({
    url: "/api/logs/operation",
    method: "get",
    params,
  });
};

// 获取系统日志列表
export const getSystemLogs = (params) => {
  return request({
    url: "/api/logs/system",
    method: "get",
    params,
  });
};

// 获取登录日志列表
export const getLoginLogs = (params) => {
  return request({
    url: "/api/logs/login",
    method: "get",
    params,
  });
};

// 获取错误日志列表
export const getErrorLogs = (params) => {
  return request({
    url: "/api/logs/error",
    method: "get",
    params,
  });
};

// 获取日志统计
export const getLogStats = () => {
  return request({
    url: "/api/logs/stats",
    method: "get",
  });
};

// 导出日志
export const exportLogs = (params) => {
  return request({
    url: "/api/logs/export",
    method: "get",
    params,
    responseType: "blob",
  });
};

// 删除日志
export const deleteLogs = (ids) => {
  return request({
    url: "/api/logs",
    method: "delete",
    data: { ids },
  });
};

// 获取日志详情
export const getLogDetail = (id) => {
  return request({
    url: `/api/logs/${id}`,
    method: "get",
  });
};

// 清除日志
export const clearLogs = (type) => {
  return request({
    url: "/api/logs/clear",
    method: "post",
    data: { type },
  });
};

// 模拟数据API（用于开发环境）
export const mockLogs = {
  // 操作日志模拟数据
  getOperationLogs: (params) => {
    const { page = 1, limit = 10, type, keyword } = params || {};

    const allLogs = [];
    const actions = ["创建", "修改", "删除", "导出", "导入", "审核", "发布"];
    const modules = [
      "订单管理",
      "配送调度",
      "地图监控",
      "用户管理",
      "系统设置",
      "数据统计",
    ];
    const results = ["success", "warning", "danger"];
    const resultTexts = {
      success: "成功",
      warning: "警告",
      danger: "失败",
    };

    for (let i = 0; i < 156; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      date.setHours(Math.floor(Math.random() * 24));
      date.setMinutes(Math.floor(Math.random() * 60));

      allLogs.push({
        id: i + 1,
        time: date.toISOString(),
        operator: `用户${String(Math.floor(Math.random() * 5) + 1).padStart(3, "0")}`,
        module: modules[Math.floor(Math.random() * modules.length)],
        action: `${actions[Math.floor(Math.random() * actions.length)]}操作`,
        result: results[Math.floor(Math.random() * results.length)],
        resultText:
          resultTexts[results[Math.floor(Math.random() * results.length)]],
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        detail: `这是第${i + 1}条操作日志的详细信息，记录了系统的操作过程`,
      });
    }

    // 过滤
    let filteredLogs = [...allLogs];

    if (type) {
      filteredLogs = filteredLogs.filter((log) => log.result === type);
    }

    if (keyword) {
      filteredLogs = filteredLogs.filter(
        (log) =>
          log.operator.includes(keyword) ||
          log.module.includes(keyword) ||
          log.action.includes(keyword),
      );
    }

    // 分页
    const start = (page - 1) * limit;
    const end = start + limit;
    const pageLogs = filteredLogs.slice(start, end);

    return Promise.resolve({
      code: 200,
      message: "success",
      data: {
        list: pageLogs,
        total: filteredLogs.length,
        page,
        limit,
      },
    });
  },

  // 系统日志模拟数据
  getSystemLogs: (params) => {
    const { page = 1, limit = 10 } = params || {};

    const allLogs = [];
    const levels = ["info", "warning", "error", "debug"];
    const levelTexts = {
      info: "信息",
      warning: "警告",
      error: "错误",
      debug: "调试",
    };
    const sources = [
      "系统服务",
      "订单服务",
      "地图服务",
      "用户服务",
      "调度服务",
    ];

    for (let i = 0; i < 89; i++) {
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 168)); // 一周内
      date.setMinutes(Math.floor(Math.random() * 60));

      allLogs.push({
        id: i + 1,
        time: date.toISOString(),
        level: levels[Math.floor(Math.random() * levels.length)],
        levelText:
          levelTexts[levels[Math.floor(Math.random() * levels.length)]],
        source: sources[Math.floor(Math.random() * sources.length)],
        content: `系统${sources[Math.floor(Math.random() * sources.length)]}发生了${levels[Math.floor(Math.random() * levels.length)]}级别的事件`,
        detail: JSON.stringify({
          timestamp: date.getTime(),
          service: sources[Math.floor(Math.random() * sources.length)],
          message: `详细错误信息 ${i + 1}`,
          stack: `Error: 模拟错误\n    at function${i + 1} (log.js:${Math.floor(Math.random() * 100)}:${Math.floor(Math.random() * 50)})\n    at processLogs (system.js:${Math.floor(Math.random() * 100)}:${Math.floor(Math.random() * 50)})`,
        }),
      });
    }

    // 分页
    const start = (page - 1) * limit;
    const end = start + limit;

    return Promise.resolve({
      code: 200,
      message: "success",
      data: {
        list: allLogs.slice(start, end),
        total: allLogs.length,
        page,
        limit,
      },
    });
  },

  // 登录日志模拟数据
  getLoginLogs: (params) => {
    const { page = 1, limit = 10 } = params || {};

    const allLogs = [];
    const statuses = ["success", "failed"];
    const statusTexts = {
      success: "成功",
      failed: "失败",
    };
    const users = ["admin", "zhangsan", "lisi", "wangwu", "zhaoliu"];

    for (let i = 0; i < 123; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      date.setHours(Math.floor(Math.random() * 24));
      date.setMinutes(Math.floor(Math.random() * 60));

      const status = statuses[Math.floor(Math.random() * statuses.length)];

      allLogs.push({
        id: i + 1,
        time: date.toISOString(),
        username: users[Math.floor(Math.random() * users.length)],
        status: status,
        statusText: statusTexts[status],
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        location: `中国 ${["北京", "上海", "广州", "深圳", "杭州"][Math.floor(Math.random() * 5)]}`,
        browser: `Chrome ${Math.floor(Math.random() * 100)}.${Math.floor(Math.random() * 10)}`,
        os: `Windows ${Math.floor(Math.random() * 10) + 10}`,
      });
    }

    // 分页
    const start = (page - 1) * limit;
    const end = start + limit;

    return Promise.resolve({
      code: 200,
      message: "success",
      data: {
        list: allLogs.slice(start, end),
        total: allLogs.length,
        page,
        limit,
      },
    });
  },
};
