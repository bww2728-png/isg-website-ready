import type { Metadata } from "next";
import { Chip, Section, SectionHeading, ButtonLink } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import { images, teamPhotos } from "@/lib/media";
import {
  experienceCountries,
  journey,
  mission,
  pillars,
  presence,
  professionalLimits,
  reasons,
  site,
  standards,
  standardsNote,
  executiveToneStatement,
  integrityStatement,
  regionalExpansion,
  stakeholders,
  team,
  teamModels,
  teamScale,
  values,
  vision,
  withdrawPrinciple,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "عن ISG",
  description: site.impression,
};

const pillarIcons = ["target", "gear", "layers", "trend"] as const;

export default function AboutPage() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">{site.tagline}</span>
          <h1>عن ISG</h1>
          <p className="lead">{site.positioning}</p>
        </div>
      </div>

      {/* الرؤية والرسالة — المصدر: صفحة 3 من الملف التعريفي 2026 (نصّان رسميان) */}
      <Section muted>
        <SectionHeading eyebrow="الاتجاه" title="الرؤية والرسالة" />
        <div className="grid-2" style={{ alignItems: "start", gap: "1.5rem" }}>
          <Reveal>
            <div className="card accent-top" style={{ height: "100%" }}>
              <h3 style={{ marginTop: 0 }}>رؤيتنا</h3>
              <p style={{ marginBottom: 0 }}>{vision}</p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="card accent-top" style={{ height: "100%" }}>
              <h3 style={{ marginTop: 0 }}>رسالتنا</h3>
              <p style={{ marginBottom: 0 }}>{mission}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* أصحاب المصلحة — المصدر: صفحة 4 من الملف التعريفي 2026 */}
      <Section>
        <SectionHeading eyebrow="أصحاب المصلحة" title="لمن نعمل" />
        <div className="grid-3">
          {stakeholders.map((item, index) => (
            <Reveal key={item.title} delay={index * 80}>
              <div className="card">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="الرسالة" title="شريك تنفيذي، لا توصيات نظرية" />
        <div className="grid-2" style={{ alignItems: "center", gap: "2rem" }}>
          <Reveal>
            <Media
              image={images.about}
              ratio="3/2"
              sizes="(max-width: 900px) 100vw, 570px"
              scrim
              rounded
            />
          </Reveal>
          <Reveal delay={80}>
            <div>
              <p className="lead">{site.descriptor}</p>
              <div className="quote mt-6">{executiveToneStatement.title} — {executiveToneStatement.text}</div>
              <p className="note mt-4">{integrityStatement.title} {integrityStatement.text}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="الحضور"
          title={regionalExpansion.title}
          description={regionalExpansion.text}
        />
        <div className="grid-2" style={{ alignItems: "center", gap: "2rem" }}>
          <Reveal>
            <Media
              image={images.regional}
              ratio="3/2"
              sizes="(max-width: 900px) 100vw, 570px"
              scrim
              rounded
            />
          </Reveal>
          <Reveal delay={80}>
            <dl style={{ display: "grid", gap: "0.25rem", margin: 0 }}>
              {presence.map((item) => (
                <div
                  key={item.city}
                  style={{ padding: "0.85rem 0", borderTop: "1px solid var(--line)" }}
                >
                  <dt style={{ fontWeight: 700, color: "var(--navy-800)" }}>{item.city}</dt>
                  <dd style={{ margin: "0.2rem 0 0", color: "var(--muted)" }}>
                    {item.role}
                    <span className="note" style={{ display: "block", marginTop: "0.15rem" }}>
                      {item.status}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="note mt-4">
              نقاط الحضور أعلاه هي المواقع المعلنة. أما دول نماذج أعمالنا وخبراتنا فهي{" "}
              {experienceCountries.join("، ")}.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="القيادة وفريق العمل"
          title="من يقود العمل"
          description="الأدوار موزعة بين التشخيص المالي، وتشغيل المشاريع، وتطوير الأعمال."
        />
        <div className="grid-3">
          {team.map((member, index) => (
            <Reveal key={member.name} delay={index * 80}>
              <div className="card" style={{ padding: 0 }}>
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
                <div style={{ padding: "1.2rem 1.3rem 1.4rem" }}>
                  <h3 style={{ marginTop: 0 }}>{member.name}</h3>
                  <span className="mini-label">{member.role}</span>
                  <p className="note mt-2" style={{ marginBottom: 0 }}>
                    {member.city} · {member.experience} خبرة
                  </p>
                  {/* التركيز المهني — المصدر: صفحة 16 */}
                  <p className="note mt-2" style={{ marginBottom: 0 }}>
                    {member.focus.join(" · ")}
                  </p>
                  {/* نبذة القيادة — المصدر: صفحة 16 */}
                  <p className="note mt-4" style={{ marginBottom: 0 }}>
                    {member.bio}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="note mt-8">{teamScale}</p>
      </Section>

      {/* نماذج العمل مع الفريق ومبدأ الانسحاب — المصدر: صفحة 6 */}
      <Section muted>
        <SectionHeading
          eyebrow="العمل مع الفريق"
          title="نماذج العمل مع الفريق"
          description="نبدأ من حالة الفريق القائم: نبني القدرة أو نؤهّلها، ونغادر حين تصبح قادرة على الاستمرار وحدها."
        />
        <div className="grid-3">
          {teamModels.map((model, index) => (
            <Reveal key={model.title} delay={index * 90}>
              <div className="card accent-top" style={{ height: "100%" }}>
                <span className="number">0{index + 1}</span>
                <h3>{model.title}</h3>
                <p>{model.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <blockquote className="quote mt-6" style={{ margin: "1.5rem 0 0" }}>
          {withdrawPrinciple}
        </blockquote>
      </Section>

      <Section muted id="methodology" className="anchor">
        <SectionHeading
          eyebrow="المنهج"
          title="أربع ركائز ومنهج واحد لا ينقطع"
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
        {/* h2 لدعم تسلسل العناوين؛ الحجم يطابق h3 السابق (1.17em) فلا يتغير الشكل. */}
        <h2 className="mt-8" style={{ fontSize: "1.17em" }}>من التشخيص إلى الصفقة، بمنهج واحد لا ينقطع.</h2>
        <div className="timeline">
          {journey.map((step, index) => (
            <Reveal key={step.title} delay={index * 70}>
              <div className="card accent-top">
                <span className="step-index">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="القيم" title="قيم تستمدها من طريقة عملنا" />
        <div className="grid-3">
          {values.map((value, index) => (
            <Reveal key={value.title} delay={(index % 3) * 80}>
              <div className="card">
                <h3>{value.title}</h3>
                <p className="note mt-2">{value.evidence}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* لماذا يعملون معنا — المصدر: صفحة 17 من الملف التعريفي 2026 */}
      <Section muted>
        <SectionHeading
          eyebrow="لماذا ISG"
          title="أربعة أسباب تجعل الشركات تعمل معنا"
        />
        <div className="grid-2">
          {reasons.map((item, index) => (
            <Reveal key={item.title} delay={index * 70}>
              <div className="card">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="المعايير والحدود"
          title="أطر مرجعية معلنة، وحدود مهنية واضحة"
        />
        <div className="grid-2" style={{ alignItems: "start", gap: "1.5rem" }}>
          <Reveal>
            <div className="card">
              <span className="mini-label">أطر العمل</span>
              <h3>ما تُبنى عليه دورات العمل</h3>
              <div className="flex wrap gap-sm mt-2">
                {standards.map((standard) => (
                  <Chip key={standard} gold>
                    {standard}
                  </Chip>
                ))}
              </div>
              <p className="mt-4" style={{ marginBottom: 0 }}>
                {standardsNote}
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="card">
              <span className="mini-label">الحدود المهنية</span>
              <h3>ما لا نقدّمه</h3>
              <p>{professionalLimits}</p>
              <div className="mt-4">
                <ButtonLink href="/investment-disclaimer" variant="outline" icon="arrow-left">
                  إخلاء المسؤولية الاستثماري
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section>
        <Reveal>
          <div className="cta">
            <div>
              <h2>ابدأ بتقييم الوضع الحالي وتحديد الخطوة الأكثر تأثيراً على شركتك.</h2>
              <p>دعوة مفتوحة لحوار أول يرسم مسار الخطة.</p>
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
