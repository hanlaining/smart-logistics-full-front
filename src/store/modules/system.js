const state = {
  userList: [],
  roleList: [],
  menuList: [],
  logList: [],
  configList: [],
}

const mutations = {
  SET_USER_LIST(state, list) {
    state.userList = list
  },
  SET_ROLE_LIST(state, list) {
    state.roleList = list
  },
  SET_MENU_LIST(state, list) {
    state.menuList = list
  },
  SET_LOG_LIST(state, list) {
    state.logList = list
  },
  SET_CONFIG_LIST(state, list) {
    state.configList = list
  },
}

const actions = {
  async fetchUserList({ commit }, params) {
    try {
      const { getUserList } = await import('@/api/modules/system')
      const res = await getUserList(params)
      const data = res.data || res
      commit('SET_USER_LIST', data.list || [])
      return data
    } catch (error) {
      console.error('获取用户列表失败:', error)
      throw error
    }
  },
  async fetchRoleList({ commit }) {
    try {
      const { getRoleList } = await import('@/api/modules/system')
      const res = await getRoleList()
      const data = res.data || res
      commit('SET_ROLE_LIST', Array.isArray(data) ? data : [])
      return data
    } catch (error) {
      console.error('获取角色列表失败:', error)
      throw error
    }
  },
  async fetchMenuList({ commit }) {
    try {
      const { getMenuList } = await import('@/api/modules/system')
      const res = await getMenuList()
      const data = res.data || res
      commit('SET_MENU_LIST', Array.isArray(data) ? data : [])
      return data
    } catch (error) {
      console.error('获取菜单列表失败:', error)
      throw error
    }
  },
  async fetchLogList({ commit }, params) {
    try {
      const { getLogList } = await import('@/api/modules/system')
      const res = await getLogList(params)
      const data = res.data || res
      commit('SET_LOG_LIST', data.list || [])
      return data
    } catch (error) {
      console.error('获取日志列表失败:', error)
      throw error
    }
  },
  async fetchConfigList({ commit }) {
    try {
      const { getConfigList } = await import('@/api/modules/system')
      const res = await getConfigList()
      const data = res.data || res
      commit('SET_CONFIG_LIST', Array.isArray(data) ? data : [])
      return data
    } catch (error) {
      console.error('获取配置列表失败:', error)
      throw error
    }
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
