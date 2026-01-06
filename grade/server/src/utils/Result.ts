/**
 * 统一返回结果类
 */
export class Result<T = any> {
  code: number; // 编码：1成功，0为失败
  msg: string; // 错误信息
  data: T | null; // 数据

  constructor(code: number, msg: string, data: T | null = null) {
    this.code = code;
    this.msg = msg;
    this.data = data;
  }

  /**
   * 成功返回（无数据）
   */
  static success(): Result<null> {
    return new Result(1, "success", null);
  }

  /**
   * 成功返回（带数据）
   */
  static successData<T>(data: T): Result<T> {
    return new Result(1, "success", data);
  }

  /**
   * 失败返回
   */
  static error(msg: string): Result<null> {
    return new Result(0, msg, null);
  }
}

export default Result;