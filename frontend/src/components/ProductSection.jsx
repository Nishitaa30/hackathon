// alternating product section
import { motion } from "framer-motion";
import LivePreviewCard from "./LivePreviewCard.jsx";

export default function ProductSection({
  reverse,
  eyebrow,
  title,
  logo,
  description,
  points,
  link,
  accent,
  
  previewHost,
  previewTitle,
  previewDescription,
  previewRows,
  previewMedia,
}) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div
        className={
          "grid items-center gap-10 lg:grid-cols-2 " +
          (reverse ? "lg:[&>*:first-child]:order-2" : "")
        }
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
        >
          <span className="eyebrow mb-3">{eyebrow}</span>
          <div className="mt-1 flex items-center gap-3">
            {logo && (
              <img src={logo} alt={title} className="h-11 w-11 object-contain" />
            )}
            <h2 className="font-display text-4xl font-bold text-august-ink">{title}</h2>
          </div>
          <p className="mt-4 text-lg leading-relaxed text-august-ink/70">{description}</p>
          <ul className="mt-5 space-y-2.5">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-august-ink/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-august-blush text-[10px] text-august-crimson">
                  ✓
                </span>
                <span className="text-sm">{p}</span>
              </li>
            ))}
          </ul>
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="btn-glow mt-7 inline-block rounded-full px-6 py-3 text-sm font-semibold text-white"
          >
            Explore {title} →
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 90 }}
          className="animate-float"
          style={{ animationDuration: "8s" }}
        >
          <LivePreviewCard
            url={link}
            host={previewHost}
            logo={logo}
            title={previewTitle}
            description={previewDescription}
            accent={accent}
            rows={previewRows}
            media={previewMedia}
          />
        </motion.div>
      </div>
    </section>
  );
}
