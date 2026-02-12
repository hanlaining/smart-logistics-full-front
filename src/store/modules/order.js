const state = {
  orderList: [],
  orderTotal: 0,
  currentOrder: null,
  orderStatusOptions: [
    { label: "待处理", value: "pending", color: "#909399" },
    { label: "已接单", value: "accepted", color: "#409EFF" },
    { label: "配送中", value: "delivering", color: "#E6A23C" },
    { label: "已完成", value: "completed", color: "#67C23A" },
    { label: "已取消", value: "cancelled", color: "#F56C6C" },
  ],
};

const mutations = {
  SET_ORDER_LIST(state, list) {
    state.orderList = list;
  },

  SET_ORDER_TOTAL(state, total) {
    state.orderTotal = total;
  },

  SET_CURRENT_ORDER(state, order) {
    state.currentOrder = order;
  },

  UPDATE_ORDER_STATUS(state, { orderId, status }) {
    const order = state.orderList.find((o) => o.id === orderId);
    if (order) {
      order.status = status;
    }
  },
};

const actions = {
  fetchOrders({ commit }, params) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData = [
          {
            id: 1,
            orderNo: "ORD202401150001",
            customerName: "张三",
            customerPhone: "13800138000",
            address: "北京市海淀区中关村大街1号",
            goods: "电子产品",
            amount: 1200.5,
            status: "pending",
            createTime: "2024-01-15 09:30:25",
            estimateTime: "2024-01-15 18:00:00",
          },
        ];

        commit("SET_ORDER_LIST", mockData);
        commit("SET_ORDER_TOTAL", mockData.length);
        resolve({ list: mockData, total: mockData.length });
      }, 500);
    });
  },

  fetchOrderDetail({ commit }, orderId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const order = {
          id: orderId,
          orderNo: "ORD202401150001",
          customerName: "张三",
          customerPhone: "13800138000",
          address: "北京市海淀区中关村大街1号",
          goods: "电子产品",
          goodsType: "电子产品",
          weight: 5.2,
          volume: 0.3,
          amount: 1200.5,
          status: "pending",
          createTime: "2024-01-15 09:30:25",
          estimateTime: "2024-01-15 18:00:00",
          deliveryMan: "李师傅",
          deliveryPhone: "13900139001",
          trackNumber: "SF123456789",
          remark: "请小心轻放",
        };

        commit("SET_CURRENT_ORDER", order);
        resolve(order);
      }, 500);
    });
  },

  createOrder({ commit }, orderData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newOrder = {
          id: Date.now(),
          createTime: new Date().toISOString().replace("T", " ").substr(0, 19),
          status: "pending",
          ...orderData,
        };
        resolve(newOrder);
      }, 500);
    });
  },

  updateOrder({ commit }, orderData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(orderData);
      }, 500);
    });
  },

  deleteOrder({ commit }, orderId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 500);
    });
  },

  updateOrderStatus({ commit }, { orderId, status }) {
    return new Promise((resolve) => {
      setTimeout(() => {
        commit("UPDATE_ORDER_STATUS", { orderId, status });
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
