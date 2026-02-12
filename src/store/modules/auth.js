const state = {
  token: localStorage.getItem("token") || "",
  userInfo: JSON.parse(localStorage.getItem("userInfo") || "{}"),
  roles: JSON.parse(localStorage.getItem("roles") || "[]"),
  routesAdded: false,
};

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token;
    localStorage.setItem("token", token);
  },

  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo;
    localStorage.setItem("userInfo", JSON.stringify(userInfo));
  },

  SET_ROLES(state, roles) {
    state.roles = roles;
    localStorage.setItem("roles", JSON.stringify(roles));
  },

  CLEAR_AUTH(state) {
    state.token = "";
    state.userInfo = {};
    state.roles = [];
    state.routesAdded = false;
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    localStorage.removeItem("roles");
  },

  SET_ROUTES_ADDED(state, value) {
    state.routesAdded = value;
  },
};

const actions = {
  login({ commit }, userInfo) {
    return new Promise((resolve, reject) => {
      // 实际调用登录API
      setTimeout(() => {
        const mockResponse = {
          code: 200,
          data: {
            token: "mock-jwt-token",
            userInfo: {
              id: 1,
              username: userInfo.username,
              name: "管理员",
              avatar: "https://via.placeholder.com/150",
            },
            roles: ["admin"],
          },
        };

        commit("SET_TOKEN", mockResponse.data.token);
        commit("SET_USER_INFO", mockResponse.data.userInfo);
        commit("SET_ROLES", mockResponse.data.roles);
        resolve(mockResponse);
      }, 500);
    });
  },

  logout({ commit }) {
    commit("CLEAR_AUTH");
    return Promise.resolve();
  },

  getUserInfo({ commit }) {
    return new Promise((resolve) => {
      // 获取用户信息
      resolve(state.userInfo);
    });
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
