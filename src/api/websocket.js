class WebSocketService {
  constructor() {
    this.socket = null;
    this.reconnectTimer = null;
    this.reconnectCount = 0;
    this.maxReconnectCount = 10;
    this.reconnectInterval = 5000;
    this.listeners = new Map();
    this.messageQueue = [];
  }

  connect(url) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(url);

        this.socket.onopen = () => {
          console.log("WebSocket 连接成功");
          this.reconnectCount = 0;
          this.flushMessageQueue();
          resolve();
        };

        this.socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.dispatchEvent(data.type, data.data);
          } catch (error) {
            console.error("WebSocket 消息解析失败:", error);
          }
        };

        this.socket.onerror = (error) => {
          console.error("WebSocket 连接错误:", error);
          reject(error);
        };

        this.socket.onclose = (event) => {
          console.log("WebSocket 连接关闭:", event.code, event.reason);
          this.handleReconnect();
        };
      } catch (error) {
        console.error("WebSocket 连接失败:", error);
        reject(error);
      }
    });
  }

  handleReconnect() {
    if (this.reconnectCount >= this.maxReconnectCount) {
      console.error("WebSocket 重连次数已达上限");
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    this.reconnectCount++;
    const delay =
      this.reconnectInterval * Math.pow(1.5, this.reconnectCount - 1);

    console.log(`WebSocket ${this.reconnectCount}秒后尝试重连...`);

    this.reconnectTimer = setTimeout(() => {
      this.connect(this.socket.url);
    }, delay);
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.socket) {
      this.socket.close(1000, "正常关闭");
      this.socket = null;
    }

    this.listeners.clear();
  }

  send(type, data) {
    const message = JSON.stringify({ type, data });

    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(message);
    } else {
      this.messageQueue.push(message);
    }
  }

  flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(message);
      }
    }
  }

  on(type, callback) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(callback);
  }

  off(type, callback) {
    if (this.listeners.has(type)) {
      const callbacks = this.listeners.get(type);
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.listeners.delete(type);
      }
    }
  }

  dispatchEvent(type, data) {
    if (this.listeners.has(type)) {
      this.listeners.get(type).forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`WebSocket 事件 ${type} 回调执行失败:`, error);
        }
      });
    }
  }

  // 订阅车辆位置更新
  subscribeVehiclePositions(vehicleIds) {
    this.send("subscribe", {
      type: "vehicle_positions",
      vehicleIds,
    });
  }

  // 取消订阅
  unsubscribe(type) {
    this.send("unsubscribe", { type });
  }
}

// 创建单例实例
const webSocketService = new WebSocketService();

export default webSocketService;
