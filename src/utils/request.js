import { getToken, refreshToken, isTokenExpired } from "./auth";

// 请求队列
let requestQueue = [];
let isRefreshing = false;

// 添加到请求队列
function addToQueue(config, resolve, reject) {
  requestQueue.push({ config, resolve, reject });
}

// 重新发送队列中的请求
function retryQueue(newToken) {
  requestQueue.forEach(({ config, resolve, reject }) => {
    if (config.headers) {
      config.headers.Authorization = `Bearer ${newToken}`;
    }
    resolve(config);
  });
  requestQueue = [];
}

// 处理401错误
export async function handleUnauthorized(error) {
  const { config } = error;

  if (config.url?.includes("/auth/refresh")) {
    // 刷新token接口失败，跳转到登录页
    return Promise.reject(error);
  }

  if (isRefreshing) {
    // 正在刷新token，将请求加入队列
    return new Promise((resolve, reject) => {
      addToQueue(config, resolve, reject);
    });
  }

  isRefreshing = true;

  try {
    const newToken = await refreshToken();
    if (newToken) {
      // 更新请求头
      if (config.headers) {
        config.headers.Authorization = `Bearer ${newToken}`;
      }

      // 重试队列中的请求
      retryQueue(newToken);

      // 重新发送当前请求
      return config;
    } else {
      // 刷新失败，清除认证信息
      throw new Error("token刷新失败");
    }
  } catch (error) {
    // 刷新失败，清除所有认证信息
    localStorage.clear();
    window.location.href = "/login";
    return Promise.reject(error);
  } finally {
    isRefreshing = false;
  }
}

// 防抖函数
export function debounce(fn, delay) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 节流函数
export function throttle(fn, delay) {
  let lastTime = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn.apply(this, args);
      lastTime = now;
    }
  };
}

// 深拷贝
export function deepClone(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof RegExp) return new RegExp(obj);

  const clone = Array.isArray(obj) ? [] : {};

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      clone[key] = deepClone(obj[key]);
    }
  }

  return clone;
}

// 对象转FormData
export function objectToFormData(
  obj,
  formData = new FormData(),
  parentKey = ""
) {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];
      const formKey = parentKey ? `${parentKey}[${key}]` : key;

      if (value instanceof File) {
        formData.append(formKey, value);
      } else if (value instanceof Date) {
        formData.append(formKey, value.toISOString());
      } else if (typeof value === "object" && value !== null) {
        objectToFormData(value, formData, formKey);
      } else {
        formData.append(formKey, value);
      }
    }
  }

  return formData;
}
