import request from "../request";

// 🎭 Mock 版本的地图 API
export const mapApi = {
  // 获取轨迹数据 - Mock
  async getTrackData(vehicleId, startTime, endTime) {
    console.log("🎭 Mock getTrackData:", { vehicleId, startTime, endTime });
    await new Promise((resolve) => setTimeout(resolve, 800));

    // 模拟轨迹点
    const trackPoints = Array.from({ length: 20 }, (_, i) => ({
      lng: 116.397428 + Math.random() * 0.1,
      lat: 39.90923 + Math.random() * 0.05,
      time: new Date(Date.now() - (19 - i) * 600000).toISOString(), // 每10分钟一个点
      speed: Math.floor(Math.random() * 80) + 20,
      status: Math.random() > 0.9 ? "stop" : "moving",
    }));

    return {
      code: 200,
      message: "获取成功",
      data: {
        vehicleId,
        vehicleName: `车辆${vehicleId}`,
        trackPoints,
        startTime: trackPoints[0].time,
        endTime: trackPoints[trackPoints.length - 1].time,
        totalDistance: 45.6,
        avgSpeed: 58.3,
      },
    };
  },

  // 获取区域车辆分布 - Mock
  async getVehicleDistribution(area) {
    console.log("🎭 Mock getVehicleDistribution:", area);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const distribution = [
      { area: "浦东新区", count: 15, percentage: 30 },
      { area: "徐汇区", count: 12, percentage: 24 },
      { area: "闵行区", count: 8, percentage: 16 },
      { area: "静安区", count: 6, percentage: 12 },
      { area: "黄浦区", count: 5, percentage: 10 },
      { area: "其他", count: 4, percentage: 8 },
    ];

    return {
      code: 200,
      message: "获取成功",
      data: distribution,
    };
  },

  // 地理编码（地址转坐标）- Mock
  async geocode(address) {
    console.log("🎭 Mock geocode:", address);
    await new Promise((resolve) => setTimeout(resolve, 400));

    // 模拟一些地址的坐标
    const mockGeocodes = {
      上海市浦东新区陆家嘴: [121.509, 31.239],
      北京市朝阳区: [116.483, 39.954],
      广州市天河区: [113.341, 23.127],
      深圳市南山区: [113.933, 22.543],
    };

    const addressKey = Object.keys(mockGeocodes).find((key) =>
      address.includes(key),
    );

    return {
      code: 200,
      message: "获取成功",
      data: {
        address,
        location: addressKey
          ? mockGeocodes[addressKey]
          : [116.397428, 39.90923],
        formattedAddress: addressKey || address,
      },
    };
  },

  // 逆地理编码（坐标转地址）- Mock
  async reverseGeocode(lng, lat) {
    console.log("🎭 Mock reverseGeocode:", { lng, lat });
    await new Promise((resolve) => setTimeout(resolve, 400));

    // 根据坐标返回模拟地址
    let address = "未知地址";
    if (lng > 121 && lat > 31) {
      address = "上海市浦东新区";
    } else if (lng > 116 && lat > 39) {
      address = "北京市朝阳区";
    } else if (lng > 113 && lat > 23) {
      address = "广州市天河区";
    }

    return {
      code: 200,
      message: "获取成功",
      data: {
        location: [lng, lat],
        address,
        city: address.includes("上海")
          ? "上海"
          : address.includes("北京")
            ? "北京"
            : address.includes("广州")
              ? "广州"
              : "未知",
        district: address.replace(/市|省/g, ""),
      },
    };
  },

  // 路径规划 - Mock
  async routePlanning(origin, destination, waypoints = []) {
    console.log("🎭 Mock routePlanning:", { origin, destination, waypoints });
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 生成模拟路径点
    const path = [origin, ...waypoints, destination];

    return {
      code: 200,
      message: "路径规划成功",
      data: {
        path,
        distance: 45.6, // 公里
        duration: 5400, // 秒
        tolls: 25.0, // 过路费
        steps: [
          { instruction: "从起点出发", distance: 0.5, duration: 60 },
          { instruction: "沿路直行", distance: 15.3, duration: 1800 },
          { instruction: "右转进入目的地", distance: 0.8, duration: 120 },
        ],
      },
    };
  },

  // 获取交通路况 - Mock
  async getTrafficInfo(area) {
    console.log("🎭 Mock getTrafficInfo:", area);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const trafficLevels = [
      "畅通",
      "基本畅通",
      "轻度拥堵",
      "中度拥堵",
      "严重拥堵",
    ];
    const level =
      trafficLevels[Math.floor(Math.random() * trafficLevels.length)];
    const speed =
      level === "畅通"
        ? 60
        : level === "基本畅通"
          ? 45
          : level === "轻度拥堵"
            ? 30
            : level === "中度拥堵"
              ? 15
              : 5;

    return {
      code: 200,
      message: "获取成功",
      data: {
        area,
        level,
        speed,
        description: `当前${area}交通${level}`,
        updateTime: new Date().toISOString(),
      },
    };
  },

  // 获取车辆分布数据（用于地图标记）- Mock
  async getVehicleDistributionForMap() {
    console.log("🎭 Mock getVehicleDistributionForMap");
    const result = await request.mock.getVehicleDistribution();
    return result;
  },

  // 获取热力图数据 - Mock
  async getHeatmapData() {
    console.log("🎭 Mock getHeatmapData");
    const result = await request.mock.getHeatmapData();
    return result;
  },
};

// 命名导出
export const getTrackData = mapApi.getTrackData;
export const getVehicleDistribution = mapApi.getVehicleDistribution;
export const getVehicleDistributionForMap = mapApi.getVehicleDistributionForMap;
export const getHeatmapData = mapApi.getHeatmapData;
export const geocode = mapApi.geocode;
export const reverseGeocode = mapApi.reverseGeocode;
export const routePlanning = mapApi.routePlanning;
export const getTrafficInfo = mapApi.getTrafficInfo;

export default mapApi;
