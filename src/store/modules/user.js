const state = {
  userList: [],
  userTotal: 0,
  currentUser: null,
};

const mutations = {
  SET_USER_LIST(state, list) {
    state.userList = list;
  },

  SET_USER_TOTAL(state, total) {
    state.userTotal = total;
  },

  SET_CURRENT_USER(state, user) {
    state.currentUser = user;
  },
};

const actions = {
  fetchUserList({ commit }, params) {
    return new Promise((resolve) => {
      // 模拟API调用
      setTimeout(() => {
        const mockData = [
          {
            id: 1,
            username: "admin",
            name: "管理员",
            email: "admin@example.com",
            phone: "13800138000",
            role: "admin",
            status: "active",
            createTime: "2024-01-01 10:00:00",
          },
          {
            id: 2,
            username: "operator",
            name: "操作员",
            email: "operator@example.com",
            phone: "13900139000",
            role: "operator",
            status: "active",
            createTime: "2024-01-02 14:30:00",
          },
        ];

        commit("SET_USER_LIST", mockData);
        commit("SET_USER_TOTAL", mockData.length);
        resolve(mockData);
      }, 500);
    });
  },

  updateUser({ commit }, userData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(userData);
      }, 500);
    });
  },

  deleteUser({ commit }, userId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 500);
    });
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
