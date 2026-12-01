import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Chip, Section, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { images } from "@/lib/media";
import { caseStudies, caseStudyAxes, confidentialityRule, ctas, services } from "@/lib/content";

export const metadata: Metadata = {
  title: "الأعمال",
  description: confidentialityRule,
  alternates: { canonical: "/case-studies" },
};

const axisLabels = caseStudyAxes;

/** وصف مشتق حرفياً من محاور دراسات الحالة الحالية في المصدر. */
const axesDescription = `كل حالة تُعرض على المحاور الأربعة نفسها: ${caseStudyAxes.join("، ")} — كما نراجع عملنا دائماً.`;

export default function CaseStudiesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "الرئيسية", path: "/" },
          { name: "الأعمال", path: "/case-studies" },
        ])}
      />

      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">الأعمال</span>
          <h1>كيف نعمل — كما نراه على الأرض</h1>
          <p className="lead">{confidentialityRule}</p>
          <div className="mt-8" style={{ maxWidth: "720px" }}>
            <Media image={images.control} ratio="3/2" sizes="(max-width: 768px) 100vw, 720px" rounded />
          </div>
        </div>
      </div>

      <Section>
        <SectionHeading
          eyebrow="دراسات الحالة"
          title="حالات مجهولة الهوية بمنهج موحد"
          description={axesDescription}
        />
        <div className="grid-3">
          {caseStudies.map((cs, index) => (
            <Reveal key={cs.slug} delay={(index % 3) * 80}>
              <div className="card accent-top" style={{ height: "100%" }}>
                <div className="flex" style={{ justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                  <span className="number" style={{ marginBottom: 0 }}>{cs.number}</span>
                  <Chip>{cs.sector}</Chip>
                </div>
                <h3 style={{ fontSize: "1.1rem" }}>{cs.title}</h3>
                <p className="note mt-2" style={{ marginBottom: 0 }}>{cs.context}</p>
                <p className="note mt-2" style={{ marginBottom: 0 }}>{cs.country}</p>
                {cs.status === "preliminary" ? (
                  <div className="mt-2">
                    <Chip gold>مشروع جديد — نطاق أولي</Chip>
                  </div>
                ) : null}
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {caseStudies.map((cs, index) => {
        const service = services.find((s) => s.slug === cs.serviceSlug);
        return (
          <Section key={cs.slug} muted={index % 2 === 1}>
            <Reveal>
              {cs.status === "preliminary" ? (
                <div style={{ marginBottom: "0.75rem" }}>
                  <Chip gold>مشروع جديد — نطاق أولي</Chip>
                </div>
              ) : null}
              <SectionHeading
                eyebrow={`${cs.sector} — ${cs.country}`}
                title={cs.title}
              />
            </Reveal>
            <Reveal>
              <div style={{ maxWidth: "760px", marginBottom: "1.5rem" }}>
                <Media
                  image={images[cs.image]}
                  ratio="3/2"
                  sizes="(max-width: 900px) 100vw, 760px"
                  scrim
                  rounded
                />
              </div>
            </Reveal>
            <div className="grid-4">
              <Reveal delay={0}>
                <div className="card">
                  <span className="mini-label">{axisLabels[0]}</span>
                  <p className="mt-2" style={{ marginBottom: 0, color: "var(--muted)" }}>{cs.context}</p>
                </div>
              </Reveal>
              <Reveal delay={70}>
                <div className="card">
                  <span className="mini-label">{axisLabels[1]}</span>
                  <p className="mt-2" style={{ marginBottom: 0, color: "var(--muted)" }}>{cs.challenge}</p>
                </div>
              </Reveal>
              <Reveal delay={140}>
                <div className="card">
                  <span className="mini-label">{axisLabels[2]}</span>
                  <ul style={{ margin: "0.75rem 0 0", paddingRight: "1.1rem", color: "var(--muted)" }}>
                    {cs.workPerformed.map((item, i) => (
                      <li key={i} style={{ marginBottom: "0.5rem" }}>{item}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={210}>
                <div className="card">
                  <span className="mini-label">{axisLabels[3]}</span>
                  <p className="mt-2" style={{ marginBottom: 0, color: "var(--muted)" }}>{cs.result}</p>
                </div>
              </Reveal>
            </div>
            <Reveal>
              <p className="note mt-4">
                {cs.note ?? confidentialityRule}
                {service ? (
                  <>
                    {" — الخدمة المرتبطة: "}
                    <Link href={`/services/${service.slug}`} style={{ color: "var(--gold-text)", fontWeight: 600 }}>
                      {service.title}
                    </Link>
                  </>
                ) : null}
              </p>
            </Reveal>
          </Section>
        );
      })}

      <Section>
        <Reveal>
          <div className="cta">
            <div>
              <h2>ناقش وضع شركتك في قطاعك.</h2>
              <p>دون كشف أي بيانات، نبدأ بقراءة أولية لموضعك ثم نحدد الخطوة الأكثر تأثيراً.</p>
            </div>
            <ButtonLink href="/contact" icon="arrow-left">
              {ctas.consultation}
            </ButtonLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
