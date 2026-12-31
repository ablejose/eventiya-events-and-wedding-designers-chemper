"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { create as createCopy, styles as stylesCopy } from "@/config/page";
import { site } from "@/config/site";
import { IMAGE_SPECS, LIMITS, mb } from "@/lib/admin/limits";
import { checkVideo, posterFrom, processImage, setUploadRoot, uploadBlob } from "@/lib/admin/media-tools";
import { asset } from "@/lib/copy";
import type { CollageItem, MediaState, Span, VideoMedia } from "@/lib/media";

/* ---------------- helpers ---------------- */

type Res = { status: number; body: Record<string, unknown> };
async function api(path: string, init?: RequestInit): Promise<Res> {
  const r = await fetch(`/api/admin/${path}/`, {
    ...init,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}

const fmtWait = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 3600) return `${Math.floor(s / 3600)} h ${Math.ceil((s % 3600) / 60)} min`;
  if (s >= 60) return `${Math.floor(s / 60)} min ${s % 60} s`;
  return `${s} s`;
};

/** Turns an auth refusal from the API into words + an optional unlock time. */
function refusal(b: Record<string, unknown>): { text: string; until: number } {
  const retryAt = typeof b.retryAt === "number" ? b.retryAt : 0;
  if (b.reason === "locked" || (b.reason === "wrong" && retryAt)) return { text: "Too many wrong tries. Locked for", until: retryAt };
  if (b.reason === "wrong") {
    const left = Number(b.triesLeft);
    return { text: `Wrong passcode. ${left} ${left === 1 ? "try" : "tries"} left before a short lock.`, until: 0 };
  }
  if (b.reason === "busy") return { text: "Busy, please try again in a moment.", until: 0 };
  return { text: String(b.error || "Something went wrong. Please try again."), until: 0 };
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 font-sans text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";
const primary = `${btn} bg-[#0f3b2e] text-white hover:bg-[#17523f]`;
const ghost = `${btn} border border-[#0f3b2e]/25 text-[#0f3b2e] hover:bg-[#0f3b2e]/5`;
const small = "rounded-full px-2.5 py-1 text-xs font-medium text-[#0f3b2e] hover:bg-[#0f3b2e]/10 disabled:opacity-30";

function Pick({
  accept,
  multiple,
  disabled,
  onFiles,
  className = ghost,
  children,
}: {
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (f: File[]) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`${className} ${disabled ? "pointer-events-none opacity-40" : "cursor-pointer"}`}>
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      {children}
    </label>
  );
}

const IMG_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif";
const VIDEO_ACCEPT = "video/mp4,video/quicktime,.mp4,.mov,.m4v";
const VIDEO_RULE = `MP4 or MOV · up to ${LIMITS.video.maxSeconds} s · up to ${mb(LIMITS.video.maxBytes)} (best under ${mb(LIMITS.video.warnBytes)}) · H.264. On iPhone: Settings → Camera → Formats → Most Compatible.`;
const photoRule = (minLong?: number) =>
  `JPG, PNG or WebP${minLong ? ` · at least ${minLong}px on the long side` : ""} · resized and compressed for you.`;

/* ---------------- app ---------------- */

export default function AdminApp() {
  const [phase, setPhase] = useState<"loading" | "login" | "ready">("loading");
  useEffect(() => {
    api("session").then((r) => setPhase(r.body.authed ? "ready" : "login"));
  }, []);
  if (phase === "loading") return <Shell><p className="py-24 text-center text-sm text-ink/60">Loading…</p></Shell>;
  if (phase === "login") return <Login onIn={() => setPhase("ready")} />;
  return <Editor onOut={() => setPhase("login")} />;
}

function Shell({ children, bar }: { children: React.ReactNode; bar?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fbf7f8] font-sans text-ink">
      <header className="z-20 bg-[#0f3b2e] text-white shadow md:sticky md:top-0">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-display text-xl leading-none">Wink Events</p>
            <p className="mt-0.5 text-[0.7rem] uppercase tracking-[0.18em] text-white/70">Site photos &amp; videos</p>
          </div>
          {bar}
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 pb-40 pt-6">{children}</main>
    </div>
  );
}

/* ---------------- login ---------------- */

