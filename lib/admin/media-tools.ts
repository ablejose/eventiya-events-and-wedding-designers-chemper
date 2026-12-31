"use client";

import { upload } from "@vercel/blob/client";
import { IMAGE_SPECS, LIMITS, mb, type ImageSpec } from "./limits";

/**
 * Browser-side media tools for the admin panel: every photo is resized and
 * re-encoded *before* upload (so a 12 MB phone photo becomes a ~150 KB WebP),
 * and every video is measured before it leaves the phone.
 */

const canvasBlob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob | null>((res) => c.toBlob(res, type, q));

async function decode(file: File): Promise<ImageBitmap> {
  if (file.size > LIMITS.image.maxInputBytes) throw new Error(`That photo is ${mb(file.size)}; please pick one under ${mb(LIMITS.image.maxInputBytes)}.`);
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Couldn't read this photo. Please use a JPG, PNG or WebP (on iPhone, share it as “Most Compatible”).");
  }
}

function draw(src: CanvasImageSource, sw: number, sh: number, spec: ImageSpec) {
  let w: number, h: number, sx = 0, sy = 0, cw = sw, ch = sh;
  if (spec.crop && spec.w && spec.h) {
    // Cover-crop from the centre to exactly w × h (never upscaling the source).
    const target = spec.w / spec.h;
    if (sw / sh > target) { cw = sh * target; sx = (sw - cw) / 2; } else { ch = sw / target; sy = (sh - ch) / 2; }
    const scale = Math.min(1, spec.w / cw);
    w = Math.round(cw * scale);
    h = Math.round(ch * scale);
  } else {
    const scale = Math.min(1, (spec.long || 1600) / Math.max(sw, sh));
    w = Math.round(sw * scale);
    h = Math.round(sh * scale);
  }
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, sx, sy, cw, ch, 0, 0, w, h);
  return c;
}

/** WebP where the browser can encode it (falls back to JPEG), stepping quality down until it fits the limit. */
async function encode(c: HTMLCanvasElement, q: number) {
  for (let quality = q; quality >= 0.45; quality -= 0.1) {
    let b = await canvasBlob(c, "image/webp", quality);
    if (!b || b.type !== "image/webp") b = await canvasBlob(c, "image/jpeg", quality);
    if (b && b.size <= LIMITS.image.maxBytes) return b;
  }
  throw new Error("This photo is too detailed to compress under the limit. Please try another.");
}

export async function processImage(file: File, kind: "style" | "gallery" | "create" | "stage" | "stagePhone" | "hero" | "heroPhone") {
  const bmp = await decode(file);
  const spec: ImageSpec = IMAGE_SPECS[kind];
  const { width, height } = bmp;
  if (spec.minLong && Math.max(width, height) < spec.minLong) {
    bmp.close(); // close() zeroes width/height, so they were read first
    throw new Error(`This photo is only ${width}×${height}px; it would look blurry. Please use one at least ${spec.minLong}px on its longest side.`);
  }
  const main = await encode(draw(bmp, bmp.width, bmp.height, spec), spec.q);
  const thumb = kind === "gallery" ? await encode(draw(bmp, bmp.width, bmp.height, IMAGE_SPECS.thumb), IMAGE_SPECS.thumb.q) : null;
  bmp.close();
  return { main, thumb };
}

export type VideoCheck = { seconds: number; width: number; height: number; warn?: string };

function loadVideo(file: File) {
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  const url = URL.createObjectURL(file);
  v.src = url;
  const ready = new Promise<void>((res, rej) => {
    v.onloadeddata = () => res();
    v.onerror = () => rej(new Error("This video can't be played in the browser. Export it as MP4 (H.264) and try again."));
  });
  return { v, ready, done: () => URL.revokeObjectURL(url) };
}

/** Same limits the server enforces, checked on the device first. */
export async function checkVideo(file: File, { portrait = false } = {}): Promise<VideoCheck> {
  const L = LIMITS.video;
  const name = file.name.toLowerCase();
  if (!/\.(mp4|mov|m4v)$/.test(name) && !/^video\/(mp4|quicktime)$/.test(file.type)) throw new Error("Please choose an MP4 or MOV video.");
  if (file.size > L.maxBytes) throw new Error(`This video is ${mb(file.size)}; the limit is ${mb(L.maxBytes)}. Trim it or export at 720p/1080p.`);
  const { v, ready, done } = loadVideo(file);
  try {
    await ready;
    const seconds = v.duration;
    if (!isFinite(seconds) || seconds > L.maxSeconds + L.toleranceSeconds)
      throw new Error(`This video is ${seconds.toFixed(1)} s long; the limit is ${L.maxSeconds} s. Trim it on your phone first.`);
    if (!v.videoWidth) throw new Error("This video has no picture the browser can show. Export it as MP4 (H.264).");
    if (portrait && v.videoWidth >= v.videoHeight) throw new Error("The phone version should be a vertical (portrait) video.");
    const warn = file.size > L.warnBytes ? `At ${mb(file.size)} this video will load slowly on mobile data. Under ${mb(L.warnBytes)} is best.` : undefined;
    return { seconds, width: v.videoWidth, height: v.videoHeight, warn };
  } finally {
    done();
  }
}

/** A poster frame (shown instantly while the video loads), grabbed from ~0.4 s in. */
export async function posterFrom(file: File) {
  const { v, ready, done } = loadVideo(file);
  try {
    await ready;
    await new Promise<void>((res) => {
      v.onseeked = () => res();
      v.currentTime = Math.min(0.4, v.duration / 2);
    });
    return await encode(draw(v, v.videoWidth, v.videoHeight, IMAGE_SPECS.poster), IMAGE_SPECS.poster.q);
  } finally {
    done();
  }
}

const imageExt = (b: Blob) => (b.type === "image/webp" ? "webp" : b.type === "image/png" ? "png" : "jpg");

/** Upload straight to Blob with a short-lived token from /api/admin/upload/. */
let uploadRoot = "media/";
/** Set from GET /api/admin/media/: production uploads to media/, local and previews elsewhere. */
export const setUploadRoot = (root: string) => {
  if (/^[a-z0-9-]+\/$/.test(root)) uploadRoot = root;
};

export async function uploadBlob(folder: string, data: Blob, kind: "image" | "video", onProgress?: (pct: number) => void) {
  const isVideo = kind === "video";
  const name = `${uploadRoot}${folder}/${Date.now().toString(36)}.${isVideo ? "mp4" : imageExt(data)}`;
  const res = await upload(name, data, {
    access: "public",
    handleUploadUrl: "/api/admin/upload/",
    clientPayload: kind,
    // MOV and MP4 share a container; labelling H.264 clips video/mp4 lets every browser play them.
    contentType: isVideo ? "video/mp4" : data.type,
    onUploadProgress: onProgress ? (p) => onProgress(p.percentage) : undefined,
  });
  return res.url;
}
