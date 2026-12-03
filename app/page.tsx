import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  site,
  confidentialityRule,
  caseStudyAxes,
  philosophy,
  challenges,
  challengesStatement,
  pillars,
  audiences,
  services,
  sectors,
  journey,
  deliverables,
  values,
  ctas,
  nextSteps,
  nextStepsIntro,
  businessTransformation,
  executionPartner,
  regionalExpansion,
  teamModels,
  integrityStatement,
  whoWeServeIntro,
  reportsStatement,
  proofStats,
  presence,
  standards,
  professionalLimits,
  team,
  teamScale,
  experienceCountries,
} from "@/lib/content";
import { images, teamPhotos } from "@/lib/media";
import { Section, SectionHeading, ButtonLink, Chip } from "@/components/ui";
import { Media, StatBand } from "@/components/Media";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";

const pillarIcons = ["target", "gear", "layers", "trend"] as const;
const audienceIcons = ["user", "trend", "shield", "handshake"] as const;

const sectorGrid = {
  display: "grid",
  gap: "1.25rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
} as const;

const serviceGrid = {
  display: "grid",
  gap: "1.25rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
} as const;

const teamGrid = {
  display: "grid",
  gap: "1.25rem",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
} as const;

export const metadata: Metadata = {
  title: "استشارات مالية وتجارية — تشخيص، تحسين ربحية، جاهزية استثمارية",
  description: site.coreMessage,
  alternates: { canonical: "/" },
  openGraph: {
    title: "ISG — بوابة الحلول المبتكرة",
    description: site.coreMessage,
    url: "/",
    type: "website",
  },
};

