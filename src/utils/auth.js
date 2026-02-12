// 获取token
export function getToken() {
  return localStorage.getItem("token");
}

// 设置token
export function setToken(token) {
  localStorage.setItem("token", token);
}

// 移除token
export function removeToken() {
  localStorage.removeItem("token");
}

// 获取用户信息
export function getUserInfo() {
  const userInfo = localStorage.getItem("userInfo");
  return userInfo ? JSON.parse(userInfo) : null;
}

// 设置用户信息
export function setUserInfo(userInfo) {
  localStorage.setItem("userInfo", JSON.stringify(userInfo));
}

// 移除用户信息
export function removeUserInfo() {
  localStorage.removeItem("userInfo");
}

// 获取用户角色
export function getRoles() {
  const roles = localStorage.getItem("roles");
  return roles ? JSON.parse(roles) : [];
}

// 设置用户角色
export function setRoles(roles) {
  localStorage.setItem("roles", JSON.stringify(roles));
}

// 清除所有认证信息
export function clearAuth() {
  removeToken();
  removeUserInfo();
  localStorage.removeItem("roles");
}

// 检查权限
export function checkPermission(permission) {
  const roles = getRoles();

  // 如果有admin权限，直接返回true
  if (roles.includes("admin")) {
    return true;
  }

  // 检查是否有特定权限
  return roles.includes(permission);
}

// 格式化权限显示
export function formatPermission(permission) {
  const permissionMap = {
    admin: "管理员",
    operator: "操作员",
    dispatcher: "调度员",
    viewer: "查看员",
  };

  return permissionMap[permission] || permission;
}

// 检查token是否过期
export function isTokenExpired(token) {
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000; // 转换为毫秒
    return Date.now() >= exp;
  } catch (error) {
    console.error("检查token过期失败:", error);
    return true;
  }
}

// 刷新token
export async function refreshToken() {
  const token = getToken();
  if (!token) return null;

  try {
    // 调用刷新token接口
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ token }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.code === 200) {
        setToken(data.data.token);
        return data.data.token;
      }
    }
  } catch (error) {
    console.error("刷新token失败:", error);
  }

  return null;
}
