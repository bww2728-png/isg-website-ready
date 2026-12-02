import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/content";

type LogoProps = {
  /** true يجعل الشعار صورة priority (preload + eager). الافتراضي false
      حتى لا تُحمّل صورتان بنفس الأولوية في الصفحة (هيدر + فوتر). */
  priority?: boolean;
};

export function Logo({ priority = false }: LogoProps) {
  // بلا شرطة "—" في aria-label: فصل النص بالشرطة يكسر تطابق الاسم المتاح مع النص الظاهر
  // (label-content-name-mismatch / WCAG 2.5.3). الشعار aria-hidden فنبقي aria-label على الرابط.
  return (
    <Link href="/" className="brand" aria-label={`${site.nameAr} ${site.shortcut} ${site.tagline}`}>
      <span className="brand-logo" aria-hidden="true">
        <Image
          src="/logo-full.webp"
          alt=""
          width={360}
          height={602}
          sizes="64px"
          priority={priority}
          quality={92}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </span>
      <span className="brand-word">
        <span>ISG</span>
        <small>{site.tagline}</small>
      </span>
    </Link>
  );
}
