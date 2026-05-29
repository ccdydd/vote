const topicList = document.querySelector("#topicList");
const createForm = document.querySelector("#createForm");
const summary = document.querySelector("#summary");
const toast = document.querySelector("#toast");
const refreshBtn = document.querySelector("#refreshBtn");
const resultModal = document.querySelector("#resultModal");
const resultTitle = document.querySelector("#resultTitle");
const resultBody = document.querySelector("#resultBody");
const closeResultBtn = document.querySelector("#closeResultBtn");
const adminTokenKey = "voteAdminToken";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function token() {
  return localStorage.getItem(adminTokenKey) || "";
}

function askToken() {
  const value = prompt("请输入后台管理 Token") || "";
  if (value) localStorage.setItem(adminTokenKey, value);
  return value;
}

async function request(url, options = {}) {
  let currentToken = token();
  let response = await fetch(url, {
    ...options,
    headers: { ...(currentToken ? { "x-admin-token": currentToken } : {}), ...(options.headers || {}) }
  });
  if (response.status === 401) {
    localStorage.removeItem(adminTokenKey);
    currentToken = askToken();
    if (currentToken) {
      response = await fetch(url, {
        ...options,
        headers: { "x-admin-token": currentToken, ...(options.headers || {}) }
      });
    }
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "请求失败");
  return payload;
}

async function upload(file) {
  if (!file) return "";
  const data = new FormData();
  data.append("file", file);
  const payload = await request("/admin/upload", { method: "POST", body: data });
  return payload.url;
}

function formatDate(value) {
  if (!value) return "未设置";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function fromDateTimeLocal(value) {
  return value ? new Date(value).toISOString().slice(0, 19) : null;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderTopic(topic) {
  const image = topic.optionA.image || topic.optionB.image || "/uploads/placeholder-a.svg";
  return `
    <article class="topic">
      <img src="${image}" alt="${escapeHtml(topic.title)}">
      <div>
        <h3>${escapeHtml(topic.title)}</h3>
        <div class="meta">
          <span class="badge ${topic.status === "active" ? "active" : ""}">${topic.status === "active" ? "进行中" : "已停用"}</span>
          <span class="badge ${topic.showOnFrontend ? "featured" : ""}">${topic.showOnFrontend ? "前端展示中" : "未展示"}</span>
          <span>总票数：${topic.total}</span>
          <span>${escapeHtml(topic.optionA.name)}：${topic.optionA.count} 票 (${topic.optionA.percent}%)</span>
          <span>${escapeHtml(topic.optionB.name)}：${topic.optionB.count} 票 (${topic.optionB.percent}%)</span>
          <span>开始：${formatDate(topic.startTime)}</span>
          <span>结束：${formatDate(topic.endTime)}</span>
        </div>
        <div class="bar">
          <div class="bar-a" style="width:${topic.optionA.percent}%"></div>
          <div class="bar-b" style="width:${topic.optionB.percent}%"></div>
        </div>
        <div class="inline-edit">
          <label>结束时间<input type="datetime-local" value="${toDateTimeLocal(topic.endTime)}" data-end-input="${topic.id}"></label>
          <button class="ghost" data-save-end="${topic.id}">保存结束时间</button>
        </div>
      </div>
      <div class="actions">
        <button class="ghost" data-result="${topic.id}">结果</button>
        <button class="ghost" data-display="${topic.id}">${topic.showOnFrontend ? "当前展示" : "展示到前端"}</button>
        <button class="ghost" data-toggle="${topic.id}" data-status="${topic.status}">${topic.status === "active" ? "停用" : "启用"}</button>
        <button class="danger" data-delete="${topic.id}">删除</button>
      </div>
    </article>`;
}

async function loadTopics() {
  const topics = await request("/admin/vote/list");
  summary.textContent = `${topics.length} 个 VOTE`;
  topicList.innerHTML = topics.length ? topics.map(renderTopic).join("") : '<div class="empty">暂无 VOTE</div>';
}

function renderResult({ topic, records }) {
  resultTitle.textContent = topic.title;
  resultBody.innerHTML = `
    <div class="result-grid">
      <div class="result-stat"><strong>${topic.optionA.count}</strong><span>${escapeHtml(topic.optionA.name)} (${topic.optionA.percent}%)</span></div>
      <div class="result-stat"><strong>${topic.optionB.count}</strong><span>${escapeHtml(topic.optionB.name)} (${topic.optionB.percent}%)</span></div>
      <div class="result-stat"><strong>${topic.total}</strong><span>总票数</span></div>
    </div>
    <h3>投票记录</h3>
    ${records.length ? records.map(r => `<div class="record"><span>${escapeHtml(r.openid)}</span><strong>${r.choice}</strong><time>${formatDate(r.createdAt)}</time></div>`).join("") : '<div class="empty">暂无投票记录</div>'}
  `;
  resultModal.classList.add("show");
}

createForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(createForm);
  const submitter = createForm.querySelector("button[type='submit']");
  submitter.disabled = true;
  submitter.textContent = "发布中...";
  try {
    const optionAImage = await upload(data.get("optionAFile"));
    const optionBImage = await upload(data.get("optionBFile"));
    await request("/admin/vote/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: data.get("title"),
        optionAName: data.get("optionAName"),
        optionAImage,
        optionBName: data.get("optionBName"),
        optionBImage,
        startTime: fromDateTimeLocal(data.get("startTime")),
        endTime: fromDateTimeLocal(data.get("endTime")),
        status: data.get("enabled") ? "active" : "inactive"
      })
    });
    createForm.reset();
    createForm.enabled.checked = true;
    await loadTopics();
    showToast("已发布");
  } catch (error) {
    showToast(error.message);
  } finally {
    submitter.disabled = false;
    submitter.textContent = "发布";
  }
});

topicList.addEventListener("click", async event => {
  const result = event.target.closest("[data-result]");
  const display = event.target.closest("[data-display]");
  const saveEnd = event.target.closest("[data-save-end]");
  const toggle = event.target.closest("[data-toggle]");
  const remove = event.target.closest("[data-delete]");
  try {
    if (result) renderResult(await request(`/admin/vote/result/${result.dataset.result}`));
    if (display) {
      await request(`/admin/vote/${display.dataset.display}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ showOnFrontend: true }) });
      await loadTopics();
      showToast("已展示到前端");
    }
    if (saveEnd) {
      const input = topicList.querySelector(`[data-end-input="${saveEnd.dataset.saveEnd}"]`);
      await request(`/admin/vote/${saveEnd.dataset.saveEnd}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endTime: fromDateTimeLocal(input.value) }) });
      await loadTopics();
      showToast("结束时间已保存");
    }
    if (toggle) {
      await request(`/admin/vote/${toggle.dataset.toggle}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: toggle.dataset.status === "active" ? "inactive" : "active" }) });
      await loadTopics();
      showToast("状态已更新");
    }
    if (remove && confirm("确定删除这个 VOTE？")) {
      await request(`/admin/vote/${remove.dataset.delete}`, { method: "DELETE" });
      await loadTopics();
      showToast("已删除");
    }
  } catch (error) {
    showToast(error.message);
  }
});

closeResultBtn.addEventListener("click", () => resultModal.classList.remove("show"));
resultModal.addEventListener("click", event => {
  if (event.target === resultModal) resultModal.classList.remove("show");
});
refreshBtn.addEventListener("click", loadTopics);
loadTopics().catch(error => showToast(error.message));
