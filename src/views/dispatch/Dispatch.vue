<template>
  <div class="dispatch-container">
    <el-card class="dispatch-header">
      <div class="header-content">
        <div class="header-left">
          <h2>智能配送调度系统</h2>
          <p class="subtitle">基于遗传算法的最优路径规划</p>
        </div>
        <div class="header-right">
          <el-button type="primary" :icon="MagicStick" @click="openOptimizeDialog">
            智能优化
          </el-button>
          <el-button type="success" :icon="VideoPlay" @click="startSimulation">
            开始模拟
          </el-button>
          <el-button type="warning" :icon="Refresh" @click="resetDispatch">
            重置
          </el-button>
        </div>
      </div>
    </el-card>
    
    <div class="dispatch-content">
      <!-- 左侧：调度控制面板 -->
      <div class="left-panel">
        <el-card class="control-card">
          <template #header>
            <div class="card-header">
              <h3>调度控制面板</h3>
              <el-tag type="primary">实时</el-tag>
            </div>
          </template>
          
          <div class="control-form">
            <el-form :model="controlForm" label-width="80px">
              <el-form-item label="调度模式">
                <el-radio-group v-model="controlForm.mode">
                  <el-radio label="auto">自动调度</el-radio>
                  <el-radio label="manual">人工调度</el-radio>
                </el-radio-group>
              </el-form-item>
              
              <el-form-item label="优化目标">
                <el-select v-model="controlForm.target" placeholder="请选择优化目标">
                  <el-option label="最短路径" value="distance" />
                  <el-option label="最短时间" value="time" />
                  <el-option label="最低成本" value="cost" />
                  <el-option label="平衡优化" value="balance" />
                </el-select>
              </el-form-item>
              
              <el-form-item label="车辆数量">
                <el-input-number
                  v-model="controlForm.vehicleCount"
                  :min="1"
                  :max="20"
                  controls-position="right"
                />
              </el-form-item>
              
              <el-form-item label="时间窗口">
                <el-time-picker
                  v-model="controlForm.timeWindow"
                  is-range
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  placeholder="选择时间范围"
                />
              </el-form-item>
              
              <el-form-item label="约束条件">
                <el-checkbox-group v-model="controlForm.constraints">
                  <el-checkbox label="车辆载重" />
                  <el-checkbox label="时间窗口" />
                  <el-checkbox label="配送优先级" />
                  <el-checkbox label="交通状况" />
                </el-checkbox-group>
              </el-form-item>
            </el-form>
          </div>
          
          <div class="control-actions">
            <el-button type="primary" :icon="Search" @click="runOptimization">
              开始优化
            </el-button>
          </div>
        </el-card>
        
        <el-card class="vehicle-card">
          <template #header>
            <h3>可用车辆列表</h3>
          </template>
          
          <div class="vehicle-list">
            <div v-for="vehicle in vehicles" :key="vehicle.id" class="vehicle-item">
              <div class="vehicle-info">
                <div class="vehicle-header">
                  <el-tag :type="getVehicleStatusType(vehicle.status)">
                    {{ vehicle.status }}
                  </el-tag>
                  <span class="vehicle-name">{{ vehicle.name }}</span>
                </div>
                <div class="vehicle-details">
                  <div class="detail-item">
                    <span class="label">载重：</span>
                    <span class="value">{{ vehicle.capacity }}kg</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">司机：</span>
                    <span class="value">{{ vehicle.driver }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">联系方式：</span>
                    <span class="value">{{ vehicle.phone }}</span>
                  </div>
                </div>
              </div>
              <div class="vehicle-actions">
                <el-button
                  size="small"
                  :type="vehicle.selected ? 'primary' : 'default'"
                  @click="toggleVehicleSelection(vehicle)"
                >
                  {{ vehicle.selected ? '已选择' : '选择' }}
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 右侧：地图展示区域 -->
      <div class="right-panel">
        <el-card class="map-card">
          <template #header>
            <div class="card-header">
              <h3>路径规划地图</h3>
              <div class="map-controls">
                <el-button-group>
                  <el-button size="small" :icon="ZoomIn" @click="zoomIn" />
                  <el-button size="small" :icon="ZoomOut" @click="zoomOut" />
                  <el-button size="small" :icon="Location" @click="locateCenter" />
                </el-button-group>
                <el-switch
                  v-model="showTraffic"
                  active-text="路况"
                  size="small"
                />
              </div>
            </div>
          </template>
          
          <div class="map-container">
            <div id="dispatch-map" class="map"></div>
            
            <!-- 路径信息面板 -->
            <div v-if="optimizedRoutes.length > 0" class="route-info-panel">
              <div class="panel-header">
                <h4>优化结果概览</h4>
                <el-button type="primary" link :icon="Close" @click="clearRoutes" />
              </div>
              
              <div class="panel-content">
                <div v-for="(route, index) in optimizedRoutes" :key="index" class="route-item">
                  <div class="route-header">
                    <span class="route-title">车辆{{ route.vehicleId }}</span>
                    <el-tag size="small" type="success">
                      {{ route.distance }}km / {{ route.time }}min
                    </el-tag>
                  </div>
                  <div class="route-stats">
                    <div class="stat-item">
                      <span class="label">订单数：</span>
                      <span class="value">{{ route.orders.length }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="label">司机：</span>
                      <span class="value">{{ route.driver }}</span>
                    </div>
                    <div class="stat-item">
                      <span class="label">预计送达：</span>
                      <span class="value">{{ route.eta }}</span>
                    </div>
                  </div>
                  <el-progress
                    :percentage="route.progress"
                    :stroke-width="6"
                    :color="getProgressColor(route.progress)"
                  />
                </div>
              </div>
              
              <div class="panel-footer">
                <div class="total-stats">
                  <div class="stat">
                    <span class="label">总距离：</span>
                    <span class="value">{{ totalDistance }}km</span>
                  </div>
                  <div class="stat">
                    <span class="label">总时间：</span>
                    <span class="value">{{ totalTime }}min</span>
                  </div>
                  <div class="stat">
                    <span class="label">节约成本：</span>
                    <span class="value success">¥{{ savedCost }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
        
        <!-- 订单分配面板 -->
        <el-card class="assignment-card">
          <template #header>
            <h3>订单分配</h3>
          </template>
          
          <div class="assignment-content">
            <div class="assign-search">
              <el-input
                v-model="orderNoFilter"
                placeholder="请输入订单编号"
                clearable
                style="width: 180px"
                @keyup.enter="applyOrderNoFilter"
              />
              <el-button type="primary" size="small" :icon="Search" @click="applyOrderNoFilter">搜索</el-button>
            </div>
            <el-table
              :data="assignTableData"
              style="width: 100%"
              height="250"
              @selection-change="handleOrderSelection"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="orderNo" label="订单号" width="140" />
              <el-table-column prop="customerName" label="客户" width="100" />
              <el-table-column prop="address" label="地址" show-overflow-tooltip />
              <el-table-column prop="weight" label="重量(kg)" width="80" align="center" />
              <el-table-column label="操作" width="100">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="showOrderDetail(row)">
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <Pagination
              v-if="assignTotal > 0"
              :current-page="assignPage"
              :page-size="assignPageSize"
              :total="assignTotal"
              :page-sizes="[5, 10, 20]"
              @size-change="onAssignSizeChange"
              @current-change="onAssignPageChange"
            />
            <div class="assignment-actions">
              <el-button
                type="primary"
                :disabled="selectedOrders.length === 0 || selectedVehicles.length === 0"
                @click="assignOrders"
              >
                分配订单到车辆
              </el-button>
              <el-button @click="clearSelection">
                清空选择
              </el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
    
    <!-- 智能优化对话框 -->
    <el-dialog
      v-model="optimizeDialogVisible"
      title="智能路径优化配置"
      width="600px"
    >
      <el-form :model="optimizeForm" label-width="100px">
        <el-form-item label="算法参数">
          <div class="algorithm-params">
            <div class="param-item">
              <span class="param-label">种群大小：</span>
              <el-input-number
                v-model="optimizeForm.populationSize"
                :min="50"
                :max="500"
                :step="50"
                size="small"
              />
            </div>
            <div class="param-item">
              <span class="param-label">迭代次数：</span>
              <el-input-number
                v-model="optimizeForm.generations"
                :min="100"
                :max="2000"
                :step="100"
                size="small"
              />
            </div>
            <div class="param-item">
              <span class="param-label">交叉概率：</span>
              <el-slider
                v-model="optimizeForm.crossoverRate"
                :min="0.1"
                :max="1"
                :step="0.1"
                show-input
                size="small"
              />
            </div>
            <div class="param-item">
              <span class="param-label">变异概率：</span>
              <el-slider
                v-model="optimizeForm.mutationRate"
                :min="0.01"
                :max="0.5"
                :step="0.01"
                show-input
                size="small"
              />
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="优化目标权重">
          <div class="weight-controls">
            <div class="weight-item">
              <span class="weight-label">距离权重：</span>
              <el-slider
                v-model="optimizeForm.distanceWeight"
                :min="0"
                :max="1"
                :step="0.1"
                show-input
              />
            </div>
            <div class="weight-item">
              <span class="weight-label">时间权重：</span>
              <el-slider
                v-model="optimizeForm.timeWeight"
                :min="0"
                :max="1"
                :step="0.1"
                show-input
              />
            </div>
            <div class="weight-item">
              <span class="weight-label">成本权重：</span>
              <el-slider
                v-model="optimizeForm.costWeight"
                :min="0"
                :max="1"
                :step="0.1"
                show-input
              />
            </div>
          </div>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="optimizeDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="optimizing" @click="executeOptimization">
          开始优化
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 订单详情弹窗 -->
    <el-dialog
      v-model="orderDetailVisible"
      :title="currentOrder ? `订单详情 - ${currentOrder.orderNo}` : '订单详情'"
      width="500px"
    >
      <order-detail v-if="currentOrder" :order="currentOrder" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import {
  MagicStick,
  VideoPlay,
  Refresh,
  Search,
  ZoomIn,
  ZoomOut,
  Location,
  Close
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import Pagination from '@/components/common/Pagination.vue'
import OrderDetail from '../order/OrderDetail.vue'

// 地图实例
let map = null
let AMap = null

// 响应式数据
const optimizeDialogVisible = ref(false)
const orderDetailVisible = ref(false)
const optimizing = ref(false)
const showTraffic = ref(false)

// 控制表单
const controlForm = reactive({
  mode: 'auto',
  target: 'balance',
  vehicleCount: 5,
  timeWindow: [new Date(), new Date(Date.now() + 3600000)],
  constraints: ['车辆载重', '时间窗口']
})

// 优化表单
const optimizeForm = reactive({
  populationSize: 200,
  generations: 500,
  crossoverRate: 0.8,
  mutationRate: 0.1,
  distanceWeight: 0.4,
  timeWeight: 0.3,
  costWeight: 0.3
})

// 车辆数据
const vehicles = ref([
  {
    id: 1,
    name: '配送车辆01',
    licensePlate: '京A12345',
    driver: '张三',
    phone: '13800138001',
    capacity: 1000,
    status: '空闲',
    selected: false
  },
  {
    id: 2,
    name: '配送车辆02',
    licensePlate: '沪B67890',
    driver: '李四',
    phone: '13900139001',
    capacity: 800,
    status: '空闲',
    selected: false
  },
  {
    id: 3,
    name: '配送车辆03',
    licensePlate: '粤C54321',
    driver: '王五',
    phone: '13600136001',
    capacity: 1200,
    status: '运输中',
    selected: false
  }
])

// 待处理订单（多几条便于分页展示）
const pendingOrders = ref([
  { id: 1, orderNo: 'ORD202401150001', customerName: '张三', address: '北京市海淀区中关村大街1号', weight: 5.2, volume: 0.3, priority: '普通' },
  { id: 2, orderNo: 'ORD202401150002', customerName: '李四', address: '上海市浦东新区陆家嘴环路123号', weight: 3.5, volume: 0.2, priority: '加急' },
  { id: 3, orderNo: 'ORD202401150003', customerName: '王五', address: '广州市天河区珠江新城', weight: 8.0, volume: 0.5, priority: '普通' },
  { id: 4, orderNo: 'ORD202401150004', customerName: '赵六', address: '深圳市南山区科技园', weight: 12.5, volume: 0.8, priority: '加急' },
  { id: 5, orderNo: 'ORD202401150005', customerName: '孙七', address: '杭州市西湖区文三路', weight: 2.8, volume: 0.1, priority: '普通' },
  { id: 6, orderNo: 'ORD202401150006', customerName: '周八', address: '成都市武侯区天府大道', weight: 6.2, volume: 0.4, priority: '普通' },
  { id: 7, orderNo: 'ORD202401150007', customerName: '吴九', address: '武汉市洪山区光谷', weight: 4.0, volume: 0.25, priority: '加急' },
  { id: 8, orderNo: 'ORD202401150008', customerName: '郑十', address: '南京市鼓楼区中山路', weight: 9.5, volume: 0.6, priority: '普通' }
])

// 订单分配：按订单编号筛选 + 分页
const orderNoFilter = ref('')
const assignPage = ref(1)
const assignPageSize = ref(5)
const filteredAssignOrders = computed(() => {
  const list = pendingOrders.value || []
  const kw = (orderNoFilter.value || '').trim()
  if (!kw) return list
  return list.filter((o) => (o.orderNo || '').toString().includes(kw))
})
const assignTotal = computed(() => filteredAssignOrders.value.length)
const assignTableData = computed(() => {
  const list = filteredAssignOrders.value
  const start = (assignPage.value - 1) * assignPageSize.value
  return list.slice(start, start + assignPageSize.value)
})
const applyOrderNoFilter = () => {
  assignPage.value = 1
}
const onAssignSizeChange = (size) => {
  assignPageSize.value = size
  assignPage.value = 1
}
const onAssignPageChange = (page) => {
  assignPage.value = page
}

// 选中数据
const selectedVehicles = ref([])
const selectedOrders = ref([])
const currentOrder = ref(null)

// 优化结果
const optimizedRoutes = ref([])
const totalDistance = ref(0)
const totalTime = ref(0)
const savedCost = ref(0)

// 地图上绘制的路线（用于清除）
const routePolylines = ref([])

// 配送中心 + 待配送点坐标（与遗传算法共用）
const DEPOT = [116.397428, 39.90923]
const DELIVERY_POINTS = [
  [116.407428, 39.91923],
  [116.417428, 39.92923],
  [116.387428, 39.90923],
  [116.427428, 39.89923],
  [116.397428, 39.93923],
  [116.377428, 39.91923],
  [116.402428, 39.91423],
  [116.392428, 39.92423]
]

// 初始化地图
const initMap = async () => {
  try {
    AMap = await AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: [
        'AMap.ToolBar',
        'AMap.Scale',
        'AMap.Traffic',
        'AMap.Driving',
        'AMap.Marker',
        'AMap.Polyline',
        'AMap.InfoWindow'
      ]
    })
    
    map = new AMap.Map('dispatch-map', {
      zoom: 12,
      center: [116.397428, 39.90923],
      viewMode: '3D'
    })
    
    // 添加控件
    map.addControl(new AMap.ToolBar())
    map.addControl(new AMap.Scale())
    
    // 添加模拟配送点
    addMockDeliveryPoints()
  } catch (error) {
    console.error('地图加载失败:', error)
  }
}

// 添加模拟配送点
const addMockDeliveryPoints = () => {
  const points = [
    {
      name: '配送中心',
      position: [116.397428, 39.90923],
      type: 'center'
    },
    {
      name: '客户A',
      position: [116.407428, 39.91923],
      type: 'customer'
    },
    {
      name: '客户B',
      position: [116.417428, 39.92923],
      type: 'customer'
    }
  ]
  
  points.forEach(point => {
    const marker = new AMap.Marker({
      position: point.position,
      title: point.name
    })
    
    let content = ''
    if (point.type === 'center') {
      content = `
        <div class="delivery-marker center">
          <div class="marker-icon">🏢</div>
          <div class="marker-name">${point.name}</div>
        </div>
      `
    } else {
      content = `
        <div class="delivery-marker customer">
          <div class="marker-icon">🏠</div>
          <div class="marker-name">${point.name}</div>
        </div>
      `
    }
    
    marker.setContent(content)
    marker.setMap(map)
  })
}

// 获取车辆状态类型
const getVehicleStatusType = (status) => {
  const typeMap = {
    '空闲': 'success',
    '运输中': 'warning',
    '维修中': 'danger'
  }
  return typeMap[status] || 'info'
}

// 切换车辆选择
const toggleVehicleSelection = (vehicle) => {
  vehicle.selected = !vehicle.selected
  if (vehicle.selected) {
    selectedVehicles.value.push(vehicle)
  } else {
    selectedVehicles.value = selectedVehicles.value.filter(v => v.id !== vehicle.id)
  }
}

// 处理订单选择
const handleOrderSelection = (selection) => {
  selectedOrders.value = selection
}

// 显示订单详情
const showOrderDetail = (order) => {
  currentOrder.value = order
  orderDetailVisible.value = true
}

// 打开优化对话框
const openOptimizeDialog = () => {
  optimizeDialogVisible.value = true
}

// 两点平面距离（用于遗传算法评估）
const pointDistance = (a, b) => {
  const dx = a[0] - b[0], dy = a[1] - b[1]
  return Math.sqrt(dx * dx + dy * dy)
}

// 计算一条路径的总距离（ depot -> p1 -> p2 -> ... -> depot ）
const routeTotalDistance = (order) => {
  if (!order.length) return 0
  let d = pointDistance(DEPOT, DELIVERY_POINTS[order[0]])
  for (let i = 0; i < order.length - 1; i++) {
    d += pointDistance(DELIVERY_POINTS[order[i]], DELIVERY_POINTS[order[i + 1]])
  }
  d += pointDistance(DELIVERY_POINTS[order[order.length - 1]], DEPOT)
  return d
}

// 遗传算法：求配送顺序，使总距离最短
const runGeneticAlgorithm = () => {
  const popSize = optimizeForm.populationSize
  const generations = optimizeForm.generations
  const crossoverRate = optimizeForm.crossoverRate
  const mutationRate = optimizeForm.mutationRate
  const n = DELIVERY_POINTS.length
  const wDist = optimizeForm.distanceWeight
  const wTime = optimizeForm.timeWeight
  const wCost = optimizeForm.costWeight

  let population = []
  for (let i = 0; i < popSize; i++) {
    const ind = Array.from({ length: n }, (_, j) => j)
    for (let k = n - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [ind[k], ind[j]] = [ind[j], ind[k]]
    }
    population.push([...ind])
  }

  const fitness = (order) => {
    const dist = routeTotalDistance(order)
    const time = dist * 2
    const cost = dist * 1.5
    return -(wDist * dist + wTime * time * 0.01 + wCost * cost * 0.01)
  }

  for (let gen = 0; gen < generations; gen++) {
    const scored = population.map(ind => ({ ind, f: fitness(ind) }))
    scored.sort((a, b) => b.f - a.f)
    const eliteCount = Math.max(1, Math.floor(popSize * 0.1))
    const next = scored.slice(0, eliteCount).map(s => [...s.ind])
    while (next.length < popSize) {
      const base = scored[Math.floor(Math.random() * eliteCount)].ind
      const child = [...base]
      if (Math.random() < mutationRate) {
        const j = Math.floor(Math.random() * n)
        const k = Math.floor(Math.random() * n)
        ;[child[j], child[k]] = [child[k], child[j]]
      }
      next.push(child)
    }
    population = next
  }

  const best = population.map(ind => ({ ind, f: fitness(ind) })).sort((a, b) => b.f - a.f)[0]
  return { order: best.ind, totalDistance: routeTotalDistance(best.ind) }
}

// 清除地图上的路线
const clearMapRoutes = () => {
  routePolylines.value.forEach(p => p && p.setMap(null))
  routePolylines.value = []
}

// 在地图上绘制优化后的路线
const drawRoutesOnMap = () => {
  if (!AMap || !map) {
    console.warn('地图未初始化，无法绘制路线')
    return
  }
  clearMapRoutes()
  
  if (!optimizedRoutes.value || optimizedRoutes.value.length === 0) {
    console.warn('没有优化路线数据')
    return
  }
  
  const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
  
  optimizedRoutes.value.forEach((route, idx) => {
    const path = route.path
    if (!path || !Array.isArray(path) || path.length < 2) {
      console.warn(`路线 ${idx} 数据无效:`, path)
      return
    }
    
    // 确保路径格式正确：[[lng, lat], ...]
    const validPath = path.filter(point => 
      Array.isArray(point) && point.length === 2 && 
      typeof point[0] === 'number' && typeof point[1] === 'number'
    )
    
    if (validPath.length < 2) {
      console.warn(`路线 ${idx} 有效点不足:`, validPath)
      return
    }
    
    try {
      const polyline = new AMap.Polyline({
        path: validPath,
        strokeColor: colors[idx % colors.length],
        strokeWeight: 6,
        strokeOpacity: 0.9,
        lineJoin: 'round',
        lineCap: 'round'
      })
      polyline.setMap(map)
      routePolylines.value.push(polyline)
      
      // 自动调整地图视野以显示所有路线
      if (idx === 0) {
        map.setFitView([polyline], false, [50, 50, 50, 50])
      }
    } catch (error) {
      console.error(`绘制路线 ${idx} 失败:`, error)
    }
  })
  
  console.log(`成功绘制 ${routePolylines.value.length} 条路线`)
}

// 执行优化
const executeOptimization = async () => {
  optimizing.value = true
  clearMapRoutes()
  try {
    const { order, totalDistance: bestDist } = runGeneticAlgorithm()
    const nVehicle = Math.min(controlForm.vehicleCount, vehicles.value.length, order.length || 1)
    const orders = pendingOrders.value
    const numPoints = Math.min(order.length, 8)
    const perVehicle = Math.ceil(numPoints / nVehicle)
    const routeResults = []
    let totalD = 0
    let totalT = 0
    for (let v = 0; v < nVehicle; v++) {
      const startIdx = v * perVehicle
      const endIdx = Math.min(startIdx + perVehicle, numPoints)
      const seg = order.slice(startIdx, endIdx)
      if (seg.length === 0) continue
      const path = [DEPOT, ...seg.map(i => DELIVERY_POINTS[i]), DEPOT]
      let segDist = 0
      for (let i = 0; i < path.length - 1; i++) segDist += pointDistance(path[i], path[i + 1])
      const segTime = Math.round(segDist * 2.5)
      totalD += segDist
      totalT += segTime
      const vehicle = vehicles.value[v]
      const routeOrders = seg.map(i => orders[i] || { orderNo: `P${i + 1}` })
      routeResults.push({
        vehicleId: vehicle?.licensePlate || `V${v + 1}`,
        driver: vehicle?.driver || `司机${v + 1}`,
        distance: Math.round(segDist * 100) / 100,
        time: segTime,
        orders: routeOrders,
        eta: `${12 + Math.floor(segTime / 60)}:${(segTime % 60).toString().padStart(2, '0')}`,
        progress: Math.min(100, 20 + v * 25),
        path
      })
    }
    const refDist = routeTotalDistance(Array.from({ length: numPoints }, (_, i) => i))
    optimizedRoutes.value = routeResults
    totalDistance.value = Math.round(totalD * 100) / 100
    totalTime.value = totalT
    savedCost.value = Math.round((refDist - totalD) * 80 * 100) / 100
    optimizeDialogVisible.value = false
    
    // 确保地图已初始化后再绘制路线
    if (map && AMap) {
      // 使用 nextTick 确保 DOM 更新完成
      setTimeout(() => {
        drawRoutesOnMap()
        ElMessage.success('路径优化完成！已按遗传算法生成最优配送顺序并绘制路线。')
      }, 200)
    } else {
      ElMessage.success('路径优化完成！地图未初始化，路线将在地图加载后显示。')
    }
  } catch (error) {
    ElMessage.error('优化失败：' + (error?.message || error))
  } finally {
    optimizing.value = false
  }
}

// 运行优化（未选车辆/订单时使用当前面板参数与待分配订单）
const runOptimization = () => {
  const orders = selectedOrders.value.length ? selectedOrders.value : filteredAssignOrders.value.slice(0, 8)
  const vehs = selectedVehicles.value.length ? selectedVehicles.value : vehicles.value.filter(v => v.status === '空闲').slice(0, controlForm.vehicleCount)
  if (!vehs.length) {
    ElMessage.warning('暂无可用车辆，请检查车辆列表')
    return
  }
  if (!orders.length) {
    ElMessage.warning('暂无待分配订单，请先在订单分配中选择订单')
    return
  }
  executeOptimization()
}

// 分配订单
const assignOrders = () => {
  ElMessage.success('订单分配成功！')
}

// 清空选择
const clearSelection = () => {
  selectedVehicles.value = []
  selectedOrders.value = []
  vehicles.value.forEach(v => v.selected = false)
}

// 开始模拟
const startSimulation = () => {
  ElMessage.info('开始配送模拟')
}

// 重置调度
const resetDispatch = () => {
  clearSelection()
  optimizedRoutes.value = []
  totalDistance.value = 0
  totalTime.value = 0
  savedCost.value = 0
  ElMessage.success('已重置')
}

// 地图控制
const zoomIn = () => map?.zoomIn()
const zoomOut = () => map?.zoomOut()
const locateCenter = () => map?.setCenter([116.397428, 39.90923])

// 清空路线
const clearRoutes = () => {
  optimizedRoutes.value = []
  clearMapRoutes()
}

// 获取进度条颜色
const getProgressColor = (percentage) => {
  if (percentage < 30) return '#E6A23C'
  if (percentage < 70) return '#409EFF'
  return '#67C23A'
}

const onDispatchOptimize = () => {
  openOptimizeDialog()
}

onMounted(() => {
  initMap()
  window.addEventListener('dispatch-optimize', onDispatchOptimize)
})

onUnmounted(() => {
  window.removeEventListener('dispatch-optimize', onDispatchOptimize)
  clearMapRoutes()
  if (map) {
    map.destroy()
  }
})
</script>

<style lang="scss" scoped>
.dispatch-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dispatch-header {
  margin-bottom: 20px;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .header-left {
      h2 {
        margin: 0;
        color: #1a237e;
        font-size: 24px;
      }
      
      .subtitle {
        margin: 5px 0 0;
        color: #666;
        font-size: 14px;
      }
    }
  }
}

.dispatch-content {
  flex: 1;
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 20px;
  overflow: hidden;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
}

.left-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
}

