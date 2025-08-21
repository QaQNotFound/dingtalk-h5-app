// src/services/user.js
import { reactive } from 'vue';
import { showToast } from './appState.js';

export const user = reactive({
  userName: '...',
  userId: null,
  userRole: null,
  corpId: '', // corpId 会在 App.vue 中被首先填充
});

export function login() {
  return new Promise((resolve, reject) => {
    if (!user.corpId) {
      return reject(new Error("CorpId 未设置，无法登录"));
    }
    window.dd.runtime.permission.requestAuthCode({ corpId: user.corpId })
      .then(res => {
        return fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ authCode: res.code })
        });
      })
      .then(res => res.json())
      .then(data => {
        if (data.nick) {
          user.userName = data.nick;
          user.userId = data.userId;
          resolve();
        } else {
          showToast('登录失败', 'error');
          reject('Login failed');
        }
      })
      .catch(err => {
        showToast('获取授权码或登录失败', 'error');
        reject(err);
      });
  });
}