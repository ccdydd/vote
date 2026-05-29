<template>
  <view class="page">
    <view class="paper">
      <view v-if="loading" class="state">正在翻找今日 VOTE...</view>

      <view v-else-if="!topic" class="state">
        <text>{{ error || "暂无进行中的 VOTE" }}</text>
        <button @tap="loadCurrentVote">重新加载</button>
      </view>

      <template v-else>
        <view class="masthead">
          <text class="brand">VOTE</text>
          <text class="title">{{ topic.title }}</text>
          <text class="subtitle">Choose your side</text>
        </view>

        <view class="options">
          <view class="option" :class="{ selected: topic.userChoice === 'A' }" @tap="submitVote('A')">
            <image class="option-image" mode="aspectFill" :src="imageA" />
            <view class="option-body">
              <text class="option-name">{{ topic.optionA.name }}</text>
              <text class="option-count">{{ topic.optionA.count }} 票</text>
            </view>
          </view>

          <view class="option" :class="{ selected: topic.userChoice === 'B' }" @tap="submitVote('B')">
            <image class="option-image" mode="aspectFill" :src="imageB" />
            <view class="option-body">
              <text class="option-name">{{ topic.optionB.name }}</text>
              <text class="option-count">{{ topic.optionB.count }} 票</text>
            </view>
          </view>
        </view>

        <view class="result">
          <view class="result-head">
            <text>{{ percentA }}%</text>
            <text>票数对比</text>
            <text>{{ percentB }}%</text>
          </view>
          <view class="bar">
            <view class="bar-a" :style="{ width: `${percentA}%` }" />
            <view class="bar-b" :style="{ width: `${percentB}%` }" />
          </view>
          <view class="vote-counts">
            <text>{{ topic.optionA.name }}：{{ topic.optionA.count }} 票</text>
            <text>总票数：{{ total }} 票</text>
            <text>{{ topic.optionB.name }}：{{ topic.optionB.count }} 票</text>
          </view>
        </view>

        <view v-if="topic.hasVoted" class="voted">
          <text>你选择了：{{ userChoiceName }}</text>
        </view>
        <view v-else-if="!topic.canVote" class="voted ended">
          <text>本期 VOTE 已结束，仅展示结果</text>
        </view>
        <view v-else class="actions">
          <button class="vote-a" :loading="submitting === 'A'" @tap="submitVote('A')">
            {{ topic.optionA.name }}
          </button>
          <button class="vote-b" :loading="submitting === 'B'" @tap="submitVote('B')">
            {{ topic.optionB.name }}
          </button>
        </view>
      </template>
    </view>

    <button class="history-entry" @tap="goHistory">{{ historyButtonText }}</button>
  </view>
</template>

<script>
import { absoluteUrl, request } from "../../utils/request";

export default {
  data() {
    return {
      topicId: 0,
      fromHistory: false,
      loading: true,
      submitting: "",
      error: "",
      topic: null,
      imageA: "",
      imageB: "",
      percentA: 50,
      percentB: 50,
      total: 0,
      userChoiceName: "",
      historyButtonText: "查看往期 VOTE"
    };
  },
  onLoad(options = {}) {
    this.topicId = options.id ? Number(options.id) : 0;
    this.fromHistory = options.from === "history";
    this.historyButtonText = this.fromHistory ? "返回往期 VOTE" : "查看往期 VOTE";
    this.loadVote();
  },
  methods: {
    goHistory() {
      if (this.fromHistory) {
        uni.navigateBack({ delta: 1 });
        return;
      }
      uni.navigateTo({ url: "/pages/history/history" });
    },
    loadCurrentVote() {
      this.topicId = 0;
      this.loadVote();
    },
    loadVote() {
      this.loading = true;
      this.error = "";
      request({ url: this.topicId ? `/api/vote/${this.topicId}` : "/api/vote/current" })
        .then(topic => this.setTopic(topic))
        .catch(error => {
          this.topic = null;
          this.error = error.message || "加载失败";
        })
        .finally(() => {
          this.loading = false;
        });
    },
    submitVote(choice) {
      if (!this.topic || this.topic.hasVoted || this.submitting || !this.topic.canVote) return;
      this.submitting = choice;
      request({
        url: "/api/vote/submit",
        method: "POST",
        data: { topicId: this.topic.id, choice }
      })
        .then(response => {
          this.setTopic(response.data);
          uni.showToast({ title: "投票成功", icon: "success" });
        })
        .catch(error => {
          uni.showToast({ title: error.message || "投票失败", icon: "none" });
          this.loadVote();
        })
        .finally(() => {
          this.submitting = "";
        });
    },
    setTopic(topic) {
      const voteA = topic.optionA.count;
      const voteB = topic.optionB.count;
      const total = voteA + voteB;
      const percentA = total === 0 ? 50 : Math.round((voteA / total) * 100);
      this.topic = topic;
      this.total = total;
      this.percentA = percentA;
      this.percentB = 100 - percentA;
      this.userChoiceName = topic.userChoice === "A" ? topic.optionA.name : topic.userChoice === "B" ? topic.optionB.name : "";
      this.imageA = absoluteUrl(topic.optionA.image);
      this.imageB = absoluteUrl(topic.optionB.image);
    }
  }
};
</script>

