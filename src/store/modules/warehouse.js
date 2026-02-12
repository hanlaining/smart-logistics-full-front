const state = {
  warehouseList: [],
  currentWarehouse: null,
  inventoryList: [],
  inOutRecords: [],
}

const mutations = {
  SET_WAREHOUSE_LIST(state, list) {
    state.warehouseList = list
  },
  SET_CURRENT_WAREHOUSE(state, warehouse) {
    state.currentWarehouse = warehouse
  },
  SET_INVENTORY_LIST(state, list) {
    state.inventoryList = list
  },
  SET_IN_OUT_RECORDS(state, records) {
    state.inOutRecords = records
  },
}

const actions = {
  async fetchWarehouseList({ commit }, params) {
    try {
      const { getWarehouseList } = await import('@/api/modules/warehouse')
      const res = await getWarehouseList(params)
      const data = res.data || res
      commit('SET_WAREHOUSE_LIST', data.list || [])
      return data
    } catch (error) {
      console.error('获取仓库列表失败:', error)
      throw error
    }
  },
  async fetchInventoryList({ commit }, params) {
    try {
      const { getInventoryList } = await import('@/api/modules/warehouse')
      const res = await getInventoryList(params)
      const data = res.data || res
      commit('SET_INVENTORY_LIST', data.list || [])
      return data
    } catch (error) {
      console.error('获取库存列表失败:', error)
      throw error
    }
  },
  async fetchInOutRecords({ commit }, params) {
    try {
      const { getInOutRecords } = await import('@/api/modules/warehouse')
      const res = await getInOutRecords(params)
      const data = res.data || res
      commit('SET_IN_OUT_RECORDS', data.list || [])
      return data
    } catch (error) {
      console.error('获取出入库记录失败:', error)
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
