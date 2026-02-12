import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import "dayjs/locale/zh-cn";

// 扩展dayjs
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("zh-cn");

// 常用格式化
export const DATE_FORMAT = {
  DATE: "YYYY-MM-DD",
  DATETIME: "YYYY-MM-DD HH:mm:ss",
  TIME: "HH:mm:ss",
  MONTH: "YYYY-MM",
  YEAR: "YYYY",
};

/**
 * 格式化日期
 * @param {Date|string|number} date - 日期
 * @param {string} format - 格式
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date, format = DATE_FORMAT.DATE) {
  if (!date) return "";
  return dayjs(date).format(format);
}

/**
 * 格式化日期时间
 * @param {Date|string|number} date - 日期
 * @returns {string} 格式化后的日期时间字符串
 */
export function formatDateTime(date) {
  return formatDate(date, DATE_FORMAT.DATETIME);
}

/**
 * 获取相对时间
 * @param {Date|string|number} date - 日期
 * @returns {string} 相对时间字符串
 */
export function getRelativeTime(date) {
  if (!date) return "";
  return dayjs(date).fromNow();
}

/**
 * 获取时间范围
 * @param {string} type - 类型：today, yesterday, week, month, year
 * @returns {[string, string]} 开始和结束时间
 */
export function getTimeRange(type = "today") {
  const now = dayjs();
  let start, end;

  switch (type) {
    case "today":
      start = now.startOf("day");
      end = now.endOf("day");
      break;
    case "yesterday":
      start = now.subtract(1, "day").startOf("day");
      end = now.subtract(1, "day").endOf("day");
      break;
    case "week":
      start = now.startOf("week");
      end = now.endOf("week");
      break;
    case "month":
      start = now.startOf("month");
      end = now.endOf("month");
      break;
    case "year":
      start = now.startOf("year");
      end = now.endOf("year");
      break;
    case "lastWeek":
      start = now.subtract(1, "week").startOf("week");
      end = now.subtract(1, "week").endOf("week");
      break;
    case "lastMonth":
      start = now.subtract(1, "month").startOf("month");
      end = now.subtract(1, "month").endOf("month");
      break;
    default:
      start = now.startOf("day");
      end = now.endOf("day");
  }

  return [start.format(DATE_FORMAT.DATETIME), end.format(DATE_FORMAT.DATETIME)];
}

/**
 * 计算日期差
 * @param {Date|string} date1 - 日期1
 * @param {Date|string} date2 - 日期2
 * @param {string} unit - 单位：day, hour, minute, second
 * @returns {number} 差值
 */
export function diffDate(date1, date2, unit = "day") {
  return dayjs(date1).diff(dayjs(date2), unit);
}

/**
 * 添加时间
 * @param {Date|string} date - 日期
 * @param {number} value - 值
 * @param {string} unit - 单位：day, month, year, hour, minute
 * @returns {Date} 新的日期
 */
export function addTime(date, value, unit) {
  return dayjs(date).add(value, unit).toDate();
}

/**
 * 检查日期是否在范围内
 * @param {Date|string} date - 日期
 * @param {Date|string} start - 开始日期
 * @param {Date|string} end - 结束日期
 * @returns {boolean} 是否在范围内
 */
export function isDateInRange(date, start, end) {
  const d = dayjs(date);
  return d.isAfter(start) && d.isBefore(end);
}

/**
 * 获取星期几
 * @param {Date|string} date - 日期
 * @returns {string} 星期几
 */
export function getWeekday(date) {
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  const day = dayjs(date).day();
  return `星期${weekdays[day]}`;
}

/**
 * 获取当前时间戳
 * @returns {number} 时间戳
 */
export function getTimestamp() {
  return dayjs().valueOf();
}

/**
 * 解析日期字符串
 * @param {string} dateString - 日期字符串
 * @param {string} format - 格式
 * @returns {Date} 日期对象
 */
export function parseDate(dateString, format = DATE_FORMAT.DATETIME) {
  return dayjs(dateString, format).toDate();
}

/**
 * 获取季度
 * @param {Date|string} date - 日期
 * @returns {number} 季度（1-4）
 */
export function getQuarter(date) {
  const month = dayjs(date).month();
  return Math.floor(month / 3) + 1;
}

/**
 * 获取当月天数
 * @param {Date|string} date - 日期
 * @returns {number} 天数
 */
export function getDaysInMonth(date) {
  return dayjs(date).daysInMonth();
}

export default dayjs;
