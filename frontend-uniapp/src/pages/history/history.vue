<template>
  <view class="page">
    <view class="paper">
      <view class="masthead">
        <text class="brand">VOTE ARCHIVE</text>
        <text class="title">往期 VOTE</text>
      </view>

      <view class="search">
        <input v-model="keyword" placeholder="搜索每期 VOTE 标题" confirm-type="search" @input="onKeywordInput" @confirm="loadVotes" />
        <button class="search-btn" @tap="loadVotes">搜索</button>
      </view>

      <view v-if="loading" class="state">正在翻阅档案...</view>
      <view v-else-if="votes.length === 0" class="state">没有找到对应 VOTE</view>

      <view v-else class="vote-list">
        <view v-for="item in votes" :key="item.id" class="vote-card" @tap="goVote(item.id)">
          <view class="vote-head">
            <text class="vote-title">{{ item.title }}</text>
            <text class="badge" :class="{ active: item.status === 'active' }">
              {{ item.status === "active" ? "进行中" : "已停用" }}
            </text>
          </view>
          <view class="vote-images">
            <image mode="aspectFill" :src="item.imageA" />
            <image mode="aspectFill" :src="item.imageB" />
          </view>
          <view class="result-head">
            <text>{{ item.optionA.percent }}%</text>
            <text>票数对比</text>
            <text>{{ item.optionB.percent }}%</text>
          </view>
          <view class="bar">
            <view class="bar-a" :style="{ width: `${item.optionA.percent}%` }" />
            <view class="bar-b" :style="{ width: `${item.optionB.percent}%` }" />
          </view>
          <view class="vote-counts">
            <text>{{ item.optionA.name }}：{{ item.optionA.count }} 票</text>
            <text>总票数：{{ item.total }} 票</text>
            <text>{{ item.optionB.name }}：{{ item.optionB.count }} 票</text>
          </view>
          <view class="detail">
            <text>{{ item.optionA.name }}：{{ item.optionA.count }} 票</text>
            <text>{{ item.optionB.name }}：{{ item.optionB.count }} 票</text>
            <text v-if="item.hasVoted">你选择了：{{ item.userChoice }}</text>
            <text class="hint">点击进入本期 VOTE</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { absoluteUrl, request } from "../../utils/request";

export default {
  data() {
    return {
      keyword: "",
      loading: true,
      votes: [],
      searchTimer: null
    };
  },
  onLoad() {
    this.loadVotes();
  },
  methods: {
    onKeywordInput() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadVotes(), 300);
    },
    goVote(id) {
      uni.navigateTo({ url: `/pages/vote/vote?id=${id}&from=history` });
    },
    loadVotes() {
      this.loading = true;
      const keyword = encodeURIComponent(this.keyword.trim());
      request({ url: `/api/vote/history${keyword ? `?keyword=${keyword}` : ""}` })
        .then(votes => {
          this.votes = votes.map(vote => ({
            ...vote,
            imageA: absoluteUrl(vote.optionA.image),
            imageB: absoluteUrl(vote.optionB.image)
          }));
        })
        .catch(error => {
          uni.showToast({ title: error.message || "加载失败", icon: "none" });
        })
        .finally(() => {
          this.loading = false;
        });
    }
  }
};
</script>

<style scoped>
.page {
  box-sizing: border-box;
  width: 100vw;
  min-height: 100vh;
  overflow-x: hidden;
  padding: 22rpx 20rpx 30rpx;
  background: #ead8b8;
}

.paper {
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100vh - 56rpx);
  overflow: hidden;
  padding: 28rpx 20rpx;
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
  margin-bottom: 28rpx;
  text-align: center;
}

.brand {
  color: #5b3518;
  font-size: 28rpx;
  font-weight: 900;
  letter-spacing: 4rpx;
}

.title {
  color: #2f2116;
  font-size: 42rpx;
  font-weight: 900;
}

.search {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12rpx;
  width: 100%;
  margin-bottom: 24rpx;
}

.search input,
.search button {
  box-sizing: border-box;
  width: 100%;
  height: 76rpx;
  margin: 0;
  padding: 0 16rpx;
  border: 2rpx solid #6d4a28;
  border-radius: 10rpx;
  color: #2f2116;
  background: #fff8e8;
  font-size: 28rpx;
}

.search button {
  color: #fff8e8;
  background: #5b3518;
  font-weight: 900;
}

.vote-list {
  display: grid;
  gap: 22rpx;
}

.vote-card {
  box-sizing: border-box;
  width: 100%;
  padding: 22rpx;
  border: 3rpx solid #6d4a28;
  border-radius: 12rpx;
  background: rgba(255, 248, 232, 0.82);
  box-shadow: 6rpx 6rpx 0 rgba(94, 62, 31, 0.15);
}

.vote-head,
.result-head,
.vote-counts {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  color: #4b3320;
  font-size: 24rpx;
  font-weight: 800;
}

.vote-title {
  color: #2f2116;
  font-size: 30rpx;
  font-weight: 900;
}

.badge {
  flex: 0 0 auto;
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  color: #fff8e8;
  background: #85613d;
  font-size: 22rpx;
}

.badge.active {
  background: #2f6f47;
}

.vote-images {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
  margin: 16rpx 0;
}

.vote-images image {
  width: 100%;
  height: 160rpx;
  border-radius: 8rpx;
  background: #d5bd91;
}

.bar {
  display: flex;
  height: 24rpx;
  overflow: hidden;
  border: 2rpx solid #4b3320;
  border-radius: 999rpx;
  background: #dfc89d;
  margin-top: 14rpx;
}

.bar-a {
  background: #315f72;
}

.bar-b {
  background: #9b3d2c;
}

.vote-counts,
.detail {
  margin-top: 14rpx;
  color: #5b3518;
  font-size: 22rpx;
}

.detail {
  display: grid;
  gap: 8rpx;
  padding-top: 16rpx;
  border-top: 2rpx dashed rgba(91, 53, 24, 0.34);
}

.hint {
  color: #8a643d;
}

.state {
  display: grid;
  place-items: center;
  min-height: 360rpx;
  color: #6b4a2c;
  font-size: 28rpx;
  text-align: center;
}
</style>
