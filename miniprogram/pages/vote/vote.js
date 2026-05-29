const app = getApp();

Page({
  data: {
    loading: true,
    submitting: "",
    error: "",
    topic: null,
    imageA: "",
    imageB: "",
    percentA: 50,
    percentB: 50,
    total: 0
  },

  onLoad(options) {
    this.topicId = options && options.id ? Number(options.id) : 0;
    this.fromHistory = options && options.from === "history";
    this.setData({
      historyButtonText: this.fromHistory ? "返回往期 VOTE" : "查看往期 VOTE"
    });
    this.loadVote();
  },

  goHistory() {
    if (this.fromHistory) {
      wx.navigateBack({ delta: 1 });
      return;
    }
    wx.navigateTo({ url: "/pages/history/history" });
  },

  loadVote() {
    this.setData({ loading: true, error: "" });
    this.request({
      url: this.topicId ? `/api/vote/${this.topicId}` : "/api/vote/current",
      method: "GET"
    })
      .then(topic => this.setTopic(topic))
      .catch(error => {
        this.setData({ topic: null, error: error.message || "加载失败" });
      })
      .finally(() => this.setData({ loading: false }));
  },

  loadCurrentVote() {
    this.topicId = 0;
    this.loadVote();
  },

  submitVote(event) {
    if (!this.data.topic || this.data.topic.hasVoted || this.data.submitting) {
      return;
    }
    const choice = event.currentTarget.dataset.choice;
    this.setData({ submitting: choice });
    this.request({
      url: "/api/vote/submit",
      method: "POST",
      data: {
        topicId: this.data.topic.id,
        choice
      }
    })
      .then(response => {
        this.setTopic(response.data);
        wx.showToast({ title: "投票成功", icon: "success" });
      })
      .catch(error => {
        wx.showToast({ title: error.message || "投票失败", icon: "none" });
        this.loadVote();
      })
      .finally(() => this.setData({ submitting: "" }));
  },

  setTopic(topic) {
    const voteA = topic.optionA.count;
    const voteB = topic.optionB.count;
    const total = voteA + voteB;
    const percentA = total === 0 ? 50 : Math.round((voteA / total) * 100);
    const percentB = 100 - percentA;
    const apiBase = app.globalData.apiBase;

    this.setData({
      topic,
      total,
      percentA,
      percentB,
      userChoiceName:
        topic.userChoice === "A" ? topic.optionA.name : topic.userChoice === "B" ? topic.optionB.name : "",
      imageA: this.toAbsoluteUrl(apiBase, topic.optionA.image),
      imageB: this.toAbsoluteUrl(apiBase, topic.optionB.image)
    });
  },

  toAbsoluteUrl(apiBase, url) {
    if (!url) return "";
    if (/^https?:\/\//.test(url)) return url;
    return `${apiBase}${url}`;
  },

  request({ url, method, data }) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${app.globalData.apiBase}${url}`,
        method,
        data,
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
