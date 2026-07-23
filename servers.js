const DEFAULT_SERVERS = [
  { id: "alidns", name: "阿里 DNS", url: "https://dns.alidns.com/dns-query", builtin: true },
  { id: "dnspod", name: "腾讯 DNSPod", url: "https://doh.pub/dns-query", builtin: true },
  { id: "360", name: "360 安全 DNS", url: "https://doh.360.cn/dns-query", builtin: true },
  { id: "cloudflare", name: "Cloudflare", url: "https://cloudflare-dns.com/dns-query", builtin: true },
  { id: "google", name: "Google", url: "https://dns.google/dns-query", builtin: true },
  { id: "quad9", name: "Quad9", url: "https://dns.quad9.net/dns-query", builtin: true },
  { id: "adguard", name: "AdGuard", url: "https://dns.adguard-dns.com/dns-query", builtin: true },
];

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
