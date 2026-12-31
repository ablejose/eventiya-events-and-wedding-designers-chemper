/**
 * Minimal MP4/MOV reader: finds the `moov` box with HTTP range requests (no full
 * download) and reads the clip length from `mvhd` and the video codec from the
 * first video track's `stsd`. Enough for the server to enforce the 7 s / H.264 rules.
 */
export type Mp4Info = { seconds: number; codec: string | null; width: number; height: number };

const u32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
const u64 = (b: Uint8Array, o: number) => u32(b, o) * 2 ** 32 + u32(b, o + 4);
const u16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
const fourcc = (b: Uint8Array, o: number) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);

async function range(url: string, start: number, end: number) {
  const r = await fetch(url, { headers: { Range: `bytes=${start}-${end}` }, cache: "no-store" });
  if (!r.ok) throw new Error(`Could not read the video (${r.status})`);
  return new Uint8Array(await r.arrayBuffer());
}

/** Child boxes of the payload b[start, end). */
function* boxes(b: Uint8Array, start: number, end: number) {
  let p = start;
  while (p + 8 <= end) {
    let size = u32(b, p);
    const type = fourcc(b, p + 4);
    let header = 8;
    if (size === 1) {
      size = u64(b, p + 8);
      header = 16;
    } else if (size === 0) size = end - p;
    if (size < header || p + size > end) return;
    yield { type, start: p + header, end: p + size };
    p += size;
  }
}
const child = (b: Uint8Array, s: number, e: number, type: string) => {
  for (const x of boxes(b, s, e)) if (x.type === type) return x;
  return null;
};

export async function probeMp4(url: string, size: number): Promise<Mp4Info> {
  // 1. Walk the top-level boxes (ftyp, mdat, moov …) reading only their headers.
  let pos = 0;
  let moov: Uint8Array | null = null;
  for (let i = 0; i < 64 && pos < size; i++) {
    const h = await range(url, pos, Math.min(pos + 15, size - 1));
    let len = u32(h, 0);
    if (len === 1) len = u64(h, 8);
    else if (len === 0) len = size - pos;
    if (len < 8) break;
    if (fourcc(h, 4) === "moov") {
      if (len > 8 * 1024 * 1024) throw new Error("Video header too large");
      moov = await range(url, pos, pos + len - 1);
      break;
    }
    pos += len;
  }
  if (!moov) throw new Error("Not a readable MP4 video");

  // 2. Length from mvhd.
  const top = boxes(moov, 0, moov.length).next().value;
  if (!top) throw new Error("Not a readable MP4 video");
  const mvhd = child(moov, top.start, top.end, "mvhd");
  if (!mvhd) throw new Error("Video has no length information");
  const v1 = moov[mvhd.start] === 1;
  const timescale = u32(moov, mvhd.start + (v1 ? 20 : 12));
  const duration = v1 ? u64(moov, mvhd.start + 24) : u32(moov, mvhd.start + 16);
  const seconds = timescale ? duration / timescale : Infinity;

  // 3. Codec + size from the first video track: trak > mdia > (hdlr 'vide', minf > stbl > stsd).
  for (const trak of boxes(moov, top.start, top.end)) {
    if (trak.type !== "trak") continue;
    const mdia = child(moov, trak.start, trak.end, "mdia");
    const hdlr = mdia && child(moov, mdia.start, mdia.end, "hdlr");
    if (!mdia || !hdlr || fourcc(moov, hdlr.start + 8) !== "vide") continue;
    const minf = child(moov, mdia.start, mdia.end, "minf");
    const stbl = minf && child(moov, minf.start, minf.end, "stbl");
    const stsd = stbl && child(moov, stbl.start, stbl.end, "stsd");
    if (!stsd) continue;
    const entry = stsd.start + 8; // version/flags + entry_count
    return { seconds, codec: fourcc(moov, entry + 4), width: u16(moov, entry + 32), height: u16(moov, entry + 34) };
  }
  return { seconds, codec: null, width: 0, height: 0 };
}
