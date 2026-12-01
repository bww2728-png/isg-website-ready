import type { Metadata } from "next";
import { Section, SectionHeading, ButtonLink } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import { images } from "@/lib/media";
import {
  caseStudyAxes,
  caseStudyDescriptions,
  confidentialityRule,
  ctas,
  sectors,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "القطاعات",
  description: confidentialityRule,
};

/** العدد مشتق من البيانات، فلا يبقى أي نص يذكر عدداً قديماً. */
const sectorCount = `${sectors.length} قطاعاً`;

export default function IndustriesPage() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">القطاعات</span>
          <h1>القطاعات</h1>
          <p className="lead">{confidentialityRule}</p>
        </div>
      </div>

      <Section>
        <SectionHeading
          eyebrow="التخصص"
          title={`${sectorCount} — لا كل القطاعات`}
          description={`عملنا في ${sectorCount}، والتدخل يُصمّم حسب الأولوية لا حسب القطاع: الأولوية تحدد أين يبدأ العمل، والقطاع يحدد شكل التنفيذ ونقاط القياس.`}
        />
        <ul
          role="list"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.25rem",
            listStyle: "none",
            margin: 0,
            padding: 0,
          }}
        >
          {sectors.map((sector, index) => (
            <li key={sector.name} style={{ display: "grid" }}>
              <Reveal delay={(index % 3) * 70}>
                <div className="card" style={{ padding: 0, height: "100%" }}>
                  <Media
                    image={images[sector.image]}
                    ratio="3/2"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 275px"
                  />
                  <div style={{ padding: "1.15rem 1.25rem 1.35rem" }}>
                    <h3 style={{ marginTop: 0 }}>{sector.name}</h3>
                    <p className="note" style={{ marginBottom: 0 }}>
                      {sector.note}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow="دراسات الحالة"
          title="قالب نلتزم به دون كشف الهوية"
          description={confidentialityRule}
        />
        <div className="grid-4">
          {caseStudyAxes.map((axis, index) => (
            <Reveal key={axis} delay={index * 80}>
              <div className="card">
                <span className="mini-label">{axis}</span>
                <p className="mt-2" style={{ marginBottom: 0, color: "var(--muted)" }}>
                  {caseStudyDescriptions[index]}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal>
          <Media
            image={images.boardroom}
            ratio="3/2"
            sizes="(max-width: 900px) 100vw, 1160px"
            scrim
            rounded
          />
        </Reveal>
        <Reveal delay={80}>
          <div className="cta mt-6">
            <div>
              <h2>ناقش وضع شركتك في قطاعك</h2>
              <p>دون كشف أي بيانات، نبدأ بقراءة أولية لموضعك.</p>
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
