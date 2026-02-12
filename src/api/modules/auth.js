import request from "../request";

// 🎭 Mock 版本的用户认证 API
export const authApi = {
  // 用户注册 - Mock
  async register(data) {
    console.log("🎭 Mock register:", data);
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      code: 200,
      message: "注册成功",
      data: {
        id: Date.now(),
        username: data.username,
        email: data.email,
        role: "user",
      },
    };
  },

  // 用户登录 - Mock
  async login(data) {
    console.log("🎭 Mock login:", data);
    const result = await request.mock.login(data.username, data.password);
    return result;
  },

  // 获取用户信息 - Mock
  async getUserInfo() {
    console.log("🎭 Mock getUserInfo");
    const result = await request.mock.getUserInfo();
    return result;
  },

  // 退出登录 - Mock
  async logout() {
    console.log("🎭 Mock logout");
    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      code: 200,
      message: "退出成功",
      data: null,
    };
  },

  // 刷新token - Mock
  async refreshToken(refreshToken) {
    console.log("🎭 Mock refreshToken");
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      code: 200,
      message: "刷新成功",
      data: {
        token: `mock-jwt-token-refreshed-${Date.now()}`,
        refreshToken: `mock-refresh-token-${Date.now()}`,
      },
    };
  },

  // 修改密码 - Mock
  async changePassword(data) {
    console.log("🎭 Mock changePassword:", data);
    await new Promise((resolve) => setTimeout(resolve, 600));

    return {
      code: 200,
      message: "密码修改成功",
      data: null,
    };
  },

  // 发送验证码 - Mock
  async sendVerificationCode(email) {
    console.log("🎭 Mock sendVerificationCode:", email);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "验证码已发送",
      data: {
        code: "123456",
        expiresIn: 300,
      },
    };
  },

  // 重置密码 - Mock
  async resetPassword(data) {
    console.log("🎭 Mock resetPassword:", data);
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      code: 200,
      message: "密码重置成功",
      data: null,
    };
  },

  // 验证邮箱 - Mock
  async verifyEmail(token) {
    console.log("🎭 Mock verifyEmail:", token);
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      code: 200,
      message: "邮箱验证成功",
      data: null,
    };
  },
};

// 命名导出
export const register = authApi.register;
export const login = authApi.login;
export const getUserInfo = authApi.getUserInfo;
export const logout = authApi.logout;
export const refreshToken = authApi.refreshToken;
export const changePassword = authApi.changePassword;
export const sendVerificationCode = authApi.sendVerificationCode;
export const resetPassword = authApi.resetPassword;
export const verifyEmail = authApi.verifyEmail;

export default authApi;
