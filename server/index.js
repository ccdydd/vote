const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const rootDir = path.resolve(__dirname, "..");
loadEnv(path.join(rootDir, ".env"));

const dataDir = path.resolve(rootDir, process.env.DATA_DIR || "server/data");
const dataFile = path.join(dataDir, "vote-db.json");
const seedFile = path.join(__dirname, "data", "seed.json");
const publicDir = path.join(__dirname, "public");
const uploadDir = path.resolve(rootDir, process.env.UPLOAD_DIR || "server/uploads");
const port = Number(process.env.PORT || 3000);
const allowedOrigin = process.env.CORS_ORIGIN || "*";
const adminToken = process.env.ADMIN_TOKEN || "";
const maxUploadBytes = Number(process.env.MAX_UPLOAD_BYTES || 5 * 1024 * 1024);
const allowedImageTypes = new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"]);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml; charset=utf-8",
  ".webp": "image/webp"
};

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function ensureStore() {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    fs.copyFileSync(seedFile, dataFile);
  }
}

function readStore() {
  ensureStore();
  const store = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  store.frontend_topic_id = Number(store.frontend_topic_id || 0);
  store.topics = (store.topics || []).map(topic => ({
    show_on_frontend: false,
    ...topic
  }));
  if (!store.frontend_topic_id) {
    const featured = store.topics.find(topic => topic.show_on_frontend);
    store.frontend_topic_id = featured ? featured.id : 0;
  }
  store.topics.forEach(topic => {
    topic.show_on_frontend = store.frontend_topic_id === topic.id;
  });
  store.records = store.records || [];
  return store;
}

function writeStore(store) {
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2), "utf8");
}

function commonHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "Content-Type, x-openid, x-admin-token",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    ...extra
  };
}

function json(res, status, payload) {
  res.writeHead(status, commonHeaders({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  }));
  res.end(JSON.stringify(payload));
}

function isAdminPath(url) {
  return url.pathname.startsWith("/admin/") || url.pathname === "/admin/upload";
}

function assertAdmin(req, res, url) {
  if (!adminToken || !isAdminPath(url)) return true;
  if (req.headers["x-admin-token"] === adminToken) return true;
  json(res, 401, { message: "Admin token required" });
  return false;
}

function getOpenid(req) {
  return req.headers["x-openid"] || "demo-openid";
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 10 * 1024 * 1024) {
        req.destroy();
        reject(new Error("Request body is too large"));
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function isInTime(topic) {
  const now = Date.now();
  const started = !topic.start_time || new Date(topic.start_time).getTime() <= now;
  const notEnded = !topic.end_time || new Date(topic.end_time).getTime() >= now;
  return started && notEnded;
}

function activeTopic(topics, frontendTopicId) {
  const featured = topics.find(topic => topic.id === Number(frontendTopicId));
  if (featured) {
    return featured;
  }
  return topics
    .filter(topic => topic.status === "active" && isInTime(topic))
    .sort((a, b) => b.id - a.id)[0];
}

function normalizeSearch(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "");
}

function getRecord(records, topicId, openid) {
  return records.find(record => record.topic_id === topicId && record.openid === openid);
}

function topicPercent(topic) {
  const total = topic.vote_a_count + topic.vote_b_count;
  const percentA = total === 0 ? 50 : Math.round((topic.vote_a_count / total) * 100);
  return { total, percentA, percentB: 100 - percentA };
}

function toClientTopic(topic, records, openid) {
  const userRecord = getRecord(records, topic.id, openid);
  const { total, percentA, percentB } = topicPercent(topic);
  return {
    id: topic.id,
    title: topic.title,
    status: topic.status,
    canVote: topic.status === "active" && isInTime(topic),
    showOnFrontend: Boolean(topic.show_on_frontend),
    startTime: topic.start_time,
    endTime: topic.end_time,
    createdAt: topic.created_at,
    optionA: {
      name: topic.option_a_name,
      image: topic.option_a_image,
      count: topic.vote_a_count,
      percent: percentA
    },
    optionB: {
      name: topic.option_b_name,
      image: topic.option_b_image,
      count: topic.vote_b_count,
      percent: percentB
    },
    total,
    hasVoted: Boolean(userRecord),
    userChoice: userRecord ? userRecord.choice : null
  };
}

function topicSummary(topic) {
  const { total, percentA, percentB } = topicPercent(topic);
  return {
    ...topic,
    total_count: total,
    percent_a: percentA,
    percent_b: percentB
  };
}

function safeJoin(base, requestedPath) {
  const decoded = decodeURIComponent(requestedPath);
  const resolved = path.resolve(base, decoded.replace(/^\/+/, ""));
  if (!resolved.startsWith(base)) {
    return null;
  }
  return resolved;
}

function serveFile(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  let filePath;
  if (url.pathname === "/" || url.pathname === "/admin") {
    filePath = path.join(publicDir, "index.html");
  } else if (url.pathname.startsWith("/uploads/")) {
    filePath = safeJoin(__dirname, url.pathname);
  } else {
    filePath = safeJoin(publicDir, url.pathname);
  }

  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, commonHeaders({
    "Content-Type": mimeTypes[ext] || "application/octet-stream",
    "Cache-Control": url.pathname.startsWith("/uploads/") ? "public, max-age=31536000, immutable" : "no-cache"
  }));
  fs.createReadStream(filePath).pipe(res);
}

function validateTopic(payload) {
  const required = ["title", "optionAName", "optionBName"];
  for (const key of required) {
    if (!payload[key] || !String(payload[key]).trim()) {
      return `${key} is required`;
    }
  }
  return "";
}

async function api(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const store = readStore();

  if (req.method === "OPTIONS") {
    json(res, 204, {});
    return true;
  }

  if (req.method === "GET" && url.pathname === "/healthz") {
    json(res, 200, { ok: true, uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
    return true;
  }

  if (!assertAdmin(req, res, url)) {
    return true;
  }

  if (req.method === "GET" && url.pathname === "/api/vote/current") {
    const topic = activeTopic(store.topics, store.frontend_topic_id);
    if (!topic) {
      json(res, 404, { message: "No active vote" });
      return true;
    }
    json(res, 200, toClientTopic(topic, store.records, getOpenid(req)));
    return true;
  }

  if (req.method === "GET" && url.pathname === "/api/vote/history") {
    const keyword = (url.searchParams.get("keyword") || "").trim().toLowerCase();
    const normalizedKeyword = normalizeSearch(keyword);
    const openid = getOpenid(req);
    const topics = store.topics
      .filter(topic => {
        if (!normalizedKeyword) return true;
        const haystack = normalizeSearch(topic.title);
        return haystack.includes(normalizedKeyword);
      })
      .sort((a, b) => b.id - a.id)
      .map(topic => toClientTopic(topic, store.records, openid));
    json(res, 200, topics);
    return true;
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/vote/")) {
    const id = Number(url.pathname.split("/").pop());
    const topic = store.topics.find(item => item.id === id);
    if (!topic) {
      json(res, 404, { message: "Vote not found" });
      return true;
    }
    json(res, 200, toClientTopic(topic, store.records, getOpenid(req)));
    return true;
  }

  if (req.method === "POST" && url.pathname === "/api/vote/submit") {
    const payload = await parseBody(req);
    const topic = store.topics.find(item => item.id === Number(payload.topicId));
    const choice = String(payload.choice || "").toUpperCase();

    if (!topic || topic.status !== "active" || !isInTime(topic)) {
      json(res, 404, { message: "Vote is not active" });
      return true;
    }
    if (!["A", "B"].includes(choice)) {
      json(res, 400, { message: "choice must be A or B" });
      return true;
    }

    const openid = getOpenid(req);
    const exists = getRecord(store.records, topic.id, openid);
    if (exists) {
      json(res, 409, { message: "Already voted", data: toClientTopic(topic, store.records, openid) });
      return true;
    }

    store.records.push({
      id: store.records.reduce((max, record) => Math.max(max, record.id), 0) + 1,
      topic_id: topic.id,
      openid,
      choice,
      created_at: new Date().toISOString()
    });
    if (choice === "A") {
      topic.vote_a_count += 1;
    } else {
      topic.vote_b_count += 1;
    }
    writeStore(store);
    json(res, 200, { message: "Vote submitted", data: toClientTopic(topic, store.records, openid) });
    return true;
  }

  if (req.method === "GET" && url.pathname === "/admin/vote/list") {
    json(res, 200, store.topics.map(topicSummary).sort((a, b) => b.id - a.id));
    return true;
  }

  if (req.method === "GET" && url.pathname.startsWith("/admin/vote/result/")) {
    const id = Number(url.pathname.split("/").pop());
    const topic = store.topics.find(item => item.id === id);
    if (!topic) {
      json(res, 404, { message: "Vote not found" });
      return true;
    }
    const records = store.records
      .filter(record => record.topic_id === id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    json(res, 200, { topic: topicSummary(topic), records });
    return true;
  }

  if (req.method === "POST" && url.pathname === "/admin/vote/create") {
    const payload = await parseBody(req);
    const error = validateTopic(payload);
    if (error) {
      json(res, 400, { message: error });
      return true;
    }

    const topic = {
      id: store.topics.reduce((max, item) => Math.max(max, item.id), 0) + 1,
      title: String(payload.title).trim(),
      option_a_name: String(payload.optionAName).trim(),
      option_a_image: payload.optionAImage || "/uploads/placeholder-a.svg",
      option_b_name: String(payload.optionBName).trim(),
      option_b_image: payload.optionBImage || "/uploads/placeholder-b.svg",
      vote_a_count: Number(payload.voteACount || 0),
      vote_b_count: Number(payload.voteBCount || 0),
      show_on_frontend: Boolean(payload.showOnFrontend),
      status: payload.status === "active" ? "active" : "inactive",
      start_time: payload.startTime || new Date().toISOString(),
      end_time: payload.endTime || "",
      created_at: new Date().toISOString()
    };
    if (topic.show_on_frontend) {
      store.frontend_topic_id = topic.id;
      store.topics.forEach(item => {
        item.show_on_frontend = false;
      });
    }
    store.topics.push(topic);
    writeStore(store);
    json(res, 201, topicSummary(topic));
    return true;
  }

  if (req.method === "PUT" && url.pathname.startsWith("/admin/vote/")) {
    const id = Number(url.pathname.split("/").pop());
    const topic = store.topics.find(item => item.id === id);
    if (!topic) {
      json(res, 404, { message: "Vote not found" });
      return true;
    }
    const payload = await parseBody(req);
    Object.assign(topic, {
      title: payload.title ?? topic.title,
      option_a_name: payload.optionAName ?? topic.option_a_name,
      option_a_image: payload.optionAImage ?? topic.option_a_image,
      option_b_name: payload.optionBName ?? topic.option_b_name,
      option_b_image: payload.optionBImage ?? topic.option_b_image,
      status: payload.status ?? topic.status,
      start_time: payload.startTime ?? topic.start_time,
      end_time: payload.endTime ?? topic.end_time,
      show_on_frontend: payload.showOnFrontend ?? topic.show_on_frontend
    });
    if (topic.show_on_frontend) {
      store.frontend_topic_id = topic.id;
      store.topics.forEach(item => {
        if (item.id !== topic.id) {
          item.show_on_frontend = false;
        }
      });
    }
    writeStore(store);
    json(res, 200, topicSummary(topic));
    return true;
  }

  if (req.method === "POST" && url.pathname.startsWith("/admin/vote/display/")) {
    const id = Number(url.pathname.split("/").pop());
    const topic = store.topics.find(item => item.id === id);
    if (!topic) {
      json(res, 404, { message: "Vote not found" });
      return true;
    }
    store.topics.forEach(item => {
      item.show_on_frontend = item.id === id;
    });
    store.frontend_topic_id = id;
    writeStore(store);
    json(res, 200, topicSummary(topic));
    return true;
  }

  if (req.method === "DELETE" && url.pathname.startsWith("/admin/vote/")) {
    const id = Number(url.pathname.split("/").pop());
    const nextTopics = store.topics.filter(topic => topic.id !== id);
    if (nextTopics.length === store.topics.length) {
      json(res, 404, { message: "Vote not found" });
      return true;
    }
    store.topics = nextTopics;
    store.records = store.records.filter(record => record.topic_id !== id);
    if (store.frontend_topic_id === id) {
      store.frontend_topic_id = 0;
    }
    writeStore(store);
    json(res, 200, { message: "Deleted" });
    return true;
  }

  if (req.method === "POST" && url.pathname === "/admin/upload") {
    const payload = await parseBody(req);
    if (!payload.fileName || !payload.dataUrl) {
      json(res, 400, { message: "fileName and dataUrl are required" });
      return true;
    }
    const match = String(payload.dataUrl).match(/^data:(.+);base64,(.+)$/);
    if (!match) {
      json(res, 400, { message: "Only base64 dataUrl is supported" });
      return true;
    }
    const mimeType = match[1].toLowerCase();
    if (!allowedImageTypes.has(mimeType)) {
      json(res, 400, { message: "Unsupported image type" });
      return true;
    }
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > maxUploadBytes) {
      json(res, 413, { message: "Upload file is too large" });
      return true;
    }
    const ext = path.extname(payload.fileName).toLowerCase() || ".png";
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, bytes);
    json(res, 201, { url: `/uploads/${fileName}` });
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    const handled = await api(req, res);
    if (!handled) {
      serveFile(req, res);
    }
  } catch (error) {
    json(res, 500, { message: error.message || "Server error" });
  }
});

ensureStore();
server.listen(port, () => {
  console.log(`Vote system running at http://localhost:${port}`);
  console.log(`Admin console: http://localhost:${port}/admin`);
  console.log(`Workspace: ${rootDir}`);
});
