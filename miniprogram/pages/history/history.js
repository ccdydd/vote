const app = getApp();

Page({
  data: {
    keyword: "",
    loading: true,
    votes: []
  },

  onLoad() {
    this.loadVotes();
  },

  onKeywordInput(event) {
    this.setData({ keyword: event.detail.value });
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadVotes(), 300);
  },

  goVote(event) {
    const id = Number(event.currentTarget.dataset.id);
    wx.navigateTo({ url: `/pages/vote/vote?id=${id}&from=history` });
  },

  loadVotes() {
    this.setData({ loading: true });
    const keyword = encodeURIComponent(this.data.keyword.trim());
    this.request(`/api/vote/history${keyword ? `?keyword=${keyword}` : ""}`)
      .then(votes => {
        const apiBase = app.globalData.apiBase;
        this.setData({
          votes: votes.map(vote => ({
            ...vote,
            imageA: this.toAbsoluteUrl(apiBase, vote.optionA.image),
            imageB: this.toAbsoluteUrl(apiBase, vote.optionB.image)
          }))
        });
      })
      .catch(error => {
        wx.showToast({ title: error.message || "加载失败", icon: "none" });
      })
      .finally(() => this.setData({ loading: false }));
  },

  toAbsoluteUrl(apiBase, url) {
    if (!url) return "";
    if (/^https?:\/\//.test(url)) return url;
    return `${apiBase}${url}`;
  },

  request(url) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${app.globalData.apiBase}${url}`,
        method: "GET",
        header: {
          "content-type": "application/json",
          "x-openid": app.globalData.openid
        },
        success: response => {
          if (response.statusCode >= 200 && response.statusCode < 300) {
            resolve(response.data);
            return;
          }
          reject(new Error(response.data && response.data.message ? response.data.message : "请求失败"));
        },
        fail: reject
      });
    });
  }
});
