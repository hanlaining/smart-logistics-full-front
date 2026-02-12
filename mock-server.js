const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const WebSocket = require("ws");

const app = express();
const PORT = 3001;
const SECRET_KEY = "smart-logistics-secret-key";

app.use(cors());
app.use(express.json());

// 模拟用户数据
const users = [
  {
    id: 1,
    username: "admin",
    password: "admin123",
    name: "管理员",
    roles: ["admin"],
    avatar: "https://via.placeholder.com/150",
  },
  {
    id: 2,
    username: "operator",
    password: "operator123",
    name: "操作员",
    roles: ["operator"],
    avatar: "https://via.placeholder.com/150",
  },
  {
    id: 3,
    username: "dispatcher",
    password: "dispatcher123",
    name: "调度员",
    roles: ["dispatcher"],
    avatar: "https://placeholder.com/150",
  },
];

// 登录接口
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (user) {
    const token = jwt.sign(
      { id: user.id, username: user.username, roles: user.roles },
      SECRET_KEY,
      { expiresIn: "8h" }
    );

    res.json({
      code: 200,
      message: "登录成功",
      data: {
        token,
        userInfo: {
          id: user.id,
          username: user.username,
          name: user.name,
          avatar: user.avatar,
        },
        roles: user.roles,
      },
    });
  } else {
    res.status(401).json({
      code: 401,
      message: "用户名或密码错误",
    });
  }
});

// 获取用户信息接口
app.get("/api/auth/userinfo", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ code: 401, message: "未授权" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const user = users.find((u) => u.id === decoded.id);

    if (user) {
      res.json({
        code: 200,
        data: {
          id: user.id,
          username: user.username,
          name: user.name,
          avatar: user.avatar,
          roles: user.roles,
        },
      });
    } else {
      res.status(404).json({ code: 404, message: "用户不存在" });
    }
  } catch (error) {
    res.status(401).json({ code: 401, message: "token无效" });
  }
});

// 订单管理接口
const orders = [
  {
    id: 1,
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
  },
];

// 获取订单列表
app.get("/api/orders", (req, res) => {
  const { page = 1, pageSize = 10, ...query } = req.query;
  const start = (page - 1) * pageSize;
  const end = start + parseInt(pageSize);

  // 模拟筛选
  let filtered = [...orders];
  if (query.orderNo) {
    filtered = filtered.filter((o) => o.orderNo.includes(query.orderNo));
  }
  if (query.status) {
    filtered = filtered.filter((o) => o.status === query.status);
  }

  res.json({
    code: 200,
    data: {
      list: filtered.slice(start, end),
      total: filtered.length,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
    },
  });
});

// 创建订单
app.post("/api/orders", (req, res) => {
  const order = {
    id: orders.length + 1,
    orderNo: `ORD${Date.now()}`,
    createTime: new Date().toISOString().replace("T", " ").substr(0, 19),
    status: "pending",
    ...req.body,
  };

  orders.push(order);
  res.json({ code: 200, data: order, message: "创建成功" });
});

// 配送调度接口
app.post("/api/dispatch/optimize", (req, res) => {
  const { orderIds, vehicleCount } = req.body;

  // 模拟遗传算法优化结果
  const optimizedRoutes = [
    {
      vehicleId: "V001",
      driver: "张师傅",
      phone: "13800138001",
      orders: orderIds.slice(0, 3),
      distance: 45.2,
      time: 120,
      path: [
        [116.397428, 39.90923],
        [116.407428, 39.91923],
        [116.417428, 39.92923],
      ],
    },
  ];

  res.json({
    code: 200,
    data: optimizedRoutes,
    message: "路径优化完成",
  });
});

// 数据统计接口
app.get("/api/dashboard/stats", (req, res) => {
  const stats = {
    todayOrders: 1245,
    activeVehicles: 356,
    onTimeRate: 98.7,
    warnings: 23,
    totalRevenue: 1254300.5,
  };

  res.json({ code: 200, data: stats });
});

// WebSocket 实时数据
const wss = new WebSocket.Server({ port: 3002 });

wss.on("connection", (ws) => {
  console.log("WebSocket 连接建立");

  // 模拟实时车辆位置更新
  const interval = setInterval(() => {
    const data = {
      type: "vehicle_position",
      data: {
        vehicleId: "V001",
        position: [
          116.397428 + Math.random() * 0.1,
          39.90923 + Math.random() * 0.1,
        ],
        speed: 30 + Math.random() * 30,
        direction: "东",
        timestamp: new Date().toISOString(),
      },
    };
    ws.send(JSON.stringify(data));
  }, 5000);

  ws.on("close", () => {
    console.log("WebSocket 连接关闭");
    clearInterval(interval);
  });
});

app.listen(PORT, () => {
  console.log(`模拟服务器运行在 http://localhost:${PORT}`);
  console.log(`WebSocket 运行在 ws://localhost:3002`);
});
