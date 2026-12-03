function packageIdentity(pathname) {
  const match = pathname.match(/^\/(omega|piers)\/zips\/([^/]+)\/\2-([0-9][^/]*)\.zip$/);
  if (match) return { channel: match[1], addon: match[2], version: match[3], kind: "package" };
  const repository = pathname.match(/^\/repository\.duskmate-([0-9][^/]*)\.zip$/);
  if (repository) return { channel: "bootstrap", addon: "repository.duskmate", version: repository[1], kind: "repository" };
  if (/^\/(omega|piers)\/addons\.xml\.gz$/.test(pathname)) {
    return { channel: pathname.split("/")[1], addon: "repository-index", version: "current", kind: "update-check" };
  }
  return null;
}

export async function onRequest(context) {
  const response = await context.env.ASSETS.fetch(context.request);
  if (response.ok && context.request.method === "GET" && context.env.KODI_DOWNLOADS) {
    const identity = packageIdentity(new URL(context.request.url).pathname);
    if (identity) {
      context.waitUntil(context.env.KODI_DOWNLOADS.writeDataPoint({
        indexes: [identity.addon],
        blobs: [identity.version, identity.channel, identity.kind],
        doubles: [1],
      }));
    }
  }
  return response;
}
