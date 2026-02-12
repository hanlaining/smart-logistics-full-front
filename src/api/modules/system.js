import request from "../request";

// 对接规范：baseURL 配置为带 /api 的后端地址；后端统一返回 Result<T>（code/message/data），成功 code=200，取 data 作为业务数据。后端 Controller 路径参考 smart-logistics-back。
// 🎭 Mock 版本的系统管理 API
export const systemApi = {
  // 获取用户列表 - Mock
  async getUserList(params = {}) {
    console.log("🎭 Mock getUserList:", params);
    const result = await request.mock.getSystemUsers(params);
    return result;
  },

  // 获取用户详情 - Mock
  async getUserDetail(id) {
    console.log("🎭 Mock getUserDetail:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const users = await request.mock.getSystemUsers();
    const user = users.data.list.find(u => u.id === id) || users.data.list[0];
    return {
      code: 200,
      message: "获取成功",
      data: user,
    };
  },

  // 创建用户 - Mock（写入持久化存储，保证列表与操作一致）
  async createUser(data) {
    console.log("🎭 Mock createUser:", data);
    const result = await request.mock.createSystemUser(data);
    return result;
  },

  // 更新用户 - Mock（按 id 更新持久化存储，避免不唯一用户被改）
  async updateUser(id, data) {
    console.log("🎭 Mock updateUser:", { id, data });
    const result = await request.mock.updateSystemUser(id, data);
    return result;
  },

  // 删除用户 - Mock（按 id 从持久化存储删除）
  async deleteUser(id) {
    console.log("🎭 Mock deleteUser:", id);
    const result = await request.mock.deleteSystemUser(id);
    return result;
  },

  // 重置用户密码 - Mock
  async resetPassword(id) {
    console.log("🎭 Mock resetPassword:", id);
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      code: 200,
      message: "密码重置成功，新密码：123456",
      data: { newPassword: "123456" },
    };
  },

  // 获取角色列表 - Mock
  async getRoleList() {
    console.log("🎭 Mock getRoleList");
    const result = await request.mock.getRoles();
    return result;
  },

  // 创建角色 - Mock
  async createRole(data) {
    console.log("🎭 Mock createRole:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建角色成功",
      data: {
        id: Date.now(),
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新角色 - Mock
  async updateRole(id, data) {
    console.log("🎭 Mock updateRole:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新角色成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除角色 - Mock
  async deleteRole(id) {
    console.log("🎭 Mock deleteRole:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      code: 200,
      message: "删除角色成功",
      data: null,
    };
  },

  // 获取菜单列表 - Mock
  async getMenuList() {
    console.log("🎭 Mock getMenuList");
    const result = await request.mock.getMenus();
    return result;
  },

  // 创建菜单 - Mock
  async createMenu(data) {
    console.log("🎭 Mock createMenu:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      code: 200,
      message: "创建菜单成功",
      data: {
        id: Date.now(),
        ...data,
        createTime: new Date().toISOString(),
      },
    };
  },

  // 更新菜单 - Mock
  async updateMenu(id, data) {
    console.log("🎭 Mock updateMenu:", { id, data });
    await new Promise((resolve) => setTimeout(resolve, 600));
    return {
      code: 200,
      message: "更新菜单成功",
      data: {
        id,
        ...data,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 删除菜单 - Mock
  async deleteMenu(id) {
    console.log("🎭 Mock deleteMenu:", id);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      code: 200,
      message: "删除菜单成功",
      data: null,
    };
  },

  // 获取操作日志 - Mock
  async getLogList(params = {}) {
    console.log("🎭 Mock getLogList:", params);
    const result = await request.mock.getLogs(params);
    return result;
  },

  // 获取系统配置 - Mock
  async getConfigList() {
    console.log("🎭 Mock getConfigList");
    const result = await request.mock.getConfigs();
    return result;
  },

  // 更新系统配置 - Mock
  async updateConfig(key, value) {
    console.log("🎭 Mock updateConfig:", { key, value });
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      code: 200,
      message: "配置更新成功",
      data: {
        key,
        value,
        updateTime: new Date().toISOString(),
      },
    };
  },
};

// 🚨 命名导出
export const getUserList = systemApi.getUserList;
export const getUserDetail = systemApi.getUserDetail;
export const createUser = systemApi.createUser;
export const updateUser = systemApi.updateUser;
export const deleteUser = systemApi.deleteUser;
export const resetPassword = systemApi.resetPassword;
export const getRoleList = systemApi.getRoleList;
export const createRole = systemApi.createRole;
export const updateRole = systemApi.updateRole;
export const deleteRole = systemApi.deleteRole;
export const getMenuList = systemApi.getMenuList;
export const createMenu = systemApi.createMenu;
export const updateMenu = systemApi.updateMenu;
export const deleteMenu = systemApi.deleteMenu;
export const getLogList = systemApi.getLogList;
export const getConfigList = systemApi.getConfigList;
export const updateConfig = systemApi.updateConfig;

// 也导出原对象
export default systemApi;

// 对接时：改为 request.get/post/put/delete(baseURL 已含 /api)，响应格式见 Result.java，取 res.data。
// TODO: 对接真实后端时，替换为以下代码：
// export const systemApi = {
//   async getUserList(params) {
//     return request.get('/api/system/user', { params })
//   },
//   async getUserDetail(id) {
//     return request.get(`/api/system/user/${id}`)
//   },
//   async createUser(data) {
//     return request.post('/api/system/user', data)
//   },
//   async updateUser(id, data) {
//     return request.put(`/api/system/user/${id}`, data)
//   },
//   async deleteUser(id) {
//     return request.delete(`/api/system/user/${id}`)
//   },
//   async resetPassword(id) {
//     return request.post(`/api/system/user/${id}/reset-password`)
//   },
//   async getRoleList() {
//     return request.get('/api/system/role')
//   },
//   async createRole(data) {
//     return request.post('/api/system/role', data)
//   },
//   async updateRole(id, data) {
//     return request.put(`/api/system/role/${id}`, data)
//   },
//   async deleteRole(id) {
//     return request.delete(`/api/system/role/${id}`)
//   },
//   async getMenuList() {
//     return request.get('/api/system/menu')
//   },
//   async createMenu(data) {
//     return request.post('/api/system/menu', data)
//   },
//   async updateMenu(id, data) {
//     return request.put(`/api/system/menu/${id}`, data)
//   },
//   async deleteMenu(id) {
//     return request.delete(`/api/system/menu/${id}`)
//   },
//   async getLogList(params) {
//     return request.get('/api/system/log', { params })
//   },
//   async getConfigList() {
//     return request.get('/api/system/config')
//   },
//   async updateConfig(key, value) {
//     return request.put(`/api/system/config/${key}`, { value })
//   },
// }