<style scoped>
.page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  min-height: 100vh;
  padding: 24rpx 28rpx 28rpx;
  background: #ead8b8;
}

.paper {
  flex: 1;
  min-height: 0;
  padding: 36rpx 28rpx;
  border: 2rpx solid rgba(85, 54, 24, 0.2);
  border-radius: 18rpx;
  background: linear-gradient(90deg, rgba(117, 79, 39, 0.07) 1rpx, transparent 1rpx), linear-gradient(#f7edd6, #f1dfbd);
  background-size: 36rpx 36rpx, auto;
  box-shadow: 0 18rpx 44rpx rgba(77, 45, 18, 0.18);
}

.masthead {
  display: grid;
  justify-items: center;
  gap: 10rpx;
  margin: 6rpx 0 34rpx;
  text-align: center;
}

.brand {
  color: #5b3518;
  font-size: 34rpx;
  font-weight: 900;
  letter-spacing: 6rpx;
}

.title {
  color: #2f2116;
  font-size: 44rpx;
  font-weight: 900;
  line-height: 1.22;
}

.subtitle {
  color: #8a643d;
  font-size: 22rpx;
  font-weight: 700;
}

.options,
.actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.option {
  overflow: hidden;
  border: 3rpx solid #6d4a28;
  border-radius: 10rpx;
  background: #fff8e8;
  box-shadow: 7rpx 7rpx 0 rgba(94, 62, 31, 0.18);
}

.option.selected {
  border-color: #2f6f47;
}

.option-image {
  width: 100%;
  height: 270rpx;
  background: #d5bd91;
}

.option-body {
  display: grid;
  gap: 8rpx;
  padding: 18rpx;
}

.option-name {
  color: #2f2116;
  font-size: 30rpx;
  font-weight: 850;
}

.option-count {
  color: #7a5835;
  font-size: 24rpx;
}

.result {
  margin-top: 34rpx;
  padding: 24rpx;
  border: 2rpx dashed rgba(91, 53, 24, 0.38);
  border-radius: 12rpx;
  background: rgba(255, 248, 232, 0.74);
}

.result-head,
.vote-counts {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #4b3320;
  font-size: 24rpx;
  font-weight: 800;
}

.vote-counts {
  margin-top: 18rpx;
  font-size: 23rpx;
}

.bar {
  display: flex;
  height: 28rpx;
  overflow: hidden;
  border: 2rpx solid #4b3320;
  border-radius: 999rpx;
  background: #dfc89d;
  margin-top: 18rpx;
}

.bar-a {
  background: #315f72;
}

.bar-b {
  background: #9b3d2c;
}

.actions {
  margin-top: 24rpx;
}

button {
  box-sizing: border-box;
  width: 100%;
  height: 72rpx;
  line-height: 72rpx;
  margin: 0;
  padding: 0 12rpx;
  border-radius: 10rpx;
  color: #fff8e8;
  background: #5b3518;
  font-size: 27rpx;
  font-weight: 900;
}

.vote-a {
  background: #315f72;
}

.vote-b {
  background: #9b3d2c;
}

.voted {
  margin-top: 32rpx;
  padding: 24rpx;
  border-radius: 12rpx;
  color: #25583a;
  background: #e2f0d0;
  font-size: 28rpx;
  font-weight: 850;
  text-align: center;
}

.voted.ended {
  color: #6d3b21;
  background: #f5dfbd;
}

.history-entry {
  color: #3d2818;
  background: #f7edd6;
}

.state {
  display: grid;
  place-items: center;
  gap: 24rpx;
  min-height: 70vh;
  color: #6b4a2c;
  font-size: 28rpx;
  text-align: center;
}
</style>
