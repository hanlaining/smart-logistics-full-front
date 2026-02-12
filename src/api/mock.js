// 模拟数据生成器
class MockData {
  // 模拟用户数据
  static users = [
    {
      id: 1,
      username: "admin",
      password: "123456",
      role: "admin",
      name: "管理员",
      avatar: "",
    },
    {
      id: 2,
      username: "dispatcher",
      password: "123456",
      role: "dispatcher",
      name: "调度员张伟",
      avatar: "",
    },
    {
      id: 3,
      username: "courier",
      password: "123456",
      role: "courier",
      name: "配送员李明",
      avatar: "",
    },
    {
      id: 4,
      username: "viewer",
      password: "123456",
      role: "viewer",
      name: "观察员王芳",
      avatar: "",
    },
  ];

  // 模拟订单数据
  static generateOrders(count = 50) {
    const statusList = [
      "pending",
      "assigned",
      "picking",
      "delivering",
      "delivered",
      "cancelled",
    ];
    const cities = [
      "北京",
      "上海",
      "广州",
      "深圳",
      "杭州",
      "成都",
      "武汉",
      "南京",
    ];
    const vehicles = [
      "沪A12345",
      "京B67890",
      "粤C54321",
      "浙D98765",
      "川E12345",
    ];

    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      orderNo: `ORD${Date.now()}${i}`,
      customer: `客户${i + 1}`,
      phone: `138${String(Math.random()).substr(2, 8)}`,
      address: `${cities[i % cities.length]}市某区某路${i + 1}号`,
      amount: Math.floor(Math.random() * 1000) + 100,
      status: statusList[Math.floor(Math.random() * statusList.length)],
      vehicle: vehicles[Math.floor(Math.random() * vehicles.length)],
      createTime: new Date(
        Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
      ).toISOString(),
      estimatedTime: new Date(
        Date.now() + Math.random() * 24 * 60 * 60 * 1000,
      ).toISOString(),
      deliveryTime: Math.random() > 0.7 ? new Date().toISOString() : null,
    }));
  }

  // 模拟车辆数据
  static generateVehicles(count = 20) {
    const statusList = ["online", "offline", "busy", "maintenance"];
    const types = ["truck", "van", "motorcycle", "electric", "refrigerated", "express"];
    const typeNames = { truck: "小型货车", van: "厢式", motorcycle: "摩托车", electric: "电动三轮", refrigerated: "冷藏", express: "快递" };
    return Array.from({ length: count }, (_, i) => {
      const typeVal = types[Math.floor(Math.random() * types.length)];
      return {
      id: i + 1,
      licensePlate: `车牌${String.fromCharCode(65 + (i % 26))}${1000 + i}`,
      driver: `司机${i + 1}`,
      phone: `139${String(Math.random()).substr(2, 8)}`,
      type: typeVal,
      vehicleType: typeNames[typeVal] || typeVal,
      status: statusList[Math.floor(Math.random() * statusList.length)],
      capacity: Math.floor(Math.random() * 1000) + 500,
      maxLoadKg: Math.floor(Math.random() * 2000) + 500,
      maxVolumeM3: Math.floor(Math.random() * 20) + 5,
      lastMaintenanceTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " "),
      currentLocation: [
        116.397428 + Math.random() * 0.1,
        39.90923 + Math.random() * 0.1,
      ],
      speed: Math.floor(Math.random() * 80) + 20,
      temperature:
        Math.random() > 0.8 ? Math.floor(Math.random() * 10) + 2 : null,
    };
    });
  }

  // 模拟统计数据
  static generateStats() {
    return {
      todayOrders: Math.floor(Math.random() * 500) + 800,
      activeVehicles: Math.floor(Math.random() * 50) + 100,
      onTimeRate: Math.floor(Math.random() * 10) + 90,
      totalRevenue: Math.floor(Math.random() * 100000) + 50000,
      warningCount: Math.floor(Math.random() * 20) + 5,
    };
  }

  // 模拟图表数据
  static generateChartData(type = "orders") {
    const now = new Date();
    const labels = [];

    if (type === "orders") {
      // 24小时订单趋势
      for (let i = 0; i < 24; i++) {
        labels.push(`${i.toString().padStart(2, "0")}:00`);
      }

      return {
        labels,
        datasets: [
          {
            label: "订单量",
            data: labels.map(() => Math.floor(Math.random() * 200) + 50),
            color: "#409EFF",
          },
          {
            label: "完成量",
            data: labels.map(() => Math.floor(Math.random() * 180) + 40),
            color: "#67C23A",
          },
        ],
      };
    }

    if (type === "cities") {
      // 城市分布
      const cities = [
        "北京",
        "上海",
        "广州",
        "深圳",
        "杭州",
        "成都",
        "武汉",
        "南京",
      ];
      return {
        labels: cities,
        datasets: [
          {
            label: "订单量",
            data: cities.map(() => Math.floor(Math.random() * 500) + 100),
            color: "#E6A23C",
          },
        ],
      };
    }

    if (type === "efficiency") {
      // 效率趋势
      const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
      return {
        labels: days,
        datasets: [
          {
            label: "配送效率",
            data: days.map(() => Math.floor(Math.random() * 15) + 85),
            color: "#F56C6C",
          },
        ],
      };
    }
  }

  // 模拟仓库数据
  static generateWarehouses(count = 10) {
    const cities = ["北京", "上海", "广州", "深圳", "杭州", "成都", "武汉", "南京", "西安", "重庆"];
    const statusList = ["normal", "full", "maintenance"];
    
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: `${cities[i % cities.length]}物流中心`,
      code: `WH${String(i + 1).padStart(3, "0")}`,
      city: cities[i % cities.length],
      address: `${cities[i % cities.length]}市某区某路${i + 1}号`,
      manager: `管理员${i + 1}`,
      phone: `138${String(Math.random()).substr(2, 8)}`,
      capacity: Math.floor(Math.random() * 50000) + 10000,
      used: Math.floor(Math.random() * 30000) + 5000,
      status: statusList[Math.floor(Math.random() * statusList.length)],
      longitude: 116.397428 + Math.random() * 0.5,
      latitude: 39.90923 + Math.random() * 0.5,
      createTime: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    }));
  }

  // 模拟库存数据
  static generateInventory(warehouseId = null) {
    const goodsTypes = ["电子产品", "服装", "食品", "日用品", "图书", "家具", "生鲜", "药品"];
    
    return Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      warehouseId: warehouseId || Math.floor(Math.random() * 10) + 1,
      warehouseName: `仓库${warehouseId || Math.floor(Math.random() * 10) + 1}`,
      goodsName: `${goodsTypes[i % goodsTypes.length]}${i + 1}`,
      goodsCode: `GOODS${String(i + 1).padStart(6, "0")}`,
      category: goodsTypes[i % goodsTypes.length],
      quantity: Math.floor(Math.random() * 1000) + 100,
      unit: "件",
      price: Math.floor(Math.random() * 500) + 50,
      totalValue: 0,
      location: `A${Math.floor(Math.random() * 10) + 1}-${Math.floor(Math.random() * 20) + 1}`,
      updateTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    })).map(item => ({
      ...item,
      totalValue: item.quantity * item.price,
    }));
  }

  // 模拟出入库记录
  static generateInOutRecords(count = 50) {
    const types = ["in", "out"];
    const statusList = ["pending", "completed", "cancelled"];
    
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      recordNo: `${types[Math.floor(Math.random() * 2)] === "in" ? "IN" : "OUT"}${Date.now()}${i}`,
      type: types[Math.floor(Math.random() * 2)],
      warehouseId: Math.floor(Math.random() * 10) + 1,
      warehouseName: `仓库${Math.floor(Math.random() * 10) + 1}`,
      goodsName: `货物${i + 1}`,
      quantity: Math.floor(Math.random() * 500) + 50,
      operator: `操作员${Math.floor(Math.random() * 5) + 1}`,
      status: statusList[Math.floor(Math.random() * statusList.length)],
      remark: `备注信息${i + 1}`,
      createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    }));
  }

  // 模拟系统用户数据（roleName 与 role 一致，避免不唯一）
  static generateSystemUsers(count = 20) {
    const roles = ["admin", "dispatcher", "courier", "viewer"];
    const roleNames = { admin: "管理员", dispatcher: "调度员", courier: "配送员", viewer: "观察员" };
    const statusList = ["active", "inactive", "locked"];
    return Array.from({ length: count }, (_, i) => {
      const role = roles[Math.floor(Math.random() * roles.length)];
      return {
        id: i + 1,
        username: `user${i + 1}`,
        realName: `用户${i + 1}`,
        phone: `138${String(Math.random()).substr(2, 8)}`,
        email: `user${i + 1}@example.com`,
        role,
        roleName: roleNames[role],
        status: statusList[Math.floor(Math.random() * statusList.length)],
        lastLoginTime: Math.random() > 0.5 ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString() : null,
        createTime: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      };
    });
  }

  // 模拟角色数据
  static generateRoles() {
    return [
      { id: 1, name: "admin", nameCn: "管理员", description: "系统管理员，拥有所有权限", permissions: ["all"] },
      { id: 2, name: "dispatcher", nameCn: "调度员", description: "负责订单调度和配送管理", permissions: ["order:manage", "dispatch:manage", "vehicle:view"] },
      { id: 3, name: "courier", nameCn: "配送员", description: "负责订单配送", permissions: ["order:view", "order:update"] },
      { id: 4, name: "viewer", nameCn: "观察员", description: "只能查看数据", permissions: ["order:view", "dashboard:view"] },
    ];
  }

  // 模拟菜单数据
  static generateMenus() {
    return [
      { id: 1, name: "dashboard", title: "数据大屏", icon: "📊", path: "/dashboard", parentId: 0, sort: 1 },
      { id: 2, name: "order", title: "订单管理", icon: "📋", path: "/order", parentId: 0, sort: 2 },
      { id: 3, name: "order-list", title: "订单列表", icon: "", path: "/order/list", parentId: 2, sort: 1 },
      { id: 4, name: "dispatch", title: "配送调度", icon: "🚚", path: "/dispatch", parentId: 0, sort: 3 },
      { id: 5, name: "map", title: "物流地图", icon: "🗺️", path: "/map", parentId: 0, sort: 4 },
      { id: 6, name: "vehicle", title: "车辆管理", icon: "🚛", path: "/vehicle", parentId: 0, sort: 5 },
      { id: 7, name: "warehouse", title: "仓库管理", icon: "🏭", path: "/warehouse", parentId: 0, sort: 6 },
      { id: 8, name: "system", title: "系统管理", icon: "⚙️", path: "/system", parentId: 0, sort: 7 },
    ];
  }

  // 模拟操作日志
  static generateLogs(count = 100) {
    const actions = ["create", "update", "delete", "login", "logout", "export", "import"];
    const modules = ["order", "vehicle", "warehouse", "user", "system"];
    
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      operator: `用户${Math.floor(Math.random() * 20) + 1}`,
      module: modules[Math.floor(Math.random() * modules.length)],
      action: actions[Math.floor(Math.random() * actions.length)],
      content: `执行了${actions[Math.floor(Math.random() * actions.length)]}操作`,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      status: Math.random() > 0.1 ? "success" : "failed",
      createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    }));
  }

  // 模拟系统配置
  static generateConfigs() {
    return [
      { id: 1, key: "system.name", value: "智能物流配送系统", description: "系统名称", type: "string" },
      { id: 2, key: "system.version", value: "1.0.0", description: "系统版本", type: "string" },
      { id: 3, key: "order.autoDispatch", value: "true", description: "自动调度", type: "boolean" },
      { id: 4, key: "order.timeout", value: "24", description: "订单超时时间(小时)", type: "number" },
      { id: 5, key: "vehicle.maxSpeed", value: "80", description: "车辆最大速度(km/h)", type: "number" },
      { id: 6, key: "warehouse.maxCapacity", value: "50000", description: "仓库最大容量", type: "number" },
    ];
  }

  // 模拟维保记录
  static generateMaintenanceRecords(vehicleId = null, count = 30) {
    const types = ["日常保养", "故障维修", "年检", "更换零件"];
    const statusList = ["pending", "processing", "completed"];
    
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      vehicleId: vehicleId || Math.floor(Math.random() * 20) + 1,
      vehiclePlate: `车牌${vehicleId || Math.floor(Math.random() * 20) + 1}`,
      type: types[Math.floor(Math.random() * types.length)],
      description: `维保描述${i + 1}`,
      cost: Math.floor(Math.random() * 5000) + 500,
      operator: `维修员${Math.floor(Math.random() * 5) + 1}`,
      status: statusList[Math.floor(Math.random() * statusList.length)],
      startTime: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      endTime: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString() : null,
      createTime: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
    }));
  }
}

