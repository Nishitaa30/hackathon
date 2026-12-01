// product preview card w/ demo clip
import { motion } from "framer-motion";

function DemoMedia({ media, alt }) {
  if (!media) return null;
  const isVideo = /\.(mp4|webm)$/i.test(media);
  if (isVideo) {
    return (
      <video
        src={media}
        autoPlay
        loop
        muted
        playsInline
        className="h-full w-full object-cover"
      />
    );
  }
  return <img src={media} alt={alt} className="h-full w-full object-cover" />;
}

export default function LivePreviewCard({
  url,
  host,
  logo,
  title,
  description,
  accent,
  rows,
  media,
}) {
  return (
    <div className="glass overflow-hidden rounded-3xl shadow-2xl">
      <div className="flex items-center gap-2 border-b border-white/50 bg-white/60 px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-red-400" />
        <span className="h-3 w-3 rounded-full bg-yellow-400" />
        <span className="h-3 w-3 rounded-full bg-green-400" />
        <div className="ml-2 flex flex-1 items-center gap-1.5 truncate rounded-full bg-white/80 px-3 py-1 text-xs text-august-ink/60">
          <span>🔒</span>
          {host}
        </div>
      </div>

      {media && (
        <div className="relative aspect-video w-full overflow-hidden bg-august-ink/5">
          <DemoMedia media={media} alt={`${title} demo`} />
          <span
            className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white shadow"
            style={{ background: accent }}
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            Live demo
          </span>
        </div>
      )}

      <div className="relative p-6">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full blur-2xl"
          style={{ background: `${accent}22` }}
        />
        <div className="mb-3 flex items-center gap-2">
          {logo && (
            <img src={logo} alt={host} className="h-8 w-8 object-contain" />
          )}
          <span
            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white"
            style={{ background: accent }}
          >
            {host}
          </span>
        </div>
        <h3 className="font-display text-xl font-bold text-august-ink">{title}</h3>
        <p className="mt-2 text-sm text-august-ink/70">{description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {rows.map((r) => (
            <span
              key={r}
              className="rounded-full bg-white/70 px-3 py-1 text-xs text-august-ink/70"
            >
              {r}
            </span>
          ))}
        </div>

        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="btn-glow mt-5 inline-flex w-full items-center justify-center gap-1 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
        >
          Open {host} →
        </a>
      </div>
    </div>
  );
}
