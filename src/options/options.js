const rowsEl = document.getElementById("rows");
const errEl = document.getElementById("error");

async function render() {
  const { customServers = [], hiddenBuiltins = [] } = await chrome.storage.sync.get([
    "customServers",
    "hiddenBuiltins",
  ]);
  rowsEl.innerHTML = "";
  for (const s of DEFAULT_SERVERS) {
    const hidden = hiddenBuiltins.includes(s.id);
    addRow(s.name + (hidden ? "（已隐藏）" : ""), s.url, hidden ? "恢复" : "隐藏", async () => {
      const next = hidden
        ? hiddenBuiltins.filter((id) => id !== s.id)
        : [...hiddenBuiltins, s.id];
      await chrome.storage.sync.set({ hiddenBuiltins: next });
      render();
    });
  }
  customServers.forEach((s, i) => {
    addRow(s.name, s.url, "删除", async () => {
      customServers.splice(i, 1);
      await chrome.storage.sync.set({ customServers });
      render();
    });
  });
}

function addRow(name, url, btnText, onClick) {
  const tr = document.createElement("tr");
  const btn = document.createElement("button");
  btn.textContent = btnText;
  btn.addEventListener("click", onClick);
  const tdName = document.createElement("td");
  tdName.textContent = name;
  const tdUrl = document.createElement("td");
  tdUrl.textContent = url;
  const tdLatency = document.createElement("td");
  tdLatency.className = "latency";
  tdLatency.dataset.url = url;
  const testBtn = document.createElement("button");
  testBtn.textContent = "测试";
  testBtn.addEventListener("click", () => runTest(tdLatency));
  tdLatency.appendChild(testBtn);
  const tdBtn = document.createElement("td");
  tdBtn.appendChild(btn);
  tr.append(tdName, tdUrl, tdLatency, tdBtn);
  rowsEl.appendChild(tr);
}

async function runTest(td) {
  td.classList.remove("ok", "fail");
  td.textContent = "…";
  const ms = await testServer(td.dataset.url);
  if (ms === null) {
    td.textContent = "超时";
    td.classList.add("fail");
  } else {
    td.textContent = `${ms} ms`;
    td.classList.add("ok");
  }
}

document.getElementById("testAll").addEventListener("click", () => {
  document.querySelectorAll("td.latency").forEach(runTest);
});

document.getElementById("addForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  errEl.textContent = "";
  const name = document.getElementById("name").value.trim();
  const url = document.getElementById("url").value.trim();
  if (!isValidDohUrl(url)) {
    errEl.textContent = "地址无效：必须是合法的 https:// URL";
    return;
  }
  const { customServers = [] } = await chrome.storage.sync.get("customServers");
  customServers.push({ id: `custom-${crypto.randomUUID()}`, name, url });
  await chrome.storage.sync.set({ customServers });
  e.target.reset();
  render();
});

render();