function Login({ onIn }: { onIn: () => void }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ text: string; until: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const now = useNow(!!msg?.until);
  const locked = !!msg?.until && msg.until > now;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || locked) return;
    setBusy(true);
    const r = await api("session", { method: "POST", body: JSON.stringify({ passcode: code }) });
    setBusy(false);
    if (r.body.ok) return onIn();
    setCode("");
    setMsg(refusal(r.body));
  };

  return (
    <Shell>
      <form onSubmit={submit} className="mx-auto mt-10 max-w-sm rounded-3xl bg-white p-8 text-center shadow-[0_24px_60px_-30px_rgb(var(--espresso-rgb)/0.45)]">
        <h1 className="font-display text-3xl text-[#0f3b2e]">Admin sign in</h1>
        <p className="mt-2 text-sm text-ink/60">Enter the passcode to edit the website&apos;s photos and videos.</p>
        <input
          autoFocus
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          pattern="[0-9]*"
          maxLength={LIMITS.passcode.max}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          aria-label="Passcode"
          className="mt-6 w-full rounded-2xl border border-ink/15 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none focus:border-[#0f3b2e]"
        />
        {msg && (locked || !msg.until) && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {msg.text}
            {locked && ` ${fmtWait(msg.until - now)}.`}
          </p>
        )}
        <button className={`${primary} mt-5 w-full py-3`} disabled={busy || locked || code.length < LIMITS.passcode.min}>
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </Shell>
  );
}

/* ---------------- editor ---------------- */

type Status = Record<string, string>;

