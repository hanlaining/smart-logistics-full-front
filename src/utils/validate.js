/**
 * 验证手机号
 * @param {string} phone - 手机号码
 * @returns {boolean} 是否有效
 */
export function validatePhone(phone) {
  const reg = /^1[3-9]\d{9}$/;
  return reg.test(phone);
}

/**
 * 验证邮箱
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
export function validateEmail(email) {
  const reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return reg.test(email);
}

/**
 * 验证身份证号
 * @param {string} idCard - 身份证号
 * @returns {boolean} 是否有效
 */
export function validateIdCard(idCard) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return reg.test(idCard);
}

/**
 * 验证车牌号
 * @param {string} licensePlate - 车牌号
 * @returns {boolean} 是否有效
 */
export function validateLicensePlate(licensePlate) {
  const reg =
    /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/;
  return reg.test(licensePlate);
}

/**
 * 验证数字
 * @param {string|number} value - 值
 * @param {Object} options - 选项
 * @returns {boolean} 是否有效
 */
export function validateNumber(value, options = {}) {
  const num = Number(value);
  if (isNaN(num)) return false;

  if (options.min !== undefined && num < options.min) return false;
  if (options.max !== undefined && num > options.max) return false;

  return true;
}

/**
 * 验证必填字段
 * @param {*} value - 值
 * @returns {boolean} 是否有效
 */
export function validateRequired(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * 验证长度
 * @param {string} value - 值
 * @param {Object} options - 选项 {min, max}
 * @returns {boolean} 是否有效
 */
export function validateLength(value, options = {}) {
  if (typeof value !== "string") return false;

  const length = value.trim().length;

  if (options.min !== undefined && length < options.min) return false;
  if (options.max !== undefined && length > options.max) return false;

  return true;
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @param {number} level - 强度等级 1-4
 * @returns {boolean} 是否有效
 */
export function validatePassword(password, level = 2) {
  const rules = {
    1: /^.{6,20}$/, // 长度6-20
    2: /^(?=.*[a-z])(?=.*\d).{6,20}$/, // 包含小写字母和数字
    3: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,20}$/, // 包含大小写字母和数字
    4: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,20}$/, // 包含特殊字符
  };

  const reg = rules[level] || rules[2];
  return reg.test(password);
}

/**
 * 验证URL
 * @param {string} url - URL地址
 * @returns {boolean} 是否有效
 */
export function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 验证IP地址
 * @param {string} ip - IP地址
 * @returns {boolean} 是否有效
 */
export function validateIp(ip) {
  const reg =
    /^((25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
  return reg.test(ip);
}

/**
 * 验证邮政编码
 * @param {string} postalCode - 邮政编码
 * @returns {boolean} 是否有效
 */
export function validatePostalCode(postalCode) {
  const reg = /^[1-9]\d{5}$/;
  return reg.test(postalCode);
}

/**
 * 验证金额
 * @param {string|number} amount - 金额
 * @param {Object} options - 选项 {min, max, decimals}
 * @returns {boolean} 是否有效
 */
export function validateAmount(amount, options = {}) {
  const reg = /^\d+(\.\d{1,2})?$/;
  if (!reg.test(amount)) return false;

  const num = parseFloat(amount);

  if (options.min !== undefined && num < options.min) return false;
  if (options.max !== undefined && num > options.max) return false;

  return true;
}

/**
 * 验证日期
 * @param {string} date - 日期字符串
 * @param {string} format - 格式
 * @returns {boolean} 是否有效
 */
export function validateDate(date, format = "YYYY-MM-DD") {
  const dateObj = new Date(date);
  return !isNaN(dateObj.getTime());
}

/**
 * 验证时间
 * @param {string} time - 时间字符串
 * @returns {boolean} 是否有效
 */
export function validateTime(time) {
  const reg = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
  return reg.test(time);
}

/**
 * 验证经纬度
 * @param {number} lng - 经度
 * @param {number} lat - 纬度
 * @returns {boolean} 是否有效
 */
export function validateCoordinates(lng, lat) {
  return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
}

/**
 * 创建Element Plus验证规则
 * @param {Object} rules - 规则配置
 * @returns {Array} Element Plus验证规则数组
 */
export function createRules(rules = {}) {
  const validators = {
    required: (message = "此项为必填项") => ({
      required: true,
      message,
      trigger: ["blur", "change"],
    }),

    phone: (message = "请输入正确的手机号") => ({
      validator: (rule, value, callback) => {
        if (!value || validatePhone(value)) {
          callback();
        } else {
          callback(new Error(message));
        }
      },
      trigger: ["blur", "change"],
    }),

    email: (message = "请输入正确的邮箱地址") => ({
      validator: (rule, value, callback) => {
        if (!value || validateEmail(value)) {
          callback();
        } else {
          callback(new Error(message));
        }
      },
      trigger: ["blur", "change"],
    }),

    length: (min, max, message) => ({
      validator: (rule, value, callback) => {
        if (!value || validateLength(value, { min, max })) {
          callback();
        } else {
          callback(new Error(message || `长度应为${min}-${max}个字符`));
        }
      },
      trigger: ["blur", "change"],
    }),

    number: (min, max, message) => ({
      validator: (rule, value, callback) => {
        if (!value || validateNumber(value, { min, max })) {
          callback();
        } else {
          callback(new Error(message || `数值应在${min}-${max}之间`));
        }
      },
      trigger: ["blur", "change"],
    }),
  };

  return Object.entries(rules).map(([key, config]) => {
    if (validators[key]) {
      return validators[key](config.message, config.min, config.max);
    }
    return config;
  });
}

/**
 * 批量验证表单
 * @param {Object} formData - 表单数据
 * @param {Object} rules - 验证规则
 * @returns {Object} 验证结果 {valid: boolean, errors: Object}
 */
export function validateForm(formData, rules) {
  const errors = {};
  let valid = true;

  Object.keys(rules).forEach((field) => {
    const value = formData[field];
    const fieldRules = rules[field];

    for (const rule of fieldRules) {
      if (rule.required && !validateRequired(value)) {
        errors[field] = rule.message || `${field}不能为空`;
        valid = false;
        break;
      }

      if (rule.validator) {
        try {
          rule.validator(rule, value, (error) => {
            if (error) {
              errors[field] = error.message;
              valid = false;
            }
          });
        } catch (error) {
          errors[field] = error.message;
          valid = false;
        }
      }
    }
  });

  return { valid, errors };
}

export default {
  validatePhone,
  validateEmail,
  validateIdCard,
  validateLicensePlate,
  validateNumber,
  validateRequired,
  validateLength,
  validatePassword,
  validateUrl,
  validateIp,
  validatePostalCode,
  validateAmount,
  validateDate,
  validateTime,
  validateCoordinates,
  createRules,
  validateForm,
};
