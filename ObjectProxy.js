/**
 * EnhancedProxy  ——  零依赖、支持异步、可深度代理
 * 1. beforeCall(target, methodName, args)
 * 2. afterCall(target, methodName, result)
 * 3. unExistsCall(target, methodName, args)
 * 4. onError(target, methodName, err)
 * -------------------------------------------------
 * 使用：
 *   const api = new EnhancedProxy(originalObject, aspects, { deep: false });
 */
class EnhancedProxy {
  constructor(target, aspects = {}, { deep = false } = {}) {
    this.target   = target;
    this.aspects  = aspects;
    this.deep     = deep;
    return this._createProxy(target);
  }

  /* 创建代理的核心逻辑 */
  _createProxy(obj) {
    const self = this;
    return new Proxy(obj, {
      get(_t, prop, receiver) {
        // 保留 Symbol / constructor 等透传
        if (typeof prop === 'symbol' || prop === 'constructor') {
          return Reflect.get(_t, prop, receiver);
        }

        const has     = Object.prototype.hasOwnProperty.call(_t, prop);
        const value   = Reflect.get(_t, prop, receiver);

        /* 1. 非函数成员 ----------------------------------------------------*/
        if (typeof value !== 'function') {
          // 深度代理纯对象 / 数组
          if (self.deep && value !== null && typeof value === 'object') {
            return self._createProxy(value);
          }
          // 属性不存在 && 用户给了 unExistsCall → 返回 fallback 函数
          if (!has && self.aspects.unExistsCall) {
            return function (...args) {
              return self.aspects.unExistsCall(self.target, prop, args);
            };
          }
          // 否则原样返回
          return value;
        }

        /* 2. 是函数：包装 before / after / onError ------------------------*/
        return function (...args) {
          // before
          if (self.aspects.beforeCall) {
            self.aspects.beforeCall(self.target, prop, args);
          }

          try {
            // 保持 this 指向 receiver（即代理对象本身）
            const result = value.apply(receiver, args);

            // 异步函数：在 Promise 链上追加 after / error
            if (result && typeof result.then === 'function') {
              return result
                .then(res => {
                  if (self.aspects.afterCall) {
                    self.aspects.afterCall(self.target, prop, res);
                  }
                  return res;
                })
                .catch(err => {
                  if (self.aspects.onError) {
                    self.aspects.onError(self.target, prop, err);
                  }
                  throw err;
                });
            }

            // 同步函数
            if (self.aspects.afterCall) {
              self.aspects.afterCall(self.target, prop, result);
            }
            return result;
          } catch (err) {
            if (self.aspects.onError) {
              self.aspects.onError(self.target, prop, err);
            }
            throw err;
          }
        };
      }
    });
  }
}

/* -------------- 导出 CommonJS / ESM -------------- */
// CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EnhancedProxy;
}
// ESM
//export default EnhancedProxy;
