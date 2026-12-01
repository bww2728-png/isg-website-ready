import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { Section, SectionHeading } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Media } from "@/components/Media";
import { site, toWaNumber } from "@/lib/content";
import { images } from "@/lib/media";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description:
    "اطلب اجتماعاً استشارياً أو جلسة تشخيصية — شاركنا مرحلة شركتك وسيتحول الحوار الأول إلى نقطة بداية عملية.",
};

/** رابط اتصال من الأرقام المعتمدة في site.phones — بلا كتابة أرقام يدوياً. */
const telHref = (value: string) => `tel:${value.replace(/[^\d+]/g, "")}`;

const pathways = [
  {
    title: "اجتماع استشاري",
    text: "اجتماع قصير لمناقشة الوضع العام وتحديد الاتجاه.",
  },
  {
    title: "تقييم الوضع",
    text: "تقييم أولي للخطوة الأعلى أثراً على شركتك.",
  },
  {
    title: "جلسة تشخيصية",
    text: "للشركات التي تمر بضغط أو تعثر للوصول للجذر.",
  },
  {
    title: "جاهزية استثمارية",
    text: "لتأهيل وعرض الفرصة أمام المستثمر.",
  },
];

export default function ContactPage() {
  return (
    <>
      {/* شريط الصورة العلوي — بلا priority: صفحة التواصل لا تعتمد على صورة LCP. */}
      <div
        className="container"
        style={{
          paddingTop: "clamp(1.25rem, 3vw, 2rem)",
          marginBottom: "clamp(1.25rem, 3vw, 2rem)",
        }}
      >
        <Media image={images.contact} ratio="16/9" sizes="(max-width: 1200px) 100vw, 1160px" />
      </div>

      <div className="page-hero">
        <div className="container">
          <span className="eyebrow">تواصل</span>
          <h1>ابدأ بحوار أول يتحول إلى خطوة عملية</h1>
          <p className="lead">
            شاركنا المرحلة التي تمر بها الشركة، وسيتحوّل الحوار الأول إلى نقطة بداية عملية: قرار أو
            أولوية أو مسار جاهزية واضح.
          </p>
        </div>
      </div>

      <Section>
        <div className="contact-grid">
          <Reveal>
            <div>
              <SectionHeading eyebrow="البداية" title="مسارات للحوار الأول" />
              <div className="contact-paths">
                {pathways.map((path) => (
                  <div className="card" key={path.title}>
                    <span className="mini-label">{path.title}</span>
                    <p className="mt-2" style={{ marginBottom: 0 }}>{path.text}</p>
                  </div>
                ))}
              </div>
              <p className="note mt-6">كل المسارات تبدأ بالنموذج؛ سنوجهك للخطوة الأنسب لمرحلة شركتك.</p>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="card contact-card">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </Section>

      <Section muted>
        <SectionHeading eyebrow="بيانات التواصل" title="تواصل مباشر" />
        <div className="grid-3">
          {/* بلا aria-label: النص الظاهر داخل البطاقة يشتق الاسم المتاح = "البريد الإلكتروني <email>"
              فيطابق النص الظاهر حرفياً (WCAG 2.5.3). */}
          <a className="contact-card-link" href={`mailto:${site.contactEmail}`}>
            <span className="card-icon">
              <Icon name="mail" size={22} />
            </span>
            <h3>البريد الإلكتروني</h3>
            <p><span dir="ltr">{site.contactEmail}</span></p>
          </a>
          {/* بطاقات الهاتف: بلا aria-label — الاسم المتاح يشتق من "هاتف <البلد>" + الرقم الظاهرين. */}
          {site.phones.map((phone) => (
            <a
              key={phone.country}
              className="contact-card-link"
              href={telHref(phone.value)}
            >
              <span className="card-icon">
                <Icon name="phone" size={22} />
              </span>
              <h3>هاتف {phone.country}</h3>
              <p><span dir="ltr">{phone.value}</span></p>
            </a>
          ))}
          {/* واتساب: بطاقة لكل رقم معتمد. بلا aria-label — الاسم المتاح يشتق من
              "واتساب <البلد>" + الرقم الظاهر، فيطابق النص الظاهر (WCAG 2.5.3). */}
          {site.whatsappNumbers.map((n) => (
            <a
              key={n.country}
              className="contact-card-link"
              href={`https://wa.me/${toWaNumber(n.value)}?text=${encodeURIComponent("مرحباً، أود الاستفسار عن خدمات ISG Advisory.")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="card-icon">
                <Icon name="whatsapp" size={22} />
              </span>
              <h3>واتساب {n.country}</h3>
              <p><span dir="ltr">{n.value}</span></p>
            </a>
          ))}
          {/* LinkedIn: بلا aria-label — الاسم المتاح = "LinkedIn ISG Advisory" وهو نفس النص الظاهر. */}
          <a
            className="contact-card-link"
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="card-icon">
              <Icon name="trend" size={22} />
            </span>
            <h3>LinkedIn</h3>
            <p>ISG Advisory</p>
          </a>
        </div>
        <p className="note mt-8">
          تُعالج بياناتك بحد أدنى لغرض الرد على طلبك فقط، وفق سياسة الخصوصية.
        </p>
      </Section>
    </>
  );
}