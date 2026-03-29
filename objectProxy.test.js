const EnhancedProxy = require('./ObjectProxy');
// 创建代理对象
const obj = new EnhancedProxy({}, {
  /**
   * beforeCall - 所有函数调用前执行
   * @param {Object} target - 目标对象
   * @param {string} methodName - 方法名
   * @param {Array} args - 参数数组
   * @param {boolean} exists - 是否是存在的方法
   */
  beforeCall: (target, methodName, args) => {
    console.log(`📞 BEFORE CALL : ${methodName}`, args);

    // 可以取消调用或修改参数
    if (methodName === 'dangerousMethod') {
      return {
        cancel: true,
        returnValue: '危险方法调用被取消'
      };
    }

    // 修改参数示例
    if (methodName === 'processData') {
      return {
        args: args.map(arg => typeof arg === 'number' ? arg * 2 : arg)
      };
    }
  },

  /**
   * afterCall - 所有函数调用后执行
   * @param {Object} target - 目标对象
   * @param {string} methodName - 方法名
   * @param {Array} args - 参数数组
   * @param {any} result - 调用结果
   * @param {Error} error - 错误对象
   * @param {boolean} exists - 是否是存在的方法
   */
  afterCall: (target, methodName, result) => {

    console.log(`✅ AFTER CALL SUCCESS :  ${methodName} ->`, result);

  },

  /**
   * unExistsCall - 专门处理不存在的方法
   * @param {Object} target - 目标对象
   * @param {string} methodName - 方法名
   * @param {Array} args - 参数数组
   */
  unExistsCall: (target, methodName, args) => {
    console.log(`🚫 UNEXISTS CALL: ${methodName}`, args);


    if (methodName.endsWith('Async')) {
      return Promise.resolve(`模拟异步响应: ${methodName}`);
    }

    return `自定义默认响应: ${methodName}(${args.join(', ')})`;
  },

  onError: (target, fn, err) => {
    console.log(`🔥 ERROR in ${target}: ${prop}`, error.message);
  }
});

// 测试不存在的方法
console.log('=== 测试不存在的方法 ===');
console.log(obj.getUserInfo()); // null
console.log(obj.setName('John')); // true
console.log(obj.isActive()); // false
console.log(obj.anyMethod(1, 2, 3)); // "自定义默认响应: anyMethod(1, 2, 3)"


// 测试异步不存在的方法
obj.fetchDataAsync().then(console.log); // Promise

// 测试存在的方法
console.log('\n=== 测试存在的方法 ===');
obj.existingMethod = function() {
  return '这是真实的方法';
};
console.log(obj.existingMethod()); // 正常调用

obj.processData = function(a, b, c) {
  return a + b + c;
};
console.log(obj.processData(1, 2, 3)); // 参数被修改为 [2, 4, 6]，结果是 12

obj.dangerousMethod = function() {
  return '这不会被执行';
};
console.log(obj.dangerousMethod()); // "危险方法调用被取消"
