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
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function getAdminToken() {
  return window.localStorage.getItem(adminTokenKey) || "";
}

function askAdminToken() {
  const token = window.prompt("请输入后台管理 Token") || "";
  if (token) {
    window.localStorage.setItem(adminTokenKey, token);
  }
  return token;
}

async function request(url, options = {}) {
  const token = getAdminToken();
  let response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "x-admin-token": token } : {}),
      ...(options.headers || {})
    },
    ...options
  });
  if (response.status === 401) {
    window.localStorage.removeItem(adminTokenKey);
    const nextToken = askAdminToken();
    if (nextToken) {
      response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": nextToken,
          ...(options.headers || {})
        },
        ...options
      });
    }
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "请求失败");
  }
  return payload;
}

function fileToDataUrl(file) {
  if (!file) return Promise.resolve("");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function upload(file) {
  if (!file) return "";
  const dataUrl = await fileToDataUrl(file);
  const payload = await request("/admin/upload", {
    method: "POST",
    body: JSON.stringify({ fileName: file.name, dataUrl })
  });
  return payload.url;
}

function percent(a, b) {
  const total = a + b;
  return total === 0 ? 50 : Math.round((a / total) * 100);
}

function formatDate(value) {
  if (!value) return "未设置";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function fromDateTimeLocal(value) {
  return value ? new Date(value).toISOString() : "";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderTopic(topic) {
  const percentA = topic.percent_a ?? percent(topic.vote_a_count, topic.vote_b_count);
  const percentB = topic.percent_b ?? 100 - percentA;
  const statusText = topic.status === "active" ? "进行中" : "已停用";
  const displayText = topic.show_on_frontend ? "前端展示中" : "未展示";
  const image = topic.option_a_image || topic.option_b_image || "/uploads/placeholder-a.svg";

  return `
    <article class="topic">
      <img src="${image}" alt="${escapeHtml(topic.title)}">
      <div>
        <h3>${escapeHtml(topic.title)}</h3>
        <div class="meta">
          <span class="badge ${topic.status === "active" ? "active" : ""}">${statusText}</span>
          <span class="badge ${topic.show_on_frontend ? "featured" : ""}">${displayText}</span>
          <span>总票数：${topic.total_count}</span>
          <span>A：${topic.vote_a_count} 票 (${percentA}%)</span>
          <span>B：${topic.vote_b_count} 票 (${percentB}%)</span>
          <span>开始：${formatDate(topic.start_time)}</span>
          <span>结束：${formatDate(topic.end_time)}</span>
        </div>
        <div class="bar" aria-label="票数比例">
          <div class="bar-a" style="width: ${percentA}%"></div>
          <div class="bar-b" style="width: ${percentB}%"></div>
        </div>
        <div class="inline-edit">
          <label>
            结束时间
            <input type="datetime-local" value="${toDateTimeLocal(topic.end_time)}" data-end-input="${topic.id}">
          </label>
          <button class="ghost" data-save-end="${topic.id}">保存结束时间</button>
        </div>
      </div>
      <div class="actions">
        <button class="ghost" data-result="${topic.id}">结果</button>
        <button class="ghost" data-display="${topic.id}">
          ${topic.show_on_frontend ? "当前展示" : "展示到前端"}
        </button>
        <button class="ghost" data-toggle="${topic.id}" data-status="${topic.status}">
          ${topic.status === "active" ? "停用" : "启用"}
        </button>
        <button class="danger" data-delete="${topic.id}">删除</button>
      </div>
    </article>
  `;
}

async function loadTopics() {
  const topics = await request("/admin/vote/list");
  summary.textContent = `${topics.length} 个投票`;
  topicList.innerHTML = topics.length ? topics.map(renderTopic).join("") : '<div class="empty">暂无投票</div>';
}

function renderResult({ topic, records }) {
  const percentA = topic.percent_a;
  const percentB = topic.percent_b;
  resultTitle.textContent = topic.title;
  resultBody.innerHTML = `
    <div class="result-grid">
      <div class="result-stat">
        <strong>${topic.vote_a_count}</strong>
        <span>${escapeHtml(topic.option_a_name)} (${percentA}%)</span>
      </div>
      <div class="result-stat">
        <strong>${topic.vote_b_count}</strong>
        <span>${escapeHtml(topic.option_b_name)} (${percentB}%)</span>
      </div>
      <div class="result-stat">
        <strong>${topic.total_count}</strong>
        <span>总票数</span>
      </div>
    </div>
    <div class="bar result-bar" aria-label="票数比例">
      <div class="bar-a" style="width: ${percentA}%"></div>
      <div class="bar-b" style="width: ${percentB}%"></div>
    </div>
    <h3 class="record-title">投票记录</h3>
    <div class="record-list">
      ${
        records.length
          ? records
              .map(
                record => `
                  <div class="record">
                    <span>${escapeHtml(record.openid)}</span>
                    <strong>${record.choice}</strong>
                    <time>${formatDate(record.created_at)}</time>
                  </div>
                `
              )
              .join("")
          : '<div class="empty">暂无投票记录</div>'
      }
    </div>
  `;
  resultModal.classList.add("show");
  resultModal.setAttribute("aria-hidden", "false");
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
      body: JSON.stringify({
        title: data.get("title"),
        optionAName: data.get("optionAName"),
        optionAImage,
        optionBName: data.get("optionBName"),
        optionBImage,
        startTime: data.get("startTime") ? new Date(data.get("startTime")).toISOString() : "",
        endTime: data.get("endTime") ? new Date(data.get("endTime")).toISOString() : "",
        status: data.get("enabled") ? "active" : "inactive"
      })
    });
    createForm.reset();
    createForm.enabled.checked = true;
    await loadTopics();
    showToast("投票已发布");
  } catch (error) {
    showToast(error.message);
  } finally {
    submitter.disabled = false;
    submitter.textContent = "发布投票";
  }
});

