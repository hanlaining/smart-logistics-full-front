import AMapLoader from "@amap/amap-jsapi-loader";
import { getAmapKey, getAmapVersion } from "./amap";

// 地图实例缓存
let mapInstance = null;
let AMap = null;

/**
 * 初始化高德地图
 * @param {string} containerId - 容器ID
 * @param {Object} options - 地图选项
 * @returns {Promise} 地图实例
 */
export async function initAMap(containerId, options = {}) {
  try {
    if (!AMap) {
      AMap = await AMapLoader.load({
        key: getAmapKey(),
        version: getAmapVersion(),
        plugins: [
          "AMap.ToolBar",
          "AMap.Scale",
          "AMap.OverView",
          "AMap.Geolocation",
          "AMap.Traffic",
          "AMap.Marker",
          "AMap.Polyline",
          "AMap.Polygon",
          "AMap.InfoWindow",
          "AMap.Geocoder",
          "AMap.Driving",
        ],
      });
    }

    const defaultOptions = {
      zoom: 12,
      center: [116.397428, 39.90923],
      viewMode: "3D",
      mapStyle: "amap://styles/light",
    };

    mapInstance = new AMap.Map(containerId, {
      ...defaultOptions,
      ...options,
    });

    // 添加基本控件
    mapInstance.addControl(new AMap.ToolBar());
    mapInstance.addControl(new AMap.Scale());

    return mapInstance;
  } catch (error) {
    console.error("初始化地图失败:", error);
    throw error;
  }
}

/**
 * 获取地图实例
 * @returns {Object} 地图实例
 */
export function getMapInstance() {
  return mapInstance;
}

/**
 * 地理编码（地址转坐标）
 * @param {string} address - 地址
 * @returns {Promise} 坐标
 */
export async function geocode(address) {
  if (!AMap) {
    throw new Error("地图未初始化");
  }

  return new Promise((resolve, reject) => {
    const geocoder = new AMap.Geocoder({
      city: "全国",
    });

    geocoder.getLocation(address, (status, result) => {
      if (status === "complete" && result.geocodes.length > 0) {
        const location = result.geocodes[0].location;
        resolve([location.lng, location.lat]);
      } else {
        reject(new Error("地理编码失败"));
      }
    });
  });
}

/**
 * 逆地理编码（坐标转地址）
 * @param {number} lng - 经度
 * @param {number} lat - 纬度
 * @returns {Promise} 地址信息
 */
export async function reverseGeocode(lng, lat) {
  if (!AMap) {
    throw new Error("地图未初始化");
  }

  return new Promise((resolve, reject) => {
    const geocoder = new AMap.Geocoder();

    geocoder.getAddress([lng, lat], (status, result) => {
      if (status === "complete" && result.regeocode) {
        resolve(result.regeocode);
      } else {
        reject(new Error("逆地理编码失败"));
      }
    });
  });
}

/**
 * 计算两点间距离（米）
 * @param {Array} point1 - [lng, lat]
 * @param {Array} point2 - [lng, lat]
 * @returns {number} 距离（米）
 */
export function calculateDistance(point1, point2) {
  if (!AMap) {
    return 0;
  }

  const p1 = new AMap.LngLat(point1[0], point1[1]);
  const p2 = new AMap.LngLat(point2[0], point2[1]);
  return p1.distance(p2);
}

/**
 * 添加标记
 * @param {Object} map - 地图实例
 * @param {Array} position - 位置 [lng, lat]
 * @param {Object} options - 标记选项
 * @returns {Object} 标记实例
 */
export function addMarker(map, position, options = {}) {
  const defaultOptions = {
    position,
    title: options.title || "",
    offset: options.offset || new AMap.Pixel(-13, -30),
  };

  const marker = new AMap.Marker({
    ...defaultOptions,
    ...options,
  });

  if (options.content) {
    marker.setContent(options.content);
  }

  marker.setMap(map);
  return marker;
}

