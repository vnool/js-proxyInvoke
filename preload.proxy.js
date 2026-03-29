const ObjectProxy = require('../utils/ObjectProxy.js');
//请从document的js中，调用本代码  。（非preload中）

function proxy(MAIN) {
  //无条件发送调用消息给main进程
  var MAINx = new ObjectProxy({}, {

    unExistsCall: async (target, methodName, args) => {
      //console.log(`🚫 MAIN CALL: ${methodName}`, args);

      if (methodName == 'callMain') {
        methodName = args[0];
        args = args[1];
      } else {
        args = args[0];
      }
      if (MAIN[methodName]) //是否自带的
      {
        return await MAIN[methodName](args);
      }
      return await MAIN.callMain(methodName, args);
      //return `自定义默认响应999`;
    },

    onError: (target, fn, err) => {
      console.log(`🔥 ERROR in ${target}: ${prop}`, err.message);
    }
  });

  if (MAIN.ipcRenderer) {
    MAINx.ipcRenderer = MAIN.ipcRenderer; //在渲染层，使用ipcRenderer
    MAINx.on = MAIN.ipcRenderer.on;
  }

  return MAINx;
}

module.exports = {
  proxy: proxy
}