const listEl = document.getElementById("serverList");
const toastEl = document.getElementById("toast");
let toastTimer;

function toast(msg, ms = 2500) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.hidden = true), ms);
}

async function render() {
  const servers = await loadServers();
  const { lastSelected } = await chrome.storage.sync.get("lastSelected");
  listEl.innerHTML = "";
  for (const s of servers) {
    const li = document.createElement("li");
    li.dataset.url = s.url;
    if (s.url === lastSelected) li.classList.add("selected");
    li.innerHTML = `
      <div class="server-info">
        <div class="server-name"></div>
        <div class="server-url"></div>
      </div>
      <span class="latency"></span>`;
    li.querySelector(".server-name").textContent =
      (s.url === lastSelected ? "★ " : "") + s.name;
    li.querySelector(".server-url").textContent = s.url;
    li.addEventListener("click", () => selectServer(s));
    listEl.appendChild(li);
  }
}

async function selectServer(server) {
  try {
    await navigator.clipboard.writeText(server.url);
  } catch {
    toast("复制失败，请手动复制地址");
    return;
  }
  await chrome.storage.sync.set({ lastSelected: server.url });
  await render();
  toast(`已复制 ${server.name}，正在打开设置页…`);
  // Edge 的安全 DNS 在隐私页，Chrome 在安全页；此类内部页面只能通过 API 打开
  const isEdge = navigator.userAgent.includes("Edg/");
  chrome.tabs.create({
    url: isEdge ? "edge://settings/privacy/security" : "chrome://settings/security",
  });
}

async function testServer(url) {
  const started = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    // 优先 JSON API；不支持的服务器通常也会返回 4xx，同样证明可达
    await fetch(`${url}?name=example.com&type=A`, {
      headers: { accept: "application/dns-json" },
      signal: ctrl.signal,
      cache: "no-store",
    });
    return Math.round(performance.now() - started);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

document.getElementById("testAll").addEventListener("click", async () => {
  const items = [...listEl.querySelectorAll("li")];
  await Promise.all(
    items.map(async (li) => {
      const el = li.querySelector(".latency");
      el.textContent = "…";
      el.className = "latency";
      const ms = await testServer(li.dataset.url);
      if (ms === null) {
        el.textContent = "超时";
        el.classList.add("fail");
      } else {
        el.textContent = `${ms} ms`;
        el.classList.add("ok");
      }
    })
  );
});

document.getElementById("openOptions").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

render();
