import { config } from "../config";

export function absoluteUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//.test(url)) return url;
  return `${config.apiBase}${url}`;
}

export function request({ url, method = "GET", data = {} }) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${config.apiBase}${url}`,
      method,
      data,
      header: {
        "content-type": "application/json",
        "x-openid": uni.getStorageSync("demoOpenid") || "demo-openid"
      },
      success(response) {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(response.data);
          return;
        }
        reject(new Error(response.data?.message || "请求失败"));
      },
      fail: reject
    });
  });
}
