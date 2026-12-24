import { TOKEN_SHA256, EXPIRES_AT } from "./gate.mjs";
import { CASES } from "./cases.mjs";

const PAGE_UA = "Dayweave/1.0 (+https://dayweave.io)";
const VIDEO_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAX_BYTES = 60 * 1024 * 1024;

class Stop extends Error {}

function instagramVideoUrl(html) {
  const found = /"contextJSON":("[^"\\]*(?:\\.[^"\\]*)*")/.exec(html);
  if (!found) throw new Stop("no contextJSON in embed page");
  const context = JSON.parse(JSON.parse(found[1]));
  const media = context?.gql_data?.shortcode_media ?? context?.context?.media?.shortcode_media;
  if (!media?.video_url) throw new Stop("no video_url in contextJSON");
  return media.video_url;
}

function tiktokVideoUrl(html) {
  const found = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!found) throw new Stop("no page data script");
  const detail = JSON.parse(found[1]).__DEFAULT_SCOPE__?.["webapp.video-detail"];
  const video = detail?.itemInfo?.itemStruct?.video;
  if (!video) throw new Stop("no video in page data, statusCode " + Number(detail?.statusCode ?? -1));
  const urls = (video.bitrateInfo ?? []).flatMap((b) => b.PlayAddr?.UrlList ?? []);
  const url = urls.find((u) => u.includes("/aweme/v1/play/")) ?? video.playAddr;
  if (!url) throw new Stop("no play URL in page data");
  return url;
}

async function drain(response) {
  const head = [];
  let bytes = 0;
  const reader = response.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    for (let i = 0; head.length < 12 && i < value.length; i++) head.push(value[i]);
    bytes += value.length;
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      break;
    }
  }
  return { bytes, isMp4: String.fromCharCode(...head.slice(4, 8)) === "ftyp" };
}

async function probe({ platform, url }) {
  const started = Date.now();
  const result = { ok: false, stage: "page" };
  try {
    const page = await fetch(url, { headers: { "user-agent": PAGE_UA, "accept-language": "en-US,en;q=0.9" } });
    const html = await page.text();
    result.pageStatus = page.status;
    result.pageBytes = html.length;
    if (!page.ok) throw new Stop("page request refused");

    result.stage = "extract";
    const videoUrl = platform === "instagram" ? instagramVideoUrl(html) : tiktokVideoUrl(html);

    result.stage = "download";
    const headers = platform === "tiktok" ? { "user-agent": VIDEO_UA, referer: "https://www.tiktok.com/" } : { "user-agent": PAGE_UA };
    const video = await fetch(videoUrl, { headers });
    result.status = video.status;
    result.contentType = video.headers.get("content-type");
    const length = Number(video.headers.get("content-length"));
    const { bytes, isMp4 } = await drain(video);
    result.bytes = bytes;
    result.isVideo = isMp4;
    if (!video.ok) throw new Stop("download refused");
    if (!isMp4) throw new Stop("bytes are not an MP4");
    if (length && bytes !== length) throw new Stop("download incomplete");
    result.ok = true;
  } catch (error) {
    result.error = error instanceof Stop ? error.message : "unexpected " + (error?.name ?? "error");
  }
  result.ms = Date.now() - started;
  return result;
}

async function authorised(request) {
  if (Date.now() > EXPIRES_AT) return false;
  const token = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (!token) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("") === TOKEN_SHA256;
}

export default {
  async fetch(request) {
    if (request.method !== "POST" || !(await authorised(request))) return new Response("Not found", { status: 404 });
    const id = new URL(request.url).pathname.slice(1);
    const headers = { "x-import-test": "1" };
    if (id === "ready") return Response.json({ ready: true }, { headers });
    const found = CASES.find((c) => c.id === id);
    if (!found) return new Response("Unknown case", { status: 400, headers });
    return Response.json({ ...(await probe(found)), colo: request.cf?.colo }, { headers });
  },
};