function Editor({ onOut }: { onOut: () => void }) {
  const [saved, setSaved] = useState<MediaState | null>(null);
  const [draft, setDraft] = useState<MediaState | null>(null);
  const [defaults, setDefaults] = useState<MediaState | null>(null);
  const [status, setStatus] = useState<Status>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [passOpen, setPassOpen] = useState(false);

  useEffect(() => {
    api("media").then((r) => {
      if (r.status === 401) return onOut();
      const b = r.body as unknown as { state: MediaState; defaults: MediaState; uploads: string };
      setUploadRoot(b.uploads);
      setSaved(b.state);
      setDraft(b.state);
      setDefaults(b.defaults);
    });
  }, [onOut]);

  const dirty = useMemo(() => !!saved && !!draft && JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);
  const uploading = Object.keys(status).length > 0;

  useEffect(() => {
    if (!dirty && !uploading) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, uploading]);

  /** Runs one slot's upload with a live status line; errors are shown, never thrown. */
  const run = useCallback(async (key: string, label: string, job: (say: (s: string) => void) => Promise<void>) => {
    const say = (s: string) => setStatus((m) => ({ ...m, [key]: s }));
    say("Preparing…");
    setErrors([]);
    setNotice(null);
    try {
      await job(say);
    } catch (e) {
      setErrors([`${label}: ${(e as Error).message}`]);
    } finally {
      setStatus((m) => {
        const n = { ...m };
        delete n[key];
        return n;
      });
    }
  }, []);

  if (!draft || !saved || !defaults) return <Shell><p className="py-24 text-center text-sm text-ink/60">Loading media…</p></Shell>;

  const patch = (fn: (d: MediaState) => MediaState) => setDraft((d) => (d ? fn(d) : d));
  const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

  const replaceVideo = (which: "hero" | "moment", part: "main" | "small", file: File, label: string) =>
    run(`${which}-${part}`, label, async (say) => {
      const check = await checkVideo(file, { portrait: part === "small" });
      if (check.warn) setNotice(check.warn);
      say("Making the preview frame…");
      const poster = await posterFrom(file);
      const src = await uploadBlob(which, file, "video", (p) => say(`Uploading video ${Math.round(p)}%`));
      say("Uploading preview…");
      const posterUrl = await uploadBlob(which, poster, "image");
      patch((d) => ({
        ...d,
        [which]: part === "main" ? { src, poster: posterUrl, small: null } : { ...d[which], small: { src, poster: posterUrl } },
      }));
    });

  /**
   * The two big photos (top of page, and the one under the statement), each with a wide and a
   * phone version. A top-of-page photo takes the place of any video there. Replacing the wide
   * one also drops an original phone version, so phones never keep showing the old picture.
   */
  const replacePhoto = (which: "hero" | "moment", part: "wide" | "phone", file: File) =>
    run(`${which}-photo-${part}`, part === "wide" ? "Photo" : "Phone photo", async (say) => {
      say("Compressing…");
      const spec = which === "hero" ? (part === "wide" ? "hero" : "heroPhone") : part === "wide" ? "stage" : "stagePhone";
      const { main } = await processImage(file, spec);
      const url = await uploadBlob(which, main, "image", (p) => say(`Uploading ${Math.round(p)}%`));
      patch((d) => {
        const v = d[which];
        const ownPhone = v.small && !v.small.src && v.small.poster !== defaults[which].small?.poster ? v.small : null;
        return {
          ...d,
          [which]: part === "wide" ? { src: "", poster: url, small: ownPhone } : { ...v, small: { src: "", poster: url } },
        };
      });
    });

  const photoPair = (which: "hero" | "moment", phoneTitle: string, phoneRatio: string) => {
    const v = draft[which];
    const phone = v.small?.poster ?? v.poster;
    const savedPhone = saved[which].small?.poster ?? saved[which].poster;
    return (
      <div className="grid grid-cols-[2fr_1fr] items-start gap-4 md:max-w-2xl">
        <ImageSlot
          title="Wider screens (16:9)"
          src={v.poster}
          ratio="aspect-video"
          changed={v.poster !== saved[which].poster}
          isDefault={v.poster === defaults[which].poster}
          status={status[`${which}-photo-wide`]}
          disabled={uploading || saving}
          onFile={(f) => replacePhoto(which, "wide", f)}
          onReset={() => patch((d) => ({ ...d, [which]: defaults[which] }))}
        />
        <ImageSlot
          title={phoneTitle}
          src={phone}
          ratio={phoneRatio}
          changed={phone !== savedPhone}
          // Nothing to go back to unless a separate phone photo was uploaded.
          isDefault={!v.small || v.small.poster === defaults[which].small?.poster}
          status={status[`${which}-photo-phone`]}
          // A phone photo beside a video would never show: the video covers it.
          disabled={uploading || saving || !!v.src}
          onFile={(f) => replacePhoto(which, "phone", f)}
          onReset={() => patch((d) => ({ ...d, [which]: { ...d[which], small: d[which].poster === defaults[which].poster ? defaults[which].small : null } }))}
        />
      </div>
    );
  };

  const replaceImage = (group: "styles" | "create", i: number, file: File, label: string) =>
    run(`${group}-${i}`, label, async (say) => {
      say("Compressing…");
      const { main } = await processImage(file, group === "styles" ? "style" : "create");
      const url = await uploadBlob(group, main, "image", (p) => say(`Uploading ${Math.round(p)}%`));
      patch((d) => {
        const arr = [...d[group]] as { image: string }[];
        // The old description was of the old picture.
        arr[i] = group === "styles" ? ({ image: url, alt: `${label}, ${site.fullName}` } as { image: string }) : { ...arr[i], image: url };
        return { ...d, [group]: arr } as MediaState;
      });
    });

  const galleryPhoto = async (file: File, say: (s: string) => void) => {
    say("Compressing…");
    const { main, thumb } = await processImage(file, "gallery");
    const src = await uploadBlob("gallery", main, "image", (p) => say(`Uploading ${Math.round(p)}%`));
    const t = await uploadBlob("gallery", thumb!, "image");
    return { src, thumb: t };
  };

  const addCollage = (files: File[]) =>
    run("collage-add", "Collage", async (say) => {
      const room = LIMITS.collage.max - draft.collage.length;
      if (room <= 0) throw new Error(`The collage is full (${LIMITS.collage.max} photos). Remove one first.`);
      const take = files.slice(0, room);
      for (const [n, f] of take.entries()) {
        const item = await galleryPhoto(f, (s) => say(`Photo ${n + 1} of ${take.length}: ${s}`));
        patch((d) => ({ ...d, collage: [...d.collage, { ...item, span: "", alt: "" }] }));
      }
      if (files.length > room) setNotice(`Only ${room} photo${room === 1 ? "" : "s"} added: the collage holds ${LIMITS.collage.max}.`);
    });

  const setItem = (i: number, p: Partial<CollageItem>) =>
    patch((d) => ({ ...d, collage: d.collage.map((c, j) => (j === i ? { ...c, ...p } : c)) }));
  const move = (i: number, dir: -1 | 1) =>
    patch((d) => {
      const c = [...d.collage];
      const j = i + dir;
      if (j < 0 || j >= c.length) return d;
      [c[i], c[j]] = [c[j], c[i]];
      return { ...d, collage: c };
    });

  const save = async () => {
    setSaving(true);
    setErrors([]);
    setNotice(null);
    const r = await api("media", { method: "PUT", body: JSON.stringify({ state: draft }) });
    setSaving(false);
    if (r.status === 401) return onOut();
    if (!r.body.ok) return setErrors((r.body.errors as string[]) || [String(r.body.error || "Couldn't save.")]);
    const st = r.body.state as MediaState;
    setSaved(st);
    setDraft(st);
    setNotice("Published. The website shows the new photos and videos within a few seconds (refresh it to see).");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const logout = async () => {
    await api("session", { method: "DELETE" });
    onOut();
  };

  const bar = (
    <div className="flex flex-wrap items-center gap-2">
      <a href="/" target="_blank" rel="noreferrer" className={`${btn} border border-white/30 text-white hover:bg-white/10`}>View site</a>
      <button onClick={() => setPassOpen(true)} className={`${btn} border border-white/30 text-white hover:bg-white/10`}>Change passcode</button>
      <button onClick={logout} className={`${btn} bg-white text-[#0f3b2e] hover:bg-white/90`}>Sign out</button>
    </div>
  );

  return (
    <Shell bar={bar}>
      {notice && <p role="status" className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{notice}</p>}
      {errors.length > 0 && (
        <div role="alert" className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {errors.map((e) => <p key={e}>{e}</p>)}
        </div>
      )}

      <Section
        title="Top-of-page photo"
        note={`${photoRule(IMAGE_SPECS.hero.minLong)} The first thing visitors see. Without a phone photo, phones show the middle of the wide one.`}
      >
        {photoPair("hero", "Phones (tall)", "aspect-[9/16]")}
      </Section>

      <Section title="Top-of-page video (optional)" note={`${VIDEO_RULE} It plays in place of the photo above; uploading a new photo there removes it.`}>
        <div className="grid gap-5 md:grid-cols-2">
          <VideoSlot
            title="Top of page"
            value={draft.hero}
            changed={draft.hero.src !== saved.hero.src || draft.hero.small?.src !== saved.hero.small?.src}
            isDefault={!changed(draft.hero, defaults.hero)}
            status={status["hero-main"] || status["hero-small"]}
            disabled={uploading || saving}
            onMain={(f) => replaceVideo("hero", "main", f, "Top-of-page video")}
            onSmall={(f) => replaceVideo("hero", "small", f, "Phone version")}
            onDropSmall={() => patch((d) => ({ ...d, hero: { ...d.hero, small: null } }))}
            onReset={() => patch((d) => ({ ...d, hero: defaults.hero }))}
          />
        </div>
      </Section>

      <Section
        title="Food photo"
        note={`${photoRule(IMAGE_SPECS.stage.minLong)} The large photo under “Great food brings everyone to the table”. Both versions crop from the centre.`}
      >
        {photoPair("moment", "Phones (4:5)", "aspect-[4/5]")}
      </Section>

      <Section title="Celebration cards" note={photoRule(IMAGE_SPECS.style.minLong) + " Cropped to a 4:5 portrait from the centre."}>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {draft.styles.map((s, i) => (
            <ImageSlot
              key={i}
              title={stylesCopy.cards[i]?.kicker || `Card ${i + 1}`}
              src={s.image}
              ratio="aspect-[4/5]"
              changed={changed(s, saved.styles[i])}
              isDefault={!changed(s, defaults.styles[i])}
              status={status[`styles-${i}`]}
              disabled={uploading || saving}
              onFile={(f) => replaceImage("styles", i, f, stylesCopy.cards[i]?.kicker || "Style card")}
              onReset={() => patch((d) => ({ ...d, styles: d.styles.map((x, j) => (j === i ? defaults.styles[i] : x)) }))}
            />
          ))}
        </div>
      </Section>

      <Section
        title={`Collage (${draft.collage.length} of ${LIMITS.collage.max})`}
        note={`${photoRule(IMAGE_SPECS.gallery.minLong)} Keep ${LIMITS.collage.min}–${LIMITS.collage.max} photos. “Wide” spans two columns, “Tall” two rows. A short description helps Google.`}
        action={
          <div className="flex flex-wrap gap-2">
            {changed(draft.collage, defaults.collage) && (
              <button className={small} disabled={uploading || saving} onClick={() => patch((d) => ({ ...d, collage: defaults.collage }))}>
                Restore original collage
              </button>
            )}
            <Pick accept={IMG_ACCEPT} multiple onFiles={addCollage} className={primary} disabled={uploading || saving || draft.collage.length >= LIMITS.collage.max}>
              + Add photos
            </Pick>
          </div>
        }
      >
        {status["collage-add"] && <p className="mb-3 text-sm text-[#0f3b2e]">{status["collage-add"]}</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {draft.collage.map((c, i) => (
            <li key={`${c.src}-${i}`} className="flex gap-3 rounded-2xl border border-ink/10 bg-white p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(c.thumb)} alt="" className="h-24 w-24 flex-none rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="mr-auto text-xs font-semibold text-ink/50">#{i + 1}</span>
                  <button className={small} aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button className={small} aria-label="Move down" disabled={i === draft.collage.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button
                    className={`${small} text-red-700`}
                    disabled={draft.collage.length <= LIMITS.collage.min}
                    title={draft.collage.length <= LIMITS.collage.min ? `Keep at least ${LIMITS.collage.min} photos` : "Remove"}
                    onClick={() => patch((d) => ({ ...d, collage: d.collage.filter((_, j) => j !== i) }))}
                  >
                    Remove
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <select
                    value={c.span}
                    onChange={(e) => setItem(i, { span: e.target.value as Span })}
                    className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-xs"
                    aria-label="Layout"
                  >
                    <option value="">Normal</option>
                    <option value="wide">Wide</option>
                    <option value="tall">Tall</option>
                  </select>
                  <Pick
                    accept={IMG_ACCEPT}
                    className={small}
                    disabled={uploading || saving}
                    onFiles={([f]) =>
                      run(`collage-${i}`, `Collage #${i + 1}`, async (say) => setItem(i, await galleryPhoto(f, say)))
                    }
                  >
                    Replace
                  </Pick>
                </div>
                <input
                  value={c.alt}
                  maxLength={LIMITS.alt.max}
                  onChange={(e) => setItem(i, { alt: e.target.value })}
                  placeholder="Describe the photo, e.g. Floral wedding stage, Pathanapuram"
                  className="mt-1.5 w-full rounded-lg border border-ink/15 px-2 py-1 text-xs"
                  aria-label={`Description of photo ${i + 1}`}
                />
                {status[`collage-${i}`] && <p className="mt-1 text-xs text-[#0f3b2e]">{status[`collage-${i}`]}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="“What we do” tiles" note={photoRule(IMAGE_SPECS.create.minLong) + " Cropped square from the centre."}>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {draft.create.map((t, i) => (
            <ImageSlot
              key={i}
              title={createCopy.tiles[i]?.title || `Tile ${i + 1}`}
              src={t.image}
              ratio="aspect-square"
              changed={changed(t, saved.create[i])}
              isDefault={!changed(t, defaults.create[i])}
              status={status[`create-${i}`]}
              disabled={uploading || saving}
              onFile={(f) => replaceImage("create", i, f, createCopy.tiles[i]?.title || "Tile")}
              onReset={() => patch((d) => ({ ...d, create: d.create.map((x, j) => (j === i ? defaults.create[i] : x)) }))}
            />
          ))}
        </div>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm text-ink/70">
            {uploading ? "Uploading… keep this page open." : dirty ? "You have unpublished changes." : "Everything is published."}
          </p>
          <div className="flex gap-2">
            <button className={ghost} disabled={!dirty || saving || uploading} onClick={() => setDraft(saved)}>Discard</button>
            <button className={primary} disabled={!dirty || saving || uploading} onClick={save}>
              {saving ? "Checking & publishing…" : "Save & publish"}
            </button>
          </div>
        </div>
      </div>

      {passOpen && <PasscodeDialog onClose={() => setPassOpen(false)} onDone={() => { setPassOpen(false); setNotice("Passcode changed. Any other signed-in device has been signed out."); }} />}
    </Shell>
  );
}

/* ---------------- pieces ---------------- */

function Section({ title, note, action, children }: { title: string; note?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mb-6 rounded-3xl bg-white p-5 shadow-[0_18px_40px_-30px_rgb(var(--espresso-rgb)/0.5)] md:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl text-[#0f3b2e]">{title}</h2>
          {note && <p className="mt-1 text-xs leading-relaxed text-ink/55">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const Badge = ({ show }: { show: boolean }) =>
  show ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-amber-800">Unsaved</span> : null;

function ImageSlot(p: {
  title: string;
  src: string;
  ratio: string;
  changed: boolean;
  isDefault: boolean;
  status?: string;
  disabled: boolean;
  onFile: (f: File) => void;
  onReset: () => void;
}) {
  return (
    <div>
      <div className={`relative ${p.ratio} overflow-hidden rounded-2xl bg-ink/5`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(p.src)} alt="" className="h-full w-full object-cover" />
        {p.status && <div className="absolute inset-0 grid place-items-center bg-black/55 p-2 text-center text-xs text-white">{p.status}</div>}
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <p className="mr-auto truncate text-xs font-medium">{p.title}</p>
        <Badge show={p.changed} />
      </div>
      <div className="mt-1 flex gap-1">
        <Pick accept={IMG_ACCEPT} className={small} disabled={p.disabled} onFiles={([f]) => p.onFile(f)}>Replace</Pick>
        {!p.isDefault && <button className={small} disabled={p.disabled} onClick={p.onReset}>Original</button>}
      </div>
    </div>
  );
}

function VideoSlot(p: {
  title: string;
  value: VideoMedia;
  changed: boolean;
  isDefault: boolean;
  status?: string;
  disabled: boolean;
  onMain: (f: File) => void;
  onSmall: (f: File) => void;
  onDropSmall: () => void;
  onReset: () => void;
}) {
  const v = p.value;
  return (
    <div className="rounded-2xl border border-ink/10 p-3">
      <div className="flex items-center gap-2">
        <p className="mr-auto text-sm font-semibold">{p.title}</p>
        <Badge show={p.changed} />
      </div>
      <div className="relative mt-2 aspect-video overflow-hidden rounded-xl bg-black">
        {v.src ? (
          <video key={v.src} src={asset(v.src)} poster={asset(v.poster)} muted loop playsInline autoPlay className="h-full w-full object-cover" />
        ) : (
          <p className="grid h-full place-items-center p-4 text-center text-sm text-white/70">No video yet. Visitors see the photo.</p>
        )}
        {p.status && <div className="absolute inset-0 grid place-items-center bg-black/60 p-3 text-center text-sm text-white">{p.status}</div>}
      </div>
      {v.src && <p className="mt-2 text-xs text-ink/55">
        Phone version: {v.small?.src ? "uploaded (vertical clip for phones)" : "none — phones show the main video, cropped"}
      </p>}
      <div className="mt-2 flex flex-wrap gap-1">
        <Pick accept={VIDEO_ACCEPT} className={small} disabled={p.disabled} onFiles={([f]) => p.onMain(f)}>{v.src ? "Replace video" : "Add video"}</Pick>
        {v.src && <Pick accept={VIDEO_ACCEPT} className={small} disabled={p.disabled} onFiles={([f]) => p.onSmall(f)}>
          {v.small?.src ? "Replace phone version" : "Add phone version"}
        </Pick>}
        {v.src && v.small?.src && <button className={small} disabled={p.disabled} onClick={p.onDropSmall}>Remove phone version</button>}
        {v.src && !p.isDefault && <button className={small} disabled={p.disabled} onClick={p.onReset}>Remove video</button>}
      </div>
    </div>
  );
}

function PasscodeDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [msg, setMsg] = useState<{ text: string; until: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const now = useNow(!!msg?.until);
  const { min, max } = LIMITS.passcode;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== again) return setMsg({ text: "The new passcodes don't match.", until: 0 });
    setBusy(true);
    const r = await api("passcode", { method: "POST", body: JSON.stringify({ current, next }) });
    setBusy(false);
    if (r.body.ok) return onDone();
    setMsg(refusal(r.body));
  };

  const field = (label: string, value: string, set: (v: string) => void, auto: string) => (
    <label className="mt-3 block text-left text-xs font-medium text-ink/70">
      {label}
      <input
        type="password"
        inputMode="numeric"
        autoComplete={auto}
        maxLength={max}
        value={value}
        onChange={(e) => set(e.target.value.replace(/\D/g, ""))}
        className="mt-1 w-full rounded-xl border border-ink/15 px-3 py-2 text-lg tracking-[0.3em] outline-none focus:border-[#0f3b2e]"
      />
    </label>
  );

  return (
    <div role="dialog" aria-modal className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-6">
        <h2 className="font-display text-2xl text-[#0f3b2e]">Change passcode</h2>
        <p className="mt-1 text-xs text-ink/55">{min}–{max} digits. Longer is safer. Other signed-in devices will be signed out.</p>
        {field("Current passcode", current, setCurrent, "current-password")}
        {field("New passcode", next, setNext, "new-password")}
        {field("New passcode again", again, setAgain, "new-password")}
        {msg && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {msg.text}
            {msg.until > now && ` ${fmtWait(msg.until - now)}.`}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={ghost} onClick={onClose}>Cancel</button>
          <button className={primary} disabled={busy || current.length < min || next.length < min || again.length < min}>
            {busy ? "Saving…" : "Change passcode"}
          </button>
        </div>
      </form>
    </div>
  );
}