export default function Home() {
  return (
    <>
      {/* 1 — الوعد: صورة خلفية كاملة العرض مع تعتيم يضمن تباين النص */}
      <section className="hero" id="top">
        <div style={{ position: "absolute", inset: 0, zIndex: -1, background: "var(--navy-950, #050f18)" }}>
          <Image
            src={images.hero.path}
            alt={images.hero.alt}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(5, 16, 28, 0.86) 0%, rgba(5, 16, 28, 0.9) 45%, rgba(5, 16, 28, 0.95) 100%)",
            }}
          />
        </div>
        <span className="hero-ring" aria-hidden="true" />
        <div className="container">
          <div className="hero-grid">
            <Reveal>
              <span className="eyebrow">
                {site.heroSubtitle}
              </span>
              <h1>
                {site.heroTitle[0]} <span>{site.heroTitle[1]}</span>
              </h1>
              <p className="lead">{site.heroDescription}</p>
              <div className="actions">
                <ButtonLink href="/contact" icon="arrow-left">
                  {ctas.consultation}
                </ButtonLink>
                <ButtonLink href="/#approach" variant="secondary">
                  {ctas.methodology}
                </ButtonLink>
              </div>
              <span className="hero-cue">
                <span className="line" aria-hidden="true" />
                اكتشف منهجنا
              </span>
            </Reveal>
            <Reveal delay={180}>
              <aside className="hero-card">
                {/* h2 لتسلسل عناوين صحيح (لا قفز h1→h3)؛ الأنماط المضمّنة تعوّض قواعد .hero-card h3 فلا يتغير الشكل البصري. */}
                <h2
                  style={{
                    color: "#fff",
                    fontSize: "1.17em",
                    marginBottom: "1.1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <Icon name="compass" size={20} />
                  {site.heroBadge}
                </h2>
                <ul className="hero-card-list">
                  {philosophy.map((step, index) => (
                    <li key={step.title}>
                      <span aria-hidden="true" style={{ color: "var(--gold-soft)", fontWeight: 700, minWidth: "1.6rem" }}>
                        0{index + 1}
                      </span>
                      <span>{step.title}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2 — الأرقام والحضور: شريط الإحصاءات يتداخل مع أسفل الهيرو */}
      <section style={{ padding: "0 0 clamp(3rem, 6vw, 5rem)" }}>
        <div className="container">
          <div style={{ position: "relative", zIndex: 2, marginTop: "calc(-1 * clamp(2rem, 4vw, 3.5rem))" }}>
            <StatBand items={proofStats} />
          </div>
          <div className="grid-3" style={{ marginTop: "1.25rem" }}>
            {presence.map((item, index) => (
              <Reveal key={item.city} delay={index * 80}>
                <div className="card accent-top" style={{ padding: "1.1rem 1.3rem", height: "100%" }}>
                  <span className="mini-label">الحضور</span>
                  <h3 style={{ fontSize: "1.05rem", margin: "0 0 0.3rem" }}>{item.city}</h3>
                  <p style={{ fontSize: "0.9rem" }}>{item.role}</p>
                  {item.status !== "قائم" ? (
                    <p className="note" style={{ fontSize: "0.82rem", marginBottom: 0 }}>
                      {item.status}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            ))}
          </div>
          <p className="note" style={{ marginTop: "0.9rem" }}>
            نقاط الحضور أعلاه هي المواقع المعلنة. أما دول نماذج أعمالنا وخبراتنا فهي{" "}
            {experienceCountries.join("، ")}.
          </p>
        </div>
      </section>

      {/* 2ب — فلسفة العمل: من التشخيص إلى التمكين (المصدر: صفحتان 1 و2) */}
      <Section id="philosophy">
        <SectionHeading
          eyebrow="فلسفتنا"
          title="من المالك إلى كل مستويات الهيكل الوظيفي"
          description="نبني الشركة من مصدر المشكلة، ثم ننقل القدرة إلى فريقها حتى تستمر بعدنا."
        />
        <div className="grid-4">
          {philosophy.map((step, index) => (
            <Reveal key={step.title} delay={index * 80}>
              <div className="card accent-top">
                <span className="number">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 3 — القطاعات: شبكة من بيانات sectors فقط */}
      <Section id="sectors">
        <SectionHeading
          eyebrow="التخصص"
          title="قطاعات نعمل فيها بعمق — لا كل القطاعات"
          description="لكل قطاع مؤشراته وهوامشه ودورة تحقّقه من النقد؛ نبدأ من هذه التفاصيل لا من قائمة عامة."
        />
        <div style={sectorGrid}>
          {sectors.map((sector, index) => (
            <Reveal key={sector.name} delay={(index % 3) * 70}>
              <article
                className="card"
                style={{ padding: 0, height: "100%", display: "flex", flexDirection: "column" }}
              >
                <Media
                  image={images[sector.image]}
                  ratio="3/2"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 373px"
                  className="media-frame--hover"
                />
                <div style={{ padding: "1.05rem 1.2rem 1.25rem" }}>
                  <h3 style={{ fontSize: "1.05rem", margin: 0 }}>{sector.name}</h3>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120}>
          <div className="actions" style={{ marginTop: "2rem" }}>
            <ButtonLink href="/industries" variant="outline" icon="arrow-left">
              استعرض القطاعات
            </ButtonLink>
          </div>
        </Reveal>
      </Section>

      {/* 3ب — التحديات التي نراها ودور ISG في العملية (المصدر: صفحة 5) */}
      <Section id="challenges" muted>
        <SectionHeading
          eyebrow="التحدي"
          title="حين تنمو الشركة أسرع من أنظمتها."
          description="أربع علامات نراها كثيراً لدى الشركات في مرحلة النمو، وغالباً ما تظهر معاً."
        />
        <div className="grid-2">
          {challenges.map((item, index) => (
            <Reveal key={item.title} delay={index * 70}>
              <div className="card">
                <h3 style={{ marginBottom: 0 }}>{item.title}</h3>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="quote mt-6" style={{ maxWidth: "52rem" }}>
          <strong>{challengesStatement.title}</strong> — {challengesStatement.text}
        </div>
      </Section>

      {/* 4 — الخدمات: صورة + رقم + وعد لكل وحدة خدمية */}
      <Section id="services" muted>
        <SectionHeading
          eyebrow="الخدمات"
          title={`${services.length} وحدات خدمية واضحة، وكل وحدة تبيع نتيجة مختلفة`}
          description="لا نبيع قائمة خدمات تقليدية. نربط كل تدخل بنتيجة قابلة للتفسير، وبما تتطلبه المرحلة التالية من جاهزية أو قرار."
        />
        <div style={serviceGrid}>
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={(index % 3) * 80}>
              <Link
                href={`/services/${service.slug}`}
                className="card accent-top"
                style={{ padding: 0, height: "100%", display: "flex", flexDirection: "column" }}
              >
                <Media
                  image={images[service.image]}
                  ratio="3/2"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 373px"
                  className="media-frame--hover"
                />
                <div
                  style={{
                    padding: "1.25rem 1.3rem 1.4rem",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                  }}
                >
                  <span className="number">{service.number}</span>
                  <h3>{service.title}</h3>
                  <p>{service.promise}</p>
                  <span
                    className="flex gap-sm text-gold mt-4"
                    style={{ fontWeight: 600, fontSize: "0.92rem", alignItems: "center" }}
                  >
                    استكشف الوحدة
                    <Icon name="arrow-left" size={17} className="ico-arrow" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 5 — المنهج: أربع ركائز + الأطر المرجعية وحدود النطاق */}
      <Section id="approach">
        <SectionHeading
          eyebrow="المنهج"
          title="أربع ركائز، من التشخيص إلى الاستثمار"
          description={site.coreMessage}
        />
        <div className="grid-4">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 90}>
              <div className="card accent-top">
                <span className="card-icon">
                  <Icon name={pillarIcons[index]} size={22} />
                </span>
                <span className="number">0{index + 1}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120}>
          <div className="flex wrap gap-sm" style={{ alignItems: "center", marginTop: "2.25rem" }}>
            <span className="mini-label" style={{ margin: 0, marginInlineEnd: "0.35rem" }}>
              أطر مرجعية
            </span>
            {standards.map((standard) => (
              <Chip key={standard} gold>
                {standard}
              </Chip>
            ))}
          </div>
          <p className="note" style={{ marginTop: "0.9rem", maxWidth: "820px" }}>
            {professionalLimits}
          </p>
        </Reveal>
      </Section>

      {/* 6 — الرحلة: صورة واحدة تشرح سياق القرار ثم ست مراحل */}
      <Section muted>
        <SectionHeading
          eyebrow="الرحلة"
          title="من التشخيص إلى الصفقة، بمنهج واحد لا ينقطع"
          description="التدريب ليس نشاطاً جانبياً، والملف الاستثماري ليس نقطة البداية؛ كلاهما يأتي بعد بناء أساس الشركة."
        />
        <Reveal>
          <Media
            image={images.about}
            ratio="16/9"
            sizes="(max-width: 900px) 100vw, 1160px"
            rounded
            className="mb-6"
          />
        </Reveal>
        <div className="timeline">
          {journey.map((stage, index) => (
            <Reveal key={stage.title} delay={index * 70}>
              <div className="card accent-top" style={{ height: "100%" }}>
                <span className="step-index">0{index + 1}</span>
                <h3>{stage.title}</h3>
                <p>{stage.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 7 — من نخدم؟ */}
      <Section>
        <SectionHeading
          eyebrow="الجمهور"
          title="القرار المطلوب أهم من حجم الشركة"
          description={whoWeServeIntro}
        />
        <div className="grid-4">
          {audiences.map((audience, index) => (
            <Reveal key={audience.title} delay={index * 90}>
              <div className="card">
                <span className="card-icon">
                  <Icon name={audienceIcons[index]} size={22} />
                </span>
                <h3>{audience.title}</h3>
                <span className="mini-label">الاحتياج</span>
                <p style={{ marginBottom: "1rem" }}>{audience.need}</p>
                <span className="mini-label">الخدمة الموجهة</span>
                <p style={{ marginBottom: 0 }}>{audience.service}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 8 — القيمة: ما يخرج به العميل من كل تقرير */}
      <Section muted>
        <SectionHeading
          eyebrow="القيمة"
          title={reportsStatement.title}
          description={reportsStatement.text}
        />
        <div className="grid-3">
          {deliverables.map((item, index) => (
            <Reveal key={item.title} delay={index * 90}>
              <div className="card accent-top">
                <span className="number">0{index + 1}</span>
                <h3 style={{ marginBottom: 0 }}>{item.title}</h3>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 9 — الثقة والسرية */}
      <Section>
        <SectionHeading
          eyebrow="لماذا تثق بنا"
          title={integrityStatement.title}
          description={confidentialityRule}
        />
        <Reveal>
          <div className="flex wrap gap-sm" style={{ marginBottom: "1.75rem" }}>
            {values.map((value) => (
              <Chip key={value.title}>{value.title}</Chip>
            ))}
          </div>
          <p className="lead">دراسات الحالة لدينا تُنشر بقالب ثابت — دون كشف هوية العميل:</p>
          <div className="flex wrap gap-sm">
            {caseStudyAxes.map((axis) => (
              <Chip key={axis} gold>
                {axis}
              </Chip>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* 9.5 — التحوّل المؤسسي وحلول الفريق (صفحة 6 من الملف التعريفي) */}
      <Section muted>
        <SectionHeading
          eyebrow="شريك في التنفيذ"
          title={executionPartner.title}
          description={executionPartner.text}
        />
        <Reveal>
          <div className="cta" style={{ marginBottom: "2rem" }}>
            <div>
              <span className="eyebrow" style={{ color: "var(--gold-soft)" }}>{businessTransformation.eyebrow}</span>
              <h3 style={{ color: "#fff", marginTop: "0.5rem" }}>{businessTransformation.title}</h3>
              <p style={{ marginBottom: 0 }}>{businessTransformation.text}</p>
            </div>
          </div>
        </Reveal>
        <div className="grid-3">
          {teamModels.map((model, index) => (
            <Reveal key={model.title} delay={index * 90}>
              <div className="card accent-top" style={{ height: "100%" }}>
                <span className="number">0{index + 1}</span>
                <span className="mini-label">{model.badge}</span>
                <h3>{model.title}</h3>
                <p style={{ marginBottom: 0 }}>{model.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120}>
          <blockquote className="quote mt-6" style={{ margin: "1.5rem 0 0" }}>
            <strong>{executionPartner.closingTitle}</strong> — {executionPartner.closingText}
          </blockquote>
        </Reveal>
      </Section>

      {/* 10 — الحضور الإقليمي: صورة بعرض كامل ونص فوقها */}
      <section
        id="presence"
        style={{
          position: "relative",
          overflow: "hidden",
          isolation: "isolate",
          color: "#fff",
          padding: "clamp(4.5rem, 9vw, 7rem) 0",
        }}
      >
        <div style={{ position: "absolute", inset: 0, zIndex: -1 }}>
          <Image
            src={images.regional.path}
            alt={images.regional.alt}
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(260deg, rgba(5, 16, 28, 0.95) 0%, rgba(5, 16, 28, 0.88) 55%, rgba(5, 16, 28, 0.74) 100%)",
            }}
          />
        </div>
        <div className="container">
          <div className="grid-2" style={{ alignItems: "center" }}>
            <div>
              <span className="eyebrow">التوسع الإقليمي</span>
              <h2 style={{ color: "#fff", fontSize: "var(--fs-display)", margin: "1rem 0" }}>
                {regionalExpansion.title}
              </h2>
              <p className="lead" style={{ color: "#d6e0ea" }}>
                {regionalExpansion.text}
              </p>
            </div>
            <ul role="list" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.85rem" }}>
              {presence.map((item) => (
                <li
                  key={item.city}
                  style={{
                    padding: "1rem 1.2rem",
                    border: "1px solid rgba(255, 255, 255, 0.18)",
                    borderRadius: "var(--radius, 18px)",
                    background: "rgba(6, 20, 34, 0.55)",
                  }}
                >
                  <strong style={{ display: "block", color: "var(--gold-soft)", marginBottom: "0.25rem" }}>
                    {item.city}
                  </strong>
                  <span style={{ color: "#d6e0ea", fontSize: "0.9rem" }}>{item.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 11 — الفريق: خمس قيادات + سطر حجم الفريق */}
      <Section id="team" muted>
        <SectionHeading eyebrow="القيادة وفريق العمل" title="من يقود المهمة" description={teamScale} />
        <div style={teamGrid}>
          {team.map((member, index) => (
            <Reveal key={member.name} delay={index * 90}>
              <article
                className="card"
                style={{ padding: 0, height: "100%", display: "flex", flexDirection: "column" }}
              >
                {member.photo ? (
                  <Media
                    image={teamPhotos[member.photo]}
                    ratio="4/5"
                    sizes="(max-width: 768px) 50vw, 300px"
                    rounded
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    style={{
                      aspectRatio: "4/5",
                      display: "grid",
                      placeItems: "center",
                      background:
                        "linear-gradient(160deg, var(--navy-800, #10243a), var(--navy-950, #050f18))",
                      color: "var(--gold-soft, #e8d9a8)",
                      fontSize: "2rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    {member.initials}
                  </div>
                )}
                <div style={{ padding: "1.15rem 1.3rem 1.35rem" }}>
                  <h3>{member.name}</h3>
                  <span className="mini-label">{member.role}</span>
                  <p style={{ fontSize: "0.85rem", marginBottom: "0.6rem" }}>
                    {member.city} · {member.experience}
                  </p>
                  <p className="note" style={{ marginBottom: 0 }}>
                    {member.focus.join(" · ")}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={120}>
          <div className="actions" style={{ marginTop: "2rem" }}>
            <ButtonLink href="/about" variant="outline" icon="arrow-left">
              تعرّف على ISG
            </ButtonLink>
          </div>
        </Reveal>
      </Section>

      {/* 12 — الدعوة النهائية: خلفية قاعة الاجتماعات مع تعتيم */}
      <Section>
        <Reveal>
          <div className="cta" style={{ isolation: "isolate" }}>
            <div style={{ position: "absolute", inset: 0, zIndex: -1 }}>
              <Image
                src={images.boardroom.path}
                alt={images.boardroom.alt}
                fill
                sizes="(max-width: 1200px) 100vw, 1160px"
                style={{ objectFit: "cover" }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(240deg, rgba(5, 16, 28, 0.94) 0%, rgba(5, 16, 28, 0.86) 55%, rgba(5, 16, 28, 0.7) 100%)",
                }}
              />
            </div>
            <div>
              <h2>{nextStepsIntro}</h2>
              <p>ابدأ بحوار أول يتحول إلى نقطة بداية عملية: قرار أو أولوية أو مسار جاهزية واضح.</p>
              <ol role="list" style={{ margin: "0.75rem 0 1rem", paddingInlineStart: "1.2rem", listStyle: "none", display: "grid", gap: "0.35rem" }}>
                {nextSteps.map((step, index) => (
                  <li key={step.title}>
                    <span aria-hidden="true" style={{ color: "var(--gold-soft)", fontWeight: 700, marginInlineEnd: "0.4rem" }}>
                      0{index + 1}
                    </span>
                    {step.title}
                  </li>
                ))}
              </ol>
            </div>
            <div className="actions" style={{ marginTop: 0 }}>
              <ButtonLink href="/contact" icon="arrow-left">
                {ctas.consultation}
              </ButtonLink>
              <ButtonLink href="/services/investment-readiness" variant="secondary">
                {ctas.invest}
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
