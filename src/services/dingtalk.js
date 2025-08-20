/**
 * 封装一个函数，专门用于配置和鉴权钉钉JSAPI
 * @returns {Promise<string>} 返回一个 Promise，成功时会返回 corpId
 */
export function configDingTalkJSAPI() {
  // 返回一个 Promise，这样我们就可以在页面中等待鉴权完成
  return new Promise((resolve, reject) => {
    // 1. 获取当前页面的 URL (这和旧代码里的逻辑一样)
    const currentUrl = window.location.href.split('#')[0];

    // 2. 向我们的后端请求签名所需的信息
    // 注意：这里 fetch 的是相对路径 '/api/get_jsapi_config'
    // 这需要前端和后端服务一起启动，并且前端能正确代理请求到后端
    fetch('/api/get_jsapi_config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: currentUrl })
    })
    .then(response => response.json())
    .then(config => {
      if (!window.dd) {
         const errorMsg = '钉钉 JSAPI (dd object) 未加载。';
         console.error(errorMsg);
         alert(errorMsg + '请检查网络或刷新页面。');
         reject(new Error(errorMsg));
         return;
      }

      // 3. 调用钉钉的 dd.config 方法进行鉴权
      window.dd.config({
        agentId: config.agentId,
        corpId: config.corpId,
        timeStamp: config.timeStamp,
        nonceStr: config.nonceStr,
        signature: config.signature,
        jsApiList: [
          // 先把我们这个页面需要用到的两个API放进来
          'biz.contact.complexPicker',
          'biz.util.scan'
        ]
      });

      // 4. 设置成功和失败的回调
      window.dd.ready(() => {
        console.log('钉钉JSAPI鉴权成功！');
        resolve(config.corpId); // 鉴权成功，把 corpId 传递出去
      });

      window.dd.error((err) => {
        console.error('钉钉JSAPI鉴权失败:', err);
        alert('钉钉JSAPI鉴权失败，请检查配置或刷新重试。');
        reject(err); // 鉴权失败
      });
    })
    .catch(error => {
      console.error('请求JSAPI配置失败:', error);
      alert('无法从后端获取JSAPI配置，请检查后端服务是否正常。');
      reject(error);
    });
  });
}