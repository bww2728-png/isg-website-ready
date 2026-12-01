import Image from "next/image";
import { type SiteImage } from "@/lib/media";

/** نسب الأبعاد المعتمدة في طبقة الوسائط — تُترجم إلى CSS aspect-ratio. */
export type Ratio = "16/9" | "3/2" | "4/3" | "4/5" | "1/1";

const DEFAULT_RATIO: Ratio = "16/9";
const DEFAULT_SIZES = "(max-width: 768px) 100vw, 50vw";

/**
 * إطار صورة موحد (CONTRACT B).
 * يعتمد next/image فقط لأن CSP يسمح بالصور المحلية: img-src 'self' data:.
 * الصورة تُملأ داخل إطار بنسبة أبعاد ثابتة لمنع القفزات في التخطيط (CLS).
 */
export function Media({
  image,
  ratio = DEFAULT_RATIO,
  sizes = DEFAULT_SIZES,
  priority = false,
  className = "",
  scrim = false,
  rounded = false,
}: {
  image?: SiteImage | null;
  ratio?: Ratio;
  sizes?: string;
  priority?: boolean;
  className?: string;
  scrim?: boolean;
  rounded?: boolean;
}) {
  // الصفحات قد تكون في منتصف الترحيل: غياب الصورة يعني عدم رسم أي عنصر.
  if (!image?.path) return null;

  const frameClass = ["media-frame", rounded ? "rounded" : "", className].filter(Boolean).join(" ");

  return (
    <div className={frameClass} style={{ aspectRatio: ratio }}>
      <Image
        src={image.path}
        alt={image.alt}
        fill
        sizes={sizes}
        style={{ objectFit: "cover" }}
        {...(priority ? { priority: true } : {})}
      />
      {scrim ? <span className="media-scrim" aria-hidden="true" /> : null}
    </div>
  );
}

/** شريط أرقام دلالي: dt = القيمة، dd = الوصف. بلا صور. */
export function StatBand({ items }: { items: readonly { value: string; label: string }[] }) {
  if (!items?.length) return null;

  return (
    <dl className="stat-band">
      {items.map((item) => (
        <div key={`${item.value}-${item.label}`}>
          <dt>{item.value}</dt>
          <dd>{item.label}</dd>
        </div>
      ))}
    </dl>
  );
}