/**
 * 添加折线
 * @param {Object} map - 地图实例
 * @param {Array} path - 路径数组 [[lng, lat], ...]
 * @param {Object} options - 折线选项
 * @returns {Object} 折线实例
 */
export function addPolyline(map, path, options = {}) {
  const defaultOptions = {
    path,
    strokeColor: "#409EFF",
    strokeWeight: 4,
    strokeOpacity: 0.8,
    lineJoin: "round",
    lineCap: "round",
  };

  const polyline = new AMap.Polyline({
    ...defaultOptions,
    ...options,
  });

  polyline.setMap(map);
  return polyline;
}

/**
 * 添加信息窗口
 * @param {Object} map - 地图实例
 * @param {Array} position - 位置 [lng, lat]
 * @param {string} content - 内容
 * @param {Object} options - 窗口选项
 * @returns {Object} 信息窗口实例
 */
export function addInfoWindow(map, position, content, options = {}) {
  const infoWindow = new AMap.InfoWindow({
    position,
    content,
    offset: new AMap.Pixel(0, -30),
    ...options,
  });

  return infoWindow;
}

/**
 * 路径规划
 * @param {Array} origin - 起点 [lng, lat]
 * @param {Array} destination - 终点 [lng, lat]
 * @param {Array} waypoints - 途径点 [[lng, lat], ...]
 * @returns {Promise} 规划结果
 */
export async function routePlanning(origin, destination, waypoints = []) {
  if (!AMap) {
    throw new Error("地图未初始化");
  }

  return new Promise((resolve, reject) => {
    const driving = new AMap.Driving({
      policy: AMap.DrivingPolicy.LEAST_TIME,
    });

    driving.search(
      origin,
      destination,
      {
        waypoints: waypoints.length > 0 ? waypoints : undefined,
      },
      (status, result) => {
        if (status === "complete") {
          resolve(result);
        } else {
          reject(new Error("路径规划失败"));
        }
      },
    );
  });
}

/**
 * 清除地图覆盖物
 * @param {Object} map - 地图实例
 * @param {Array} exclude - 排除的类型
 */
export function clearOverlays(map, exclude = []) {
  if (!map) return;

  const overlays = map.getAllOverlays();

  overlays.forEach((overlay) => {
    const type = overlay.constructor.name;
    if (!exclude.includes(type)) {
      map.remove(overlay);
    }
  });
}

/**
 * 获取当前位置
 * @returns {Promise} 当前位置
 */
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("浏览器不支持地理定位"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lng: position.coords.longitude,
          lat: position.coords.latitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  });
}

/**
 * 坐标转换
 * @param {Array} lnglat - [lng, lat]
 * @param {string} fromType - 源类型
 * @param {string} toType - 目标类型
 * @returns {Array} 转换后的坐标
 */
export function convertCoordinate(lnglat, fromType, toType) {
  if (!AMap) {
    return lnglat;
  }

  // 这里需要根据实际情况实现坐标转换
  return lnglat;
}

/**
 * 创建自定义标记内容
 * @param {Object} data - 数据
 * @param {string} type - 类型
 * @returns {string} HTML内容
 */
export function createMarkerContent(data, type = "vehicle") {
  const templates = {
    vehicle: (d) => `
      <div class="custom-marker vehicle-marker ${d.status}">
        <div class="marker-icon">🚚</div>
        <div class="marker-info">
          <div class="marker-title">${d.name}</div>
          <div class="marker-status">${d.status}</div>
        </div>
      </div>
    `,
    order: (d) => `
      <div class="custom-marker order-marker">
        <div class="marker-icon">📦</div>
        <div class="marker-info">
          <div class="marker-title">${d.orderNo}</div>
          <div class="marker-customer">${d.customerName}</div>
        </div>
      </div>
    `,
    warehouse: (d) => `
      <div class="custom-marker warehouse-marker">
        <div class="marker-icon">🏢</div>
        <div class="marker-info">
          <div class="marker-title">${d.name}</div>
          <div class="marker-type">${d.type}</div>
        </div>
      </div>
    `,
  };

  const template = templates[type] || templates.vehicle;
  return template(data);
}
