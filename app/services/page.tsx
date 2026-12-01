import type { Metadata } from "next";
import Link from "next/link";
import { Section, SectionHeading, ButtonLink } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import { services, deliverableCategories, deliverablesNote, site } from "@/lib/content";
import { images } from "@/lib/media";

export const metadata: Metadata = {
  title: "الخدمات",
  description: `${services.length} وحدات واضحة، وكل وحدة تبيع نتيجة مختلفة. نربط كل تدخل بنتيجة قابلة للتفسير وما تتطلبه المرحلة التالية.`,
};

export default function ServicesPage() {
  return (
    <>
      {/* غلاف علوي: قاعة القرار — بلا priority لأنها ليست صورة LCP في صفحة الفهرس. */}
      <div
        className="container"
        style={{
          paddingTop: "clamp(1.25rem, 3vw, 2rem)",
          marginBottom: "clamp(1.25rem, 3vw, 2rem)",
        }}
      >
        <Media
          image={images.boardroom}
          ratio="16/9"
          sizes="(max-width: 1200px) 100vw, 1160px"
        />
      </div>

      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">{site.tagline}</span>
          <h1>الخدمات</h1>
          <p className="lead">
            {`${services.length} وحدات واضحة، وكل وحدة تبيع نتيجة مختلفة. لا نبيع قائمة خدمات تقليدية. نربط كل تدخل بنتيجة قابلة للتفسير، وبما تتطلبه المرحلة التالية من جاهزية أو قرار.`}
          </p>
        </div>
      </div>

      <Section>
        <SectionHeading eyebrow="الخدمات" title={`${services.length} وحدات واضحة، وكل وحدة تبيع نتيجة مختلفة.`} />
        <div className="grid-2">
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={(index % 2) * 90}>
              {/* بلا aria-label: الاسم المتاح يُشتق من محتوى البطاقة (الرقم + العنوان + الوعد + «استكشف الوحدة») ليطابق النص الظاهر — توافق WCAG 2.5.3. */}
              <Link
                href={`/services/${service.slug}`}
                className="card accent-top"
                style={{ display: "block", color: "inherit", textDecoration: "none" }}
              >
                <Media
                  image={images[service.image]}
                  ratio="3/2"
                  sizes="(max-width: 900px) 100vw, 570px"
                  className="media-frame--hover"
                  rounded
                />
                <span className="number mt-4">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.promise}</p>
                <p className="flex gap-sm text-gold mt-4" style={{ fontWeight: 600, fontSize: ".92rem" }}>
                  استكشف الوحدة
                  <Icon name="arrow-left" size={17} className="ico-arrow" />
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* المخرجات — تسع فئات من الملف التعريفي 2026 (صفحة 10) بعناصرها الحرفية. */}
      <Section id="deliverables">
        <SectionHeading
          eyebrow="المخرجات"
          title="تسع فئات من المخرجات"
          description={deliverablesNote}
        />
        <div className="grid-3">
          {deliverableCategories.map((category, index) => (
            <Reveal key={category.title} delay={(index % 3) * 70}>
              <div className="card accent-top">
                <span className="mini-label">فئة</span>
                <h3>{category.title}</h3>
                <ul className="list-check mt-4" role="list">
                  {category.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="note mt-6">
          المراجعة الداخلية قدرة تفصيلية ضمن خدمة الرقابة الداخلية وإدارة المخاطر.{" "}
          <Link href="/services/internal-control#internal-audit">اطّلع على المراجعة الداخلية</Link>
        </p>
      </Section>

      <Section muted>
        <Reveal>
          <div className="cta">
            <div>
              <h2>ابدأ بتقييم الوضع الحالي وتحديد الخطوة الأكثر تأثيراً على شركتك.</h2>
              <p>نحدد معاً الخطوة الأولى المناسبة لمرحلة شركتك الحالية.</p>
            </div>
            <ButtonLink href="/contact" icon="arrow-left">
              اطلب اجتماعاً استشارياً
            </ButtonLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
