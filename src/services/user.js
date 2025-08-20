// src/services/user.js
import { reactive } from 'vue'

// 创建一个响应式的 "user" 对象
// "reactive" 能确保任何地方用到这个对象时，数据都是最新的
export const user = reactive({
  isLoggedIn: false,
  userId: null,
  userName: '未知用户',
  // 以后还可以添加角色等信息
  // role: null
});

/**
 * 封装一个函数，专门用于登录并获取用户信息
 * @param {string} corpId - 从JSAPI鉴权中获取的企业ID
 */
export function login() {
  return new Promise((resolve, reject) => {
    if (!window.dd) {
      return reject(new Error('钉钉环境未准备好'));
    }

    // 1. 调用钉钉API获取免登授权码
    window.dd.runtime.permission.requestAuthCode({
      corpId: user.corpId, // corpId 我们稍后会存进来
      onSuccess: (res) => {
        // 2. 将授权码发送到我们的后端 /api/login
        fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ authCode: res.code })
        })
        .then(response => response.json())
        .then(data => {
          if (data.userId) {
            // 3. 登录成功，更新我们的全局 "user" 对象
            user.isLoggedIn = true;
            user.userId = data.userId;
            user.userName = data.nick;
            console.log(`登录成功，欢迎您：${user.userName}`);
            resolve(user); // 成功
          } else {
            alert('后端登录失败: ' + (data.error || '未知错误'));
            reject(data);
          }
        })
        .catch(err => {
          alert('请求后端登录接口失败');
          reject(err);
        });
      },
      onFail: (err) => {
        alert('获取钉钉授权码失败: ' + JSON.stringify(err));
        reject(err);
      }
    });
  });
}