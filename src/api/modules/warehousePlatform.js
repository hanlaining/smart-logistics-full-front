/**
 * 仓库出入库 - 对外平台对接预留接口
 * 用于后期与 WMS、第三方物流平台等对接：入库/出库/完成 时同步到外部系统
 * 当前为占位实现，对接时替换为实际 HTTP 或 SDK 调用；若后端提供接口，响应格式遵循 Result<T>（code/message/data）。
 */

/**
 * 出入库动作类型
 * @typedef {'in'|'out'|'completed'} InOutAction
 * in: 新增入库
 * out: 新增出库 或 入库单完成（业务上视为出库）
 * completed: 记录状态变更为已完成（可同时通知平台出库）
 */

/**
 * 通知外部平台：出入库事件（预留接口）
 * @param {Object} record - 当前记录 { id, recordNo, type, warehouseId, warehouseName, goodsName, quantity, status, ... }
 * @param {InOutAction} action - 动作：'in' | 'out' | 'completed'
 * @returns {Promise<void>}
 */
export async function notifyPlatformInOut(record, action) {
  // 预留：后期对接时在此调用外部 API，例如：
  // await request.post('/api/platform/warehouse/sync', { record, action })
  if (import.meta.env?.DEV) {
    console.log('[预留] 出入库同步至外部平台:', { recordNo: record?.recordNo, type: record?.type, action })
  }
  return Promise.resolve()
}

export default { notifyPlatformInOut }
