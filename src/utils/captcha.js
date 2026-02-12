/**
 * 前端验证码生成器
 * 专门用于Mock环境
 */
export class CaptchaGenerator {
  constructor(options = {}) {
    // 根据您的规则：4位验证码
    this.codeLength = 4;
    this.width = options.width || 120;
    this.height = options.height || 40;
    this.fontSize = options.fontSize || 26;
    // 去掉容易混淆的字符：0,O,1,I,l
    this.chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    this.code = "";
  }

  // 生成随机验证码（返回大写字符串）
  generateCode() {
    this.code = "";
    for (let i = 0; i < this.codeLength; i++) {
      this.code += this.chars.charAt(
        Math.floor(Math.random() * this.chars.length),
      );
    }
    return this.code.toUpperCase(); // 确保大写
  }

  // 创建Canvas验证码图片
  createCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext("2d");

    // 1. 绘制背景（科技蓝风格）
    const gradient = ctx.createLinearGradient(0, 0, this.width, this.height);
    gradient.addColorStop(0, "#f8fafc");
    gradient.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. 绘制干扰线（细线，不干扰识别）
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(100, 149, 237, ${0.3 + Math.random() * 0.3})`; // 科技蓝
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.random() * this.width, Math.random() * this.height);
      ctx.lineTo(Math.random() * this.width, Math.random() * this.height);
      ctx.stroke();
    }

    // 3. 绘制验证码文字
    const chars = this.code.split("");
    const charSpacing = this.width / (this.codeLength + 1);

    for (let i = 0; i < chars.length; i++) {
      ctx.save();

      // 位置和轻微旋转
      const x = charSpacing * (i + 1);
      const y = this.height / 2 + 5;
      const rotate = (Math.random() - 0.5) * 15; // 轻微旋转

      ctx.translate(x, y);
      ctx.rotate((rotate * Math.PI) / 180);

      // 设置字体样式
      ctx.font = `bold ${this.fontSize}px "Segoe UI", Arial, sans-serif`;

      // 科技蓝渐变色文字
      const textGradient = ctx.createLinearGradient(-10, -15, 10, 15);
      textGradient.addColorStop(0, "#1e40af"); // 深蓝
      textGradient.addColorStop(1, "#3b82f6"); // 亮蓝
      ctx.fillStyle = textGradient;

      // 绘制文字
      ctx.fillText(chars[i], -10, 10);
      ctx.restore();
    }

    // 4. 添加边框
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, this.width - 1, this.height - 1);

    return canvas;
  }

  // 获取验证码数据（返回code和base64图片）
  getCaptchaData() {
    // 先生成验证码文本
    const code = this.generateCode();
    // 再创建图片
    const canvas = this.createCanvas();

    return {
      code: code, // 4位验证码文本
      base64: canvas.toDataURL("image/png"),
    };
  }

  // 校验验证码（不区分大小写）
  validate(inputCode, realCode) {
    if (!inputCode || !realCode) return false;
    return inputCode.toUpperCase() === realCode.toUpperCase();
  }
}

// 创建默认实例
export const captcha = new CaptchaGenerator();

// 便捷函数
export const generateCaptcha = () => captcha.getCaptchaData();
export const validateCaptcha = (input, real) => captcha.validate(input, real);
