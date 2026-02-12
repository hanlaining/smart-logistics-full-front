import request from "@/api/request";

/**
 * 用户管理 API
 */

// 获取用户列表
export const getUserList = (params) => {
  return request({
    url: "/api/users",
    method: "get",
    params,
  });
};

// 获取用户详情
export const getUserDetail = (id) => {
  return request({
    url: `/api/users/${id}`,
    method: "get",
  });
};

// 创建用户
export const createUser = (data) => {
  return request({
    url: "/api/users",
    method: "post",
    data,
  });
};

// 更新用户
export const updateUser = (id, data) => {
  return request({
    url: `/api/users/${id}`,
    method: "put",
    data,
  });
};

// 删除用户
export const deleteUser = (id) => {
  return request({
    url: `/api/users/${id}`,
    method: "delete",
  });
};

// 批量删除用户
export const batchDeleteUsers = (ids) => {
  return request({
    url: "/api/users/batch-delete",
    method: "post",
    data: { ids },
  });
};

// 更新用户状态
export const updateUserStatus = (id, status) => {
  return request({
    url: `/api/users/${id}/status`,
    method: "put",
    data: { status },
  });
};

// 分配用户角色
export const assignUserRoles = (id, roles) => {
  return request({
    url: `/api/users/${id}/roles`,
    method: "put",
    data: { roles },
  });
};

// 重置用户密码
export const resetUserPassword = (id) => {
  return request({
    url: `/api/users/${id}/reset-password`,
    method: "post",
  });
};

// 获取用户统计信息
export const getUserStats = () => {
  return request({
    url: "/api/users/stats",
    method: "get",
  });
};

// 导出用户列表
export const exportUsers = (params) => {
  return request({
    url: "/api/users/export",
    method: "get",
    params,
    responseType: "blob",
  });
};

// 导入用户
export const importUsers = (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return request({
    url: "/api/users/import",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// 更新个人资料
export const updateProfile = (data) => {
  return request({
    url: "/api/user/profile",
    method: "put",
    data,
  });
};

// 修改密码
export const changePassword = (data) => {
  return request({
    url: "/api/user/change-password",
    method: "post",
    data,
  });
};

// 获取用户操作日志
export const getOperationLogs = (params) => {
  return request({
    url: "/api/user/operation-logs",
    method: "get",
    params,
  });
};

// 上传头像
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);

  return request({
    url: "/api/user/avatar",
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// 模拟数据API（用于开发环境）
export const mockUsers = {
  // 用户列表模拟数据
  getUserList: (params) => {
    const { page = 1, limit = 10, username, status, role } = params || {};

    const allUsers = [
      {
        id: "001",
        username: "admin",
        name: "超级管理员",
        email: "admin@logistics.com",
        phone: "13800138000",
        role: "admin",
        roleName: "超级管理员",
        department: "技术部",
        position: "系统管理员",
        status: "active",
        statusText: "正常",
        createTime: "2023-01-01",
        lastLogin: "2024-01-15 14:30",
        avatar:
          "https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png",
      },
      {
        id: "002",
        username: "zhangwl",
        name: "张物流",
        email: "zhang@logistics.com",
        phone: "13800138001",
        role: "dispatcher",
        roleName: "调度员",
        department: "物流调度部",
        position: "高级调度员",
        status: "active",
        statusText: "正常",
        createTime: "2023-01-15",
        lastLogin: "2024-01-15 10:20",
        avatar: "",
      },
      {
        id: "003",
        username: "lisc",
        name: "李司机",
        email: "li@logistics.com",
        phone: "13800138002",
        role: "driver",
        roleName: "司机",
        department: "运输部",
        position: "货车司机",
        status: "active",
        statusText: "正常",
        createTime: "2023-02-10",
        lastLogin: "2024-01-14 16:45",
        avatar: "",
      },
      {
        id: "004",
        username: "wangyy",
        name: "王运营",
        email: "wang@logistics.com",
        phone: "13800138003",
        role: "operator",
        roleName: "操作员",
        department: "运营部",
        position: "运营专员",
        status: "active",
        statusText: "正常",
        createTime: "2023-03-05",
        lastLogin: "2024-01-14 09:15",
        avatar: "",
      },
      {
        id: "005",
        username: "zhaock",
        name: "赵仓库",
        email: "zhao@logistics.com",
        phone: "13800138004",
        role: "warehouse",
        roleName: "仓管员",
        department: "仓储部",
        position: "仓库管理员",
        status: "active",
        statusText: "正常",
        createTime: "2023-03-20",
        lastLogin: "2024-01-13 15:30",
        avatar: "",
      },
      {
        id: "006",
        username: "qianjd",
        name: "钱接待",
        email: "qian@logistics.com",
        phone: "13800138005",
        role: "reception",
        roleName: "接待员",
        department: "客服部",
        position: "客服专员",
        status: "inactive",
        statusText: "停用",
        createTime: "2023-04-01",
        lastLogin: "2023-12-30 11:20",
        avatar: "",
      },
      {
        id: "007",
        username: "sunfn",
        name: "孙财务",
        email: "sun@logistics.com",
        phone: "13800138006",
        role: "finance",
        roleName: "财务",
        department: "财务部",
        position: "会计",
        status: "active",
        statusText: "正常",
        createTime: "2023-04-15",
        lastLogin: "2024-01-12 14:10",
        avatar: "",
      },
      {
        id: "008",
        username: "lizk",
        name: "李主管",
        email: "lizk@logistics.com",
        phone: "13800138007",
        role: "manager",
        roleName: "经理",
        department: "物流部",
        position: "物流经理",
        status: "active",
        statusText: "正常",
        createTime: "2023-05-10",
        lastLogin: "2024-01-11 16:30",
        avatar: "",
      },
    ];

    // 根据条件过滤
    let filteredUsers = [...allUsers];

    if (username) {
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.username.includes(username) || user.name.includes(username),
      );
    }

    if (status) {
      filteredUsers = filteredUsers.filter((user) => user.status === status);
    }

    if (role) {
      filteredUsers = filteredUsers.filter((user) => user.role === role);
    }

    // 分页
    const start = (page - 1) * limit;
    const end = start + limit;
    const pageUsers = filteredUsers.slice(start, end);

    return Promise.resolve({
      code: 200,
      message: "success",
      data: {
        list: pageUsers,
        total: filteredUsers.length,
        page,
        limit,
      },
    });
  },

  // 用户统计模拟数据
  getUserStats: () => {
    return Promise.resolve({
      code: 200,
      message: "success",
      data: {
        total: 156,
        todayActive: 42,
        weekActive: 89,
        roleDistribution: [
          { name: "管理员", value: 3 },
          { name: "调度员", value: 15 },
          { name: "司机", value: 68 },
          { name: "操作员", value: 35 },
          { name: "仓管员", value: 20 },
          { name: "其他", value: 15 },
        ],
        departmentDistribution: [
          { name: "物流部", value: 45 },
          { name: "运输部", value: 68 },
          { name: "仓储部", value: 20 },
          { name: "运营部", value: 15 },
          { name: "客服部", value: 8 },
        ],
        loginStats: {
          today: 156,
          yesterday: 142,
          week: 987,
          month: 3521,
        },
      },
    });
  },

  // 更新个人资料模拟
  updateProfile: (data) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          message: "个人资料更新成功",
          data: data,
        });
      }, 500);
    });
  },

  // 修改密码模拟
  changePassword: (data) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          message: "密码修改成功",
          data: null,
        });
      }, 500);
    });
  },
};