topicList.addEventListener("click", async event => {
  const result = event.target.closest("[data-result]");
  const display = event.target.closest("[data-display]");
  const saveEnd = event.target.closest("[data-save-end]");
  const toggle = event.target.closest("[data-toggle]");
  const remove = event.target.closest("[data-delete]");

  try {
    if (result) {
      const payload = await request(`/admin/vote/result/${result.dataset.result}`);
      renderResult(payload);
    }

    if (display) {
      await request(`/admin/vote/${display.dataset.display}`, {
        method: "PUT",
        body: JSON.stringify({ showOnFrontend: true })
      });
      await loadTopics();
      showToast("已设置为前端展示");
    }

    if (saveEnd) {
      const input = topicList.querySelector(`[data-end-input="${saveEnd.dataset.saveEnd}"]`);
      await request(`/admin/vote/${saveEnd.dataset.saveEnd}`, {
        method: "PUT",
        body: JSON.stringify({ endTime: fromDateTimeLocal(input.value) })
      });
      await loadTopics();
      showToast("结束时间已保存");
    }

    if (toggle) {
      const nextStatus = toggle.dataset.status === "active" ? "inactive" : "active";
      await request(`/admin/vote/${toggle.dataset.toggle}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus })
      });
      await loadTopics();
      showToast(nextStatus === "active" ? "已启用" : "已停用");
    }

    if (remove) {
      if (!window.confirm("确定删除这个投票及其记录？")) return;
      await request(`/admin/vote/${remove.dataset.delete}`, { method: "DELETE" });
      await loadTopics();
      showToast("已删除");
    }
  } catch (error) {
    showToast(error.message);
  }
});

closeResultBtn.addEventListener("click", () => {
  resultModal.classList.remove("show");
  resultModal.setAttribute("aria-hidden", "true");
});

resultModal.addEventListener("click", event => {
  if (event.target === resultModal) {
    closeResultBtn.click();
  }
});

refreshBtn.addEventListener("click", loadTopics);
loadTopics().catch(error => showToast(error.message));
