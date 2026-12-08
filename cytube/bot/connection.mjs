const allowedChannel = "serenial";
export function selectEndpoint(config) {
  if (!Array.isArray(config?.servers)) throw Error("Invalid CyTube server list");
  for (const server of config.servers) {
    if (server?.secure !== true || typeof server.url !== "string") continue;
    try {
      const u = new URL(server.url);
      if (u.protocol !== "https:" || !/(^|\.)cytu\.be$/i.test(u.hostname) || u.username || u.password || u.search || u.hash) continue;
      return u;
    } catch (_) {}
  }
  throw Error("No verified HTTPS CyTube socket endpoint; do not bypass this check.");
}
export async function discoverEndpoint(channel=allowedChannel, fetcher=fetch) {
  if (channel !== allowedChannel) throw Error("Only the Serenial room is supported");
  const response = await fetcher("https://cytu.be/socketconfig/serenial.json",{signal:AbortSignal.timeout(10000),redirect:"error"});
  if (!response.ok) throw Error("CyTube configuration HTTP "+response.status);
  return selectEndpoint(await response.json());
}
