// src/services/dingtalk.js
import { showToast } from './appState.js';

export function configDingTalkJSAPI(config) { // 参数变为接收完整的config对象
  return new Promise((resolve, reject) => {
    window.dd.config({
      agentId: config.agentId,
      corpId: config.corpId,
      timeStamp: config.timeStamp,
      nonceStr: config.nonceStr,
      signature: config.signature,
      jsApiList: [ 'runtime.permission.requestAuthCode', 'biz.contact.complexPicker', 'biz.navigation.close', 'biz.util.scan', 'biz.util.chooseImage', 'biz.util.uploadFile', 'biz.util.previewImage' ]
    });

    window.dd.ready(() => {
      console.log('dd.config 鉴权成功');
      resolve();
    });

    window.dd.error((err) => {
      showToast('JSAPI鉴权失败: ' + JSON.stringify(err), 'error');
      reject(err);
    });
  });
}