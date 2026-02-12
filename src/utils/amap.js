/**
 * 高德地图配置：从 .env.development / .env.production 读取，全局引用
 * 配置项：VITE_AMAP_KEY、VITE_AMAP_VERSION、VITE_AMAP_SECURITY_KEY
 */
export const getAmapKey = () => import.meta.env.VITE_AMAP_KEY || ''
export const getAmapVersion = () => import.meta.env.VITE_AMAP_VERSION || '2.0'
export const getAmapSecurityKey = () => import.meta.env.VITE_AMAP_SECURITY_KEY || ''
