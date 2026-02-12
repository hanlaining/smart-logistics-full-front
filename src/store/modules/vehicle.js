const state = {
  vehicleList: [],
  currentVehicle: null,
  monitorData: [],
}

const mutations = {
  SET_VEHICLE_LIST(state, list) {
    state.vehicleList = list
  },
  SET_CURRENT_VEHICLE(state, vehicle) {
    state.currentVehicle = vehicle
  },
  SET_MONITOR_DATA(state, data) {
    state.monitorData = data
  },
}

const actions = {
  async fetchVehicleList({ commit }, params) {
    try {
      const { getVehicleList } = await import('@/api/modules/vehicle')
      const res = await getVehicleList(params)
      const data = res.data || res
      commit('SET_VEHICLE_LIST', data.list || [])
      return data
    } catch (error) {
      console.error('获取车辆列表失败:', error)
      throw error
    }
  },
  async fetchVehicleDetail({ commit }, id) {
    try {
      const { getVehicleDetail } = await import('@/api/modules/vehicle')
      const res = await getVehicleDetail(id)
      const data = res.data || res
      commit('SET_CURRENT_VEHICLE', data)
      return data
    } catch (error) {
      console.error('获取车辆详情失败:', error)
      throw error
    }
  },
  async fetchMonitorData({ commit }, params) {
    try {
      const { getVehicleMonitor } = await import('@/api/modules/vehicle')
      const res = await getVehicleMonitor(params)
      const data = res.data || res
      commit('SET_MONITOR_DATA', data)
      return data
    } catch (error) {
      console.error('获取监控数据失败:', error)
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
