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
  const tdBtn = document.createElement("td");
  tdBtn.appendChild(btn);
  tr.append(tdName, tdUrl, tdBtn);
  rowsEl.appendChild(tr);
}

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
