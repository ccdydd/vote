const config = require("./config");

App({
  globalData: {
    apiBase: config.apiBase,
    openid: ""
  },

  onLaunch() {
    const cachedOpenid = wx.getStorageSync("demoOpenid");
    if (cachedOpenid) {
      this.globalData.openid = cachedOpenid;
      return;
    }

    const demoOpenid = `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    wx.setStorageSync("demoOpenid", demoOpenid);
    this.globalData.openid = demoOpenid;

    // 生产环境可在这里调用 wx.login，把 code 交给后端换取真实 openid。
  }
});
