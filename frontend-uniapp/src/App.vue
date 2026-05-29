<script>
export default {
  onLaunch() {
    const cachedOpenid = uni.getStorageSync("demoOpenid");
    if (!cachedOpenid) {
      uni.setStorageSync("demoOpenid", `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`);
    }
  }
};
</script>

<style>
page {
  min-height: 100%;
  color: #2f2116;
  background: #ead8b8;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
</style>