.right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: hidden;
}

.control-card,
.vehicle-card,
.map-card,
.assignment-card {
  height: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.control-form {
  .el-form-item {
    margin-bottom: 20px;
  }
}

.control-actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.vehicle-list {
  .vehicle-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 12px 0;
    border-bottom: 1px solid #ebeef5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .vehicle-info {
      flex: 1;
      
      .vehicle-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 8px;
        
        .vehicle-name {
          font-weight: bold;
          color: #303133;
        }
      }
      
      .vehicle-details {
        .detail-item {
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
          
          .label {
            color: #909399;
          }
        }
      }
    }
  }
}

.map-container {
  position: relative;
  height: 400px;
  border-radius: 4px;
  overflow: hidden;
  
  #dispatch-map {
    width: 100%;
    height: 100%;
  }
  
  .route-info-panel {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 320px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      border-bottom: 1px solid #ebeef5;
      
      h4 {
        margin: 0;
        color: #303133;
      }
    }
    
    .panel-content {
      padding: 15px;
      max-height: 300px;
      overflow-y: auto;
      
      .route-item {
        margin-bottom: 15px;
        padding-bottom: 15px;
        border-bottom: 1px solid #f0f0f0;
        
        &:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
          border-bottom: none;
        }
        
        .route-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
          
          .route-title {
            font-weight: bold;
            color: #303133;
          }
        }
        
        .route-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 10px;
          
          .stat-item {
            font-size: 12px;
            
            .label {
              color: #909399;
            }
            
            .value {
              color: #303133;
              font-weight: bold;
            }
          }
        }
      }
    }
    
    .panel-footer {
      padding: 15px;
      border-top: 1px solid #ebeef5;
      
      .total-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 15px;
        
        .stat {
          text-align: center;
          
          .label {
            display: block;
            font-size: 12px;
            color: #909399;
            margin-bottom: 5px;
          }
          
          .value {
            display: block;
            font-size: 16px;
            font-weight: bold;
            color: #303133;
            
            &.success {
              color: #67c23a;
            }
          }
        }
      }
    }
  }
}

.assignment-content {
  .assign-search {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 12px;
  }
  .assignment-actions {
    display: flex;
    gap: 10px;
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid #ebeef5;
  }
}

.algorithm-params,
.weight-controls {
  .param-item,
  .weight-item {
    margin-bottom: 15px;
    
    .param-label,
    .weight-label {
      display: block;
      margin-bottom: 5px;
      color: #606266;
      font-size: 14px;
    }
  }
}

.delivery-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  
  .marker-icon {
    font-size: 24px;
  }
  
  .marker-name {
    font-size: 12px;
    color: white;
    background: rgba(0, 0, 0, 0.7);
    padding: 2px 6px;
    border-radius: 2px;
    margin-top: 2px;
  }
  
  &.center .marker-icon {
    color: #1a237e;
  }
  
  &.customer .marker-icon {
    color: #409eff;
  }
}
</style>