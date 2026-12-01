import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SectionHeading, ButtonLink, Chip } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/seo";
import {
  services,
  caseStudies,
  professionalLimits,
  confidentialityRule,
  investmentReadiness,
  internalAudit,
  hrRestructuring,
} from "@/lib/content";
import { images } from "@/lib/media";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return { title: service.title, description: service.promise };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const relatedCases = caseStudies.filter((cs) => cs.serviceSlug === service.slug);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "الرئيسية", path: "/" },
          { name: "الخدمات", path: "/services" },
          { name: service.title, path: `/services/${slug}` },
        ])}
      />
      <JsonLd
        data={serviceJsonLd({
          slug: service.slug,
          title: service.title,
          promise: service.promise,
          broader: service.broader,
        })}
      />

      <div className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <Link href="/services">الخدمات</Link>
          </nav>
          <span className="eyebrow">الوحدة {service.number}</span>
          <h1>{service.title}</h1>
          <p className="lead" style={{ color: "#d6e0ea" }}>{service.promise}</p>
          <div className="actions">
            <ButtonLink href="/contact" icon="arrow-left">
              ناقش هذه الخدمة
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* صورة الوحدة أعلى المحتوى — priority مسموح هنا فقط: أول صورة في الصفحة (LCP). */}
      <div className="container" style={{ marginTop: "clamp(1.5rem, 3vw, 2.5rem)" }}>
        <Media
          image={images[service.image]}
          ratio="16/9"
          priority
          sizes="(max-width: 1200px) 100vw, 1160px"
        />
      </div>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="ماذا نقدم" title={service.marketing} />
          <p className="lead">{service.broader}</p>
          <h3 className="mt-6">{service.headline}</h3>
          <div className="grid-4">
            {service.outputs.map((output, index) => (
              <Reveal key={output} delay={index * 70}>
                <div className="card accent-top">
                  <span className="mini-label">مخرج</span>
                  <p className="mt-2" style={{ fontWeight: 600, color: "var(--navy-800)" }}>{output}</p>
                </div>
              </Reveal>
            ))}
          </div>
          {/* النطاق الرسمي للخدمة — النقاط الحرفية كما وردت في الملف التعريفي 2026 (صفحة 7). */}
          <h3 className="mt-6">النطاق الرسمي للخدمة</h3>
          <ul className="list-check mt-4" role="list">
            {service.scope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <SectionHeading eyebrow="الإطار" title="ما نحلّه / ما نقدمه / ما يتغيّر" />
          {service.problems.map((problem, index) => (
            <Reveal key={index} delay={index * 70} className="triple">
              <div className="card">
                <span className="mini-label">ما نحلّه</span>
                <p>{problem.problem}</p>
              </div>
              <div className="card">
                <span className="mini-label">ماذا نقدم</span>
                <p>{problem.offer}</p>
              </div>
              <div className="card">
                <span className="mini-label">ما يتغيّر</span>
                <p>{problem.change}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* الجاهزية الاستثمارية تُعرض من investmentReadiness (صفحة 9) كي لا تتكرر المراحل والحدود مرتين. */}
      {service.slug === "investment-readiness"
        ? null
        : service.blocks.map((block, blockIndex) => {
            switch (block.kind) {
              case "phases":
                return (
                  <section key={blockIndex} className="section">
                    <div className="container">
                      <SectionHeading eyebrow="المنهج" title={block.title} />
                      <p className="lead">{block.intro}</p>
                      <div className="grid-3">
                        {block.items.map((item, index) => (
                          <Reveal key={index} delay={index * 80}>
                            <div className="card accent-top">
                              <span className="number">0{index + 1}</span>
                              <h3>{item.title}</h3>
                              <p>{item.text}</p>
                            </div>
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  </section>
                );
              case "audiences":
                return (
                  <section key={blockIndex} className="section section-muted">
                    <div className="container">
                      <SectionHeading eyebrow="الفئات" title={block.title} />
                      <div className="grid-4">
                        {block.items.map((item, index) => (
                          <Reveal key={index} delay={index * 70}>
                            <div className="card">
                              <span className="card-icon">
                                <Icon name={index % 2 === 0 ? "user" : "gear"} size={22} />
                              </span>
                              <h3>{item.title}</h3>
                              <p>{item.text}</p>
                            </div>
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  </section>
                );
              case "stages":
                return (
                  <section key={blockIndex} className="section">
                    <div className="container">
                      <SectionHeading eyebrow="المراحل" title={block.title} />
                      <p className="note mb-6">{block.note}</p>
                      <ul className="steps-list" role="list">
                        {block.items.map((item, index) => (
                          <li key={index}>
                            <strong>{item.title}</strong> {item.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                );
              case "responsible":
                return (
                  <section key={blockIndex} className="section section-muted">
                    <div className="container">
                      <Reveal>
                        <div className="quote">{block.text}</div>
                      </Reveal>
                      {service.slug === "investment-readiness" ? (
                        <p className="note mt-6" style={{ maxWidth: "46rem" }}>
                          {professionalLimits}
                        </p>
                      ) : null}
                    </div>
                  </section>
                );
              default:
                return null;
            }
          })}

      {/* الجاهزية الاستثمارية — تفصيل الوحدة 04: الأبعاد الستة، المراحل الخمس، مخرجات العميل، وحدود النطاق (صفحة 9). */}
      {service.slug === "investment-readiness" ? (
        <>
          <section className="section section-muted">
            <div className="container">
              <SectionHeading eyebrow="أبعاد الجاهزية" title="ما يُقيَّم قبل عرض الشركة على المستثمر" />
              <ul className="list-check" role="list">
                {investmentReadiness.dimensions.map((dimension) => (
                  <li key={dimension}>{dimension}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="section">
            <div className="container">
              <SectionHeading eyebrow="مراحل العمل" title="خمس مراحل بترتيب رسمي" />
              <div className="grid-3">
                {investmentReadiness.phases.map((phase, index) => (
                  <Reveal key={phase.title} delay={index * 80}>
                    <div className="card accent-top">
                      <span className="number">0{index + 1}</span>
                      <h3>{phase.title}</h3>
                      <p>{phase.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          <section className="section section-muted">
            <div className="container">
              <SectionHeading eyebrow="التسليم" title="ما تستلمه الشركة" />
              <ul className="list-check" role="list">
                {investmentReadiness.clientOutputs.map((output) => (
                  <li key={output}>{output}</li>
                ))}
              </ul>
              <p className="note mt-6" style={{ maxWidth: "46rem" }}>
                {investmentReadiness.boundaries}
              </p>
            </div>
          </section>
        </>
      ) : null}

      {/* المراجعة الداخلية — قدرة تفصيلية ضمن الوحدة 05. المرساة #internal-audit إلزامية لتحويل next.config.ts. */}
      {service.slug === "internal-control" ? (
        <section className="section" id="internal-audit">
          <div className="container">
            <SectionHeading
              eyebrow="قدرة تفصيلية"
              title={internalAudit.title}
              description={internalAudit.lead}
            />
            <p className="flex gap-sm mt-4" style={{ alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600, color: "var(--navy-800)" }}>
                {`اعتماد المراجعة الداخلية — ${internalAudit.accreditation.country}:`}
              </span>
              <Chip gold>{internalAudit.accreditation.status}</Chip>
            </p>
            <p className="note mt-4" style={{ maxWidth: "46rem" }}>
              {internalAudit.accreditation.text}
            </p>
            <div className="grid-3 mt-6">
              {internalAudit.components.map((component, index) => (
                <Reveal key={component.title} delay={index * 70}>
                  <div className="card accent-top">
                    <span className="number">0{index + 1}</span>
                    <h3>{component.title}</h3>
                    <p>{component.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* تأسيس الموارد البشرية — قدرة تفصيلية ضمن وحدة التدريب والتأهيل (صفحة 12). */}
      {service.slug === "training" ? (
        <section className="section section-muted">
          <div className="container">
            <SectionHeading eyebrow="قدرة تفصيلية" title="تأسيس الموارد البشرية" />
            <p className="lead">{hrRestructuring.intro}</p>
            <div className="grid-3 mt-6">
              {hrRestructuring.components.map((component, index) => (
                <Reveal key={component} delay={index * 70}>
                  <div className="card accent-top">
                    <span className="number">0{index + 1}</span>
                    <p className="mt-2" style={{ fontWeight: 600, color: "var(--navy-800)" }}>
                      {component}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {relatedCases.length > 0 ? (
        <section className="section section-muted">
          <div className="container">
            <SectionHeading
              eyebrow="أعمال ذات صلة"
              title="حالات مجهولة الهوية تشرح المنهجية"
              description={relatedCases[0].note ?? confidentialityRule}
            />
            <div className="grid-2">
              {relatedCases.map((cs, index) => (
                <Reveal key={cs.slug} delay={index * 70}>
                  <Link href="/case-studies" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="card accent-top">
                      <h3 style={{ fontSize: "1.1rem" }}>{cs.title}</h3>
                      <p className="mt-2" style={{ marginBottom: 0 }}>{cs.context} — {cs.sector}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="cta">
              <div>
                <h2>ابدأ بالحوار الأول: قرار أو أولوية أو مسار جاهزية واضح.</h2>
                <p>شاركنا مرحلة شركتك وسنتحول إلى نقطة بداية عملية.</p>
              </div>
              <ButtonLink href="/contact" icon="arrow-left">
                اطلب جلسة تشخيصية
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}