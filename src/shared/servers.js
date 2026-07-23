const DEFAULT_SERVERS = [
  { id: "alidns", name: "阿里 DNS", url: "https://dns.alidns.com/dns-query", builtin: true },
  { id: "dnspod", name: "腾讯 DNSPod", url: "https://doh.pub/dns-query", builtin: true },
  { id: "360", name: "360 安全 DNS", url: "https://doh.360.cn/dns-query", builtin: true },
  { id: "cloudflare", name: "Cloudflare", url: "https://cloudflare-dns.com/dns-query", builtin: true },
  { id: "google", name: "Google", url: "https://dns.google/dns-query", builtin: true },
  { id: "quad9", name: "Quad9", url: "https://dns.quad9.net/dns-query", builtin: true },
  { id: "adguard", name: "AdGuard", url: "https://dns.adguard-dns.com/dns-query", builtin: true },
];

const TEST_SITES = [
  { name: "X (Twitter)", url: "https://x.com/" },
  { name: "Facebook", url: "https://www.facebook.com/" },
  { name: "Google", url: "https://www.google.com/generate_204" },
  { name: "YouTube", url: "https://www.youtube.com/" },
  { name: "GitHub", url: "https://github.com/" },
  { name: "Wikipedia", url: "https://www.wikipedia.org/" },
  { name: "百度", url: "https://www.baidu.com/" },
];

// 测试网站可达性（走浏览器当前生效的 DNS/网络，用于验证切换效果）
async function testSite(url) {
  const started = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    await fetch(url, { method: "HEAD", signal: ctrl.signal, cache: "no-store", redirect: "follow" });
    return Math.round(performance.now() - started);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadServers() {
  const { customServers = [], hiddenBuiltins = [] } = await chrome.storage.sync.get([
    "customServers",
    "hiddenBuiltins",
  ]);
  return [
    ...DEFAULT_SERVERS.filter((s) => !hiddenBuiltins.includes(s.id)),
    ...customServers,
  ];
}

function isValidDohUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

// 返回延迟毫秒数，失败/超时返回 null。
// 优先 JSON API；不支持的服务器通常也会返回 4xx，同样证明可达
async function testServer(url) {
  const started = performance.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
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