// 模拟 API 响应
export const mockApi = {
  // 模拟延迟
  delay: (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms)),

  // 登录接口
  login: async (username, password) => {
    await mockApi.delay(800);

    const user = MockData.users.find(
      (u) => u.username === username && u.password === password,
    );

    if (!user) {
      throw new Error("用户名或密码错误");
    }

    return {
      code: 200,
      message: "登录成功",
      data: {
        token: `mock-jwt-token-${Date.now()}`,
        userInfo: {
          id: user.id,
          username: user.username,
          role: user.role,
          name: user.name,
          avatar: user.avatar,
        },
      },
    };
  },

  // 获取用户信息
  getUserInfo: async () => {
    await mockApi.delay(300);

    // 从 localStorage 获取 token 模拟
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("未登录");
    }

    // 解析 token 获取用户信息
    const tokenParts = token.split("-");
    const userId = parseInt(tokenParts[tokenParts.length - 2]) || 1;

    const user =
      MockData.users.find((u) => u.id === userId) || MockData.users[0];

    return {
      code: 200,
      message: "获取成功",
      data: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        avatar: user.avatar,
      },
    };
  },

  // 获取订单列表
  getOrders: async (params = {}) => {
    await mockApi.delay(600);

    const { page = 1, pageSize = 10, status, keyword } = params;
    let orders = MockData.generateOrders(100);

    // 过滤
    if (status) {
      orders = orders.filter((order) => order.status === status);
    }

    if (keyword) {
      orders = orders.filter(
        (order) =>
          order.orderNo.includes(keyword) ||
          order.customer.includes(keyword) ||
          order.phone.includes(keyword),
      );
    }

    // 分页
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginatedOrders = orders.slice(start, end);

    return {
      code: 200,
      message: "获取成功",
      data: {
        list: paginatedOrders,
        total: orders.length,
        page,
        pageSize,
        totalPages: Math.ceil(orders.length / pageSize),
      },
    };
  },

  // 获取订单详情
  getOrderDetail: async (id) => {
    await mockApi.delay(400);

    const orders = MockData.generateOrders(1);
    const order = { ...orders[0], id };

    // 添加更多详情信息
    order.tracking = [
      {
        time: new Date(Date.now() - 3600000).toISOString(),
        action: "已发货",
        location: "北京仓库",
      },
      {
        time: new Date(Date.now() - 1800000).toISOString(),
        action: "运输中",
        location: "京沪高速",
      },
      {
        time: new Date().toISOString(),
        action: "配送中",
        location: "上海配送站",
      },
    ];

    order.items = [
      { name: "电子产品", quantity: 2, weight: 5, value: 2000 },
      { name: "服装", quantity: 10, weight: 3, value: 1500 },
      { name: "食品", quantity: 5, weight: 2, value: 800 },
    ];

    return {
      code: 200,
      message: "获取成功",
      data: order,
    };
  },

  // 获取车辆列表（支持分页与筛选）
  getVehicles: async (params = {}) => {
    await mockApi.delay(500);

    const { status, type, licensePlate, page = 1, pageSize = 10 } = params;
    let vehicles = MockData.generateVehicles(25);

    if (status) {
      vehicles = vehicles.filter((vehicle) => vehicle.status === status);
    }
    if (type) {
      vehicles = vehicles.filter((vehicle) => vehicle.type === type);
    }
    if (licensePlate) {
      vehicles = vehicles.filter((v) =>
        (v.licensePlate || "").toString().includes(licensePlate)
      );
    }

    const total = vehicles.length;
    const start = (page - 1) * pageSize;
    const list = vehicles.slice(start, start + pageSize);

    return {
      code: 200,
      message: "获取成功",
      data: { list, total, page, pageSize },
    };
  },

  // 获取统计数据
  getDashboardStats: async () => {
    await mockApi.delay(300);

    return {
      code: 200,
      message: "获取成功",
      data: MockData.generateStats(),
    };
  },

  // 获取图表数据
  getChartData: async (type) => {
    await mockApi.delay(400);

    return {
      code: 200,
      message: "获取成功",
      data: MockData.generateChartData(type),
    };
  },

  // 获取预警列表
  getWarnings: async () => {
    await mockApi.delay(500);

    const warnings = [
      {
        id: 1,
        type: "timeout",
        level: "high",
        vehicle: "沪A12345",
        location: "上海市浦东新区",
        description: "配送时间超过预计1小时",
        time: new Date().toISOString(),
        status: "unhandled",
      },
      {
        id: 2,
        type: "vehicle",
        level: "medium",
        vehicle: "京B67890",
        location: "北京市朝阳区",
        description: "车辆GPS信号丢失",
        time: new Date(Date.now() - 3600000).toISOString(),
        status: "handling",
      },
      {
        id: 3,
        type: "temperature",
        level: "low",
        vehicle: "粤C54321",
        location: "广州市天河区",
        description: "货物温度异常",
        time: new Date(Date.now() - 7200000).toISOString(),
        status: "resolved",
      },
    ];

    return {
      code: 200,
      message: "获取成功",
      data: warnings,
    };
  },

  // 模拟 WebSocket 数据
  getRealtimeData: () => {
    // 返回一个可以订阅的模拟数据流
    return {
      subscribe: (callback) => {
        const interval = setInterval(() => {
          const data = {
            type: "vehicle_update",
            data: {
              vehicleId: Math.floor(Math.random() * 20) + 1,
              location: [
                116.397428 + Math.random() * 0.1,
                39.90923 + Math.random() * 0.1,
              ],
              speed: Math.floor(Math.random() * 80) + 20,
              status: Math.random() > 0.9 ? "warning" : "normal",
              timestamp: new Date().toISOString(),
            },
          };
          callback(data);
        }, 3000);

        // 返回取消订阅函数
        return () => clearInterval(interval);
      },
    };
  },

  // 获取仓库列表
  getWarehouses: async (params = {}) => {
    await mockApi.delay(500);
    const warehouses = MockData.generateWarehouses();
    return {
      code: 200,
      message: "获取成功",
      data: { list: warehouses, total: warehouses.length },
    };
  },

  // 获取库存列表
  getInventory: async (params = {}) => {
    await mockApi.delay(500);
    const inventory = MockData.generateInventory(params.warehouseId);
    return {
      code: 200,
      message: "获取成功",
      data: { list: inventory, total: inventory.length },
    };
  },

  // 获取出入库记录（支持筛选与分页）
  getInOutRecords: async (params = {}) => {
    await mockApi.delay(500);
    const { type, warehouseId, status, recordNo, page = 1, pageSize = 10 } = params;
    let records = MockData.generateInOutRecords(50);
    if (type) records = records.filter((r) => r.type === type);
    if (warehouseId) records = records.filter((r) => String(r.warehouseId) === String(warehouseId));
    if (status) records = records.filter((r) => r.status === status);
    if (recordNo) records = records.filter((r) => (r.recordNo || "").toString().includes(recordNo));
    const total = records.length;
    const start = (page - 1) * pageSize;
    const list = records.slice(start, start + pageSize);
    return {
      code: 200,
      message: "获取成功",
      data: { list, total, page, pageSize },
    };
  },

  // 系统用户持久化存储（按 id 唯一，避免启用/禁用等操作“改错人”）
  _systemUsersStore: null,

  getSystemUsers: async (params = {}) => {
    await mockApi.delay(500);
    if (!mockApi._systemUsersStore) {
      mockApi._systemUsersStore = MockData.generateSystemUsers(20);
    }
    const { username, role, page = 1, pageSize = 10 } = params;
    let users = [...mockApi._systemUsersStore];
    if (username) users = users.filter((u) => (u.username || "").includes(username));
    if (role) users = users.filter((u) => u.role === role);
    const total = users.length;
    const start = (page - 1) * pageSize;
    const list = users.slice(start, start + pageSize);
    return {
      code: 200,
      message: "获取成功",
      data: { list, total, page, pageSize },
    };
  },

  updateSystemUser: async (id, data) => {
    await mockApi.delay(300);
    if (!mockApi._systemUsersStore) mockApi._systemUsersStore = MockData.generateSystemUsers(20);
    const roleNames = { admin: "管理员", dispatcher: "调度员", courier: "配送员", viewer: "观察员" };
    const idx = mockApi._systemUsersStore.findIndex((u) => u.id === id);
    if (idx === -1) return { code: 404, message: "用户不存在" };
    const next = { ...mockApi._systemUsersStore[idx], ...data, id };
    if (next.role && !next.roleName) next.roleName = roleNames[next.role] || next.role;
    mockApi._systemUsersStore[idx] = next;
    return { code: 200, message: "更新成功", data: next };
  },

  createSystemUser: async (data) => {
    await mockApi.delay(300);
    if (!mockApi._systemUsersStore) mockApi._systemUsersStore = MockData.generateSystemUsers(20);
    const roleNames = { admin: "管理员", dispatcher: "调度员", courier: "配送员", viewer: "观察员" };
    const maxId = Math.max(0, ...mockApi._systemUsersStore.map((u) => u.id));
    const newUser = {
      id: maxId + 1,
      ...data,
      roleName: roleNames[data.role] || data.role,
      createTime: new Date().toISOString(),
    };
    mockApi._systemUsersStore.push(newUser);
    return { code: 200, message: "创建成功", data: newUser };
  },

  deleteSystemUser: async (id) => {
    await mockApi.delay(300);
    if (!mockApi._systemUsersStore) mockApi._systemUsersStore = MockData.generateSystemUsers(20);
    mockApi._systemUsersStore = mockApi._systemUsersStore.filter((u) => u.id !== id);
    return { code: 200, message: "删除成功" };
  },

  // 获取角色列表
  getRoles: async () => {
    await mockApi.delay(300);
    const roles = MockData.generateRoles();
    return {
      code: 200,
      message: "获取成功",
      data: roles,
    };
  },

  // 获取菜单列表
  getMenus: async () => {
    await mockApi.delay(300);
    const menus = MockData.generateMenus();
    return {
      code: 200,
      message: "获取成功",
      data: menus,
    };
  },

  // 获取操作日志（支持分页与筛选）
  getLogs: async (params = {}) => {
    await mockApi.delay(500);
    const { operator, module, action, status, page = 1, pageSize = 10 } = params;
    let logs = MockData.generateLogs(100);

    if (operator) {
      logs = logs.filter((log) => (log.operator || "").includes(operator));
    }
    if (module) {
      logs = logs.filter((log) => log.module === module);
    }
    if (action) {
      logs = logs.filter((log) => log.action === action);
    }
    if (status) {
      logs = logs.filter((log) => log.status === status);
    }

    const total = logs.length;
    const start = (page - 1) * pageSize;
    const list = logs.slice(start, start + pageSize);

    return {
      code: 200,
      message: "获取成功",
      data: { list, total, page, pageSize },
    };
  },

  // 获取系统配置
  getConfigs: async () => {
    await mockApi.delay(300);
    const configs = MockData.generateConfigs();
    return {
      code: 200,
      message: "获取成功",
      data: configs,
    };
  },

  // 获取维保记录（支持分页与筛选）
  getMaintenanceRecords: async (params = {}) => {
    await mockApi.delay(500);
    const { vehicleId, vehiclePlate, type, status, page = 1, pageSize = 10 } = params;
    let records = MockData.generateMaintenanceRecords(vehicleId, 30);

    if (vehiclePlate) {
      records = records.filter((r) => (r.vehiclePlate || "").includes(vehiclePlate));
    }
    if (type) {
      records = records.filter((r) => r.type === type);
    }
    if (status) {
      records = records.filter((r) => r.status === status);
    }

    const total = records.length;
    const start = (page - 1) * pageSize;
    const list = records.slice(start, start + pageSize);

    return {
      code: 200,
      message: "获取成功",
      data: { list, total, page, pageSize },
    };
  },

  // 获取车辆监控数据
  getVehicleMonitor: async (params = {}) => {
    await mockApi.delay(500);
    const vehicles = MockData.generateVehicles(20);
    const monitorData = vehicles.map(v => ({
      ...v,
      online: v.status === "online",
      lastUpdate: new Date().toISOString(),
    }));
    return {
      code: 200,
      message: "获取成功",
      data: monitorData,
    };
  },

  // 获取车辆分布数据（用于地图）
  getVehicleDistribution: async () => {
    await mockApi.delay(500);
    const vehicles = MockData.generateVehicles(30);
    return {
      code: 200,
      message: "获取成功",
      data: vehicles.map(v => ({
        id: v.id,
        plate: v.licensePlate,
        location: v.currentLocation,
        status: v.status,
        driver: v.driver,
      })),
    };
  },

  // 获取热力图数据
  getHeatmapData: async () => {
    await mockApi.delay(500);
    const points = Array.from({ length: 100 }, () => ({
      lng: 116.397428 + (Math.random() - 0.5) * 0.5,
      lat: 39.90923 + (Math.random() - 0.5) * 0.5,
      count: Math.floor(Math.random() * 100) + 1,
    }));
    return {
      code: 200,
      message: "获取成功",
      data: points,
    };
  },
};

export default MockData;
