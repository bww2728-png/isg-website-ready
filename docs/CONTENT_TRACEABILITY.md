# تتبّع المحتوى من المصدر إلى الواجهة — Content Traceability

الفرع: `fix/isg-profile-2026-content-fidelity`

المصدر: ISG Profile.pdf 2026 (18 صفحة)

تاريخ التدقيق: 2026-12-01

الغرض: إثبات أي عنصر في الملف التعريفي يمثَّل بأي عنصر في الكود، وعلى أي واجهة يظهر. لا يحتوي الجدول أي عنصر بلا مسار دليل.

مرجعية العناصر: مراجع `lib/**` رمزية بالمعرّف (`site.*`، واسم التصدير مثل `services` أو `presence`، والدالة مثل `organizationJsonLd`)، ومراجع `app/**` رمزية بالقسم — لا أرقام أسطر، لأن أرقام الأسطر تنزاح مع كل تعديل.

## جدول التتبّع

| صفحة الملف | العنصر | التمثيل في الكود | الواجهة التي تعرضه (app/...) | ملاحظة |
| --- | --- | --- | --- | --- |
| 1 | اسم الشركة والاختصار | `lib/content.ts → site.nameAr, site.shortcut` | `components/Logo.tsx → الشعار (aria-label للرابط)`، `app/layout.tsx → metadata (site.nameAr, site.shortcut)` | `nameAr` = «بوابة الحلول المبتكرة»، `shortcut` = `ISG`. |
| 1، 18 | الوسم الرسمي للشركة | `lib/content.ts → site.tagline` | `components/Logo.tsx → الشعار (site.tagline)`، `app/page.tsx → قسم الوعد (hero)`، `app/about/page.tsx → الغلاف (site.tagline)`، `app/services/page.tsx → الغلاف (site.tagline)` | `BUSINESS AND FINANCIAL ADVISORY` مطابق لغلاف صفحة 1 والغلاف الخلفي؛ سابقاً كان مسجَّلاً كنص بلا أصل في الملف. |
| 1 | العنوان الرئيسي (نبني شركات أقوى...) | `lib/content.ts → site.heroTitle` | `app/page.tsx → قسم الوعد (hero)` | مطابق لحرفية غلاف الملف. |
| 1 | الخط الخدمي (هيكلة/إدارية/تطوير/مالية) | `lib/content.ts → site.activity` | `app/page.tsx → قسم الوعد (hero)` | يُعرض بصيغة النشاط المختصرة. |
| 1 | وسم «من التشخيص إلى التنفيذ» | لا يوجد في `lib/content.ts` | `app/page.tsx → قسم الوعد (hero) — بطاقة «من التشخيص إلى التنفيذ»` | نص مكتوب مباشرة في الواجهة، مطابق لغلاف الملف. |
| 1، 2 | فلسفة العمل الرباعية (تشخيص/تأهيل/تدريب/تمكين) | `lib/content.ts → philosophy` | `app/page.tsx → قسم «فلسفتنا» (philosophy)` | القسم `id="philosophy"`؛ غير مضمَّن في مساعد المحادثة (`lib/assistant/knowledge.ts → استيرادات knowledgeBase`). |
| 2 | التعريف الرسمي | `lib/content.ts → site.descriptor` | `app/page.tsx → قسم الوعد (hero)`، `app/about/page.tsx → قسم «شريك تنفيذي» (site.descriptor)` | نُقل حرفياً بحسب تعليق المصدر. |
| 2 | 4 سنوات في السوق الكويتي | `lib/content.ts → site.yearsInKuwait`، `lib/content.ts → proofStats` | `app/page.tsx → شريط الإحصاءات (proofStats)` | `site.yearsInKuwait` غير مستخدم مباشرة؛ المعروض من `proofStats`. |
| 2 | المخرجات الثلاث | `lib/content.ts → deliverables` | `app/page.tsx → قسم «القيمة» (deliverables)` | مصدرها صفحة 2 لا صفحة 10. |
| 2 | لافتة «لا تكتفي تقاريرنا...» | `lib/content.ts → deliverables[0].text` | `app/page.tsx → قسم «القيمة» (deliverables[0].text)` | تُعرض كعنوان قسم. |
| 3 | الرؤية والرسالة | `lib/content.ts → vision, mission` | `app/about/page.tsx → قسم «الرؤية والرسالة»` | نصّان رسميان. |
| 3 | القيم الأربع | `lib/content.ts → values` (مشتقة من `VALUES`) | `app/page.tsx → قسم «لماذا تثق بنا» (values)`، `app/about/page.tsx → قسم «القيم» (values)` | `values` مشتقة من `VALUES` مع حقل `evidence` للتوافق. |
| 4 | الشرائح الأربع | `lib/content.ts → audienceStages`، `lib/content.ts → audiences` | `app/page.tsx → قسم «الجمهور» (audiences)`، `lib/form.ts → validateLead (audienceStages)` | `audienceStages` تُستخدم في تحقق نموذج التواصل أيضاً. |
| 4 | أصحاب المصلحة الثلاثة | `lib/content.ts → stakeholders` | `app/about/page.tsx → قسم «لمن نعمل» (stakeholders)` | القسم «لمن نعمل». |
| 5 | التحديات الأربع | `lib/content.ts → challenges` | `app/page.tsx → قسم «التحديات» (challenges)` | القسم `id="challenges"`. |
| 5 | دور ISG في العملية | `lib/content.ts → challengeRole` | `app/page.tsx → قسم «التحديات» (challengeRole)` | نص تمهيدي أسفل بطاقات التحديات. |
| 6 | نماذج فرق العمل الثلاثة | `lib/content.ts → teamModels` | `app/about/page.tsx → قسم «نماذج العمل مع الفريق» (teamModels)` | |
| 6 | مبدأ الانسحاب | `lib/content.ts → withdrawPrinciple` | `app/about/page.tsx → قسم «نماذج العمل مع الفريق» (withdrawPrinciple)` | |
| 7 | الخدمات الست | `lib/content.ts → services` | `app/services/page.tsx → قسم «الخدمات» (services)`، `app/page.tsx → قسم «الخدمات» (services)` | الرقم والعنوان والوعد لكل وحدة (`services[i].number`، `services[i].title`، `services[i].promise`). |
| 7 | نطاق كل خدمة | `lib/content.ts → services[i].scope` | `app/services/[slug]/page.tsx → قسم «النطاق الرسمي للخدمة» (services[i].scope)` | `services[i].sourcePage = 7` لكل خدمة من الست. |
| 8 | مكوّنات المراجعة الداخلية الستة | `lib/content.ts → internalAudit.components` | `app/services/[slug]/page.tsx → قسم «المراجعة الداخلية» (#internal-audit)` | تُعرض داخل صفحة خدمة «الرقابة الداخلية وإدارة المخاطر». |
| 8 | اعتماد السعودية «قيد الإجراء» | `lib/content.ts → internalAudit.accreditation` | `app/services/[slug]/page.tsx → قسم «المراجعة الداخلية» (internalAudit.accreditation)`، `lib/assistant/knowledge.ts → مدخل «service-internal-control»` | الحالة تحتاج تحديثاً (بند 4 في `CONTENT_CONFIRMATIONS.md`). |
| 9 | أبعاد الجاهزية الستة | `lib/content.ts → investmentReadiness.dimensions` | `app/services/[slug]/page.tsx → قسم «أبعاد الجاهزية»` | |
| 9 | المراحل الخمس | `lib/content.ts → investmentReadiness.phases` | `app/services/[slug]/page.tsx → قسم «مراحل العمل»` | تُعرض أيضاً ككتلة `stages` داخل خدمة الجاهزية. |
| 9 | مخرجات العميل الستة | `lib/content.ts → investmentReadiness.clientOutputs` | `app/services/[slug]/page.tsx → قسم «التسليم» (clientOutputs)` | |
| 9 | حدود النطاق المهني | `lib/content.ts → investmentReadiness.boundaries` | `app/services/[slug]/page.tsx → قسم «التسليم» (boundaries)` | |
| 9، 10 | صياغة الحدود الموحّدة | `lib/content.ts → professionalLimits` | `app/services/[slug]/page.tsx → كتلة «المسؤولية» (professionalLimits)`، `app/page.tsx → قسم «المنهج» (professionalLimits)`، `app/about/page.tsx → قسم «المعايير والحدود» (professionalLimits)` | تجمع حدود صفحتي 9 و10 في نص واحد. |
| 10 | فئات المخرجات التسع | `lib/content.ts → deliverableCategories` | `app/services/page.tsx → قسم «المخرجات» (#deliverables)` | |
| 10 | ملاحظة إصدار المخرجات | `lib/content.ts → deliverablesNote` | `app/services/page.tsx → قسم «المخرجات» (deliverablesNote)` | |
| 11 | منهجية العمل الست | `lib/content.ts → journey` | `app/page.tsx → قسم «الرحلة» (journey)`، `app/about/page.tsx → قسم «المنهج» (journey)` | |
| 11 | مبادئ العمل الأربعة | `lib/content.ts → pillars` (و`statements` اسم بديل) | `app/page.tsx → قسم «المنهج» — الركائز (pillars)`، `app/about/page.tsx → قسم «المنهج» — الركائز (pillars)` | `statements` اسم بديل لـ`pillars`. |
| 11 | الأطر المرجعية | `lib/content.ts → standards` | `app/page.tsx → قسم «المنهج» (standards)`، `app/about/page.tsx → قسم «المعايير والحدود» (standards)` | ISO 9001 / COSO 2013 / IFRS. |
| 12 | مكوّنات الموارد البشرية الخمسة | `lib/content.ts → hrRestructuring.components` | `app/services/[slug]/page.tsx → قسم «تأسيس الموارد البشرية» (hrRestructuring.components)` | تُعرض داخل خدمة «التدريب والتأهيل المؤسسي». |
| 13 | أمثلة مشاريع 1–4 | `lib/content.ts → caseStudies` | `app/case-studies/page.tsx → شبكة «دراسات الحالة» والأقسام التفصيلية` | `caseStudies[i].sourcePage = 13` للنماذج 1–4. |
| 14 | أمثلة مشاريع 5–9 | `lib/content.ts → caseStudies` | `app/case-studies/page.tsx → شبكة «دراسات الحالة» (شارة «مشروع جديد — نطاق أولي»)` | `caseStudies[i].sourcePage = 14` للنماذج 5–9؛ التاسع `status: "preliminary"`. |
| 15 | أمثلة مشاريع 10–13 | `lib/content.ts → caseStudies` | `app/case-studies/page.tsx → شبكة «دراسات الحالة»` | `caseStudies[i].sourcePage = 15` للنماذج 10–13. |
| 13 | أرقام قاعدة الإثبات | `lib/content.ts → site.specialists, site.projects`، `lib/content.ts → proofStats` | `app/page.tsx → شريط الإحصاءات (proofStats)` | بلا إجمالي للقطاعات، وبلا بطاقة «4 دول خليجية» في الواجهة. |
| 13–15 | محاور النموذج وقاعدة السرية | `lib/content.ts → caseStudyAxes, caseStudyDescriptions, confidentialityRule` | `app/industries/page.tsx → قسم «دراسات الحالة» (caseStudyAxes, caseStudyDescriptions)`، `app/case-studies/page.tsx → الغلاف ومحاور الحالة (caseStudyAxes)`، `app/page.tsx → قسم «لماذا تثق بنا» (caseStudyAxes)` | |
| 15 | القطاعات الأربعة عشر | `lib/content.ts → sectors` | `app/page.tsx → قسم «القطاعات» (sectors)`، `app/industries/page.tsx → قسم «القطاعات» (sectors)`، `lib/assistant/knowledge.ts → مدخل «industries»` | بلا رقم إجمالي في أي واجهة. |
| 16 | القيادات الخمس | `lib/content.ts → team` | `app/page.tsx → قسم «الفريق» (team)`، `app/about/page.tsx → قسم «القيادة» (team)` | الصور غير معرَّفة للقيادات فتُعرض الأحرف الأولى. |
| 16 | بيان «15 متخصصاً» | `lib/content.ts → teamScale` | `app/page.tsx → قسم «الفريق» (teamScale)`، `app/about/page.tsx → قسم «القيادة» (teamScale)` | `site.specialists` غير مستخدم مباشرة. |
| 16، 18 | البريد الرسمي والرقمان | `lib/content.ts → site.contactEmail, PHONE_NUMBERS, site.phones` | `app/contact/page.tsx → بيانات التواصل (البريد والهاتف)`، `components/Footer.tsx → قسم التواصل (البريد والهاتف)` | |
| 17 | الحضور الإقليمي (3 عقد) | `lib/content.ts → presence` | `app/page.tsx → قسم «الحضور الإقليمي» (presence)`، `app/about/page.tsx → قسم «الحضور» (presence)` | مطابق لبطاقات صفحة 17 الثلاث؛ `presence[1].status` يُعرض في قسم «الحضور» بصفحة «عن ISG». |
| 17 | فرع الرياض — حي النرجس وحالته | `lib/content.ts → presence[1]` (`presence[1].status`) | `app/page.tsx → قسم «الحضور الإقليمي» (presence)`، `app/about/page.tsx → قسم «الحضور» (presence)` | `lib/seo.ts → location (عنوان الرياض في organizationJsonLd)` يضيف العنوان إلى JSON-LD؛ حالة الافتتاح تحتاج تأكيداً (بند 1 في `CONTENT_CONFIRMATIONS.md`) وملاحظة التدقيق عند التعليق الخاص بـ`presence`. |
| 17 | الأسباب الأربعة لاختيار ISG | `lib/content.ts → reasons` | `app/about/page.tsx → قسم «لماذا ISG» (reasons)` | القسم «لماذا ISG»؛ غير مضمَّن في مساعد المحادثة (`lib/assistant/knowledge.ts → استيرادات knowledgeBase`). |
| 18 | الخطوة التالية (3 خطوات) | `lib/content.ts → nextSteps` | `app/page.tsx → قسم CTA (nextSteps)` | تُعرض كقائمة مرقّمة (01/02/03) داخل قسم CTA في الصفحة الرئيسية. |
| 18 | حساب LinkedIn | `lib/content.ts → site.linkedin` | `components/Footer.tsx → قسم التواصل (site.linkedin)`، `app/contact/page.tsx → بيانات التواصل (لينكدإن)`، `lib/seo.ts → sameAs` | غير مذكور في الملف (بند 5). |

## الطبقات المساندة

| الطبقة | المسار | الدور |
| --- | --- | --- |
| النطاق الأساسي (canonical / JSON-LD) | `lib/seo.ts → baseUrl()`، `.env.example → NEXT_PUBLIC_SITE_URL` | الافتراضي `https://isg-advisory.com` مع تجاوز عبر `NEXT_PUBLIC_SITE_URL` (بند 2). |
| البيانات المنظمة | `app/layout.tsx → بيانات منظمة (JSON-LD)`، `lib/seo.ts → organizationJsonLd(), financialServiceJsonLd(), serviceJsonLd()` | Organization وFinancialService وBreadcrumb وService؛ `areaServed` مشتق من `site.countryList` (`lib/seo.ts → areaServed (organization/financialService/service)`) ونطاق خط التواصل `["KW", "SA", "QA"]` في `lib/seo.ts → areaServed في contactPoint` (بند 7). |
| وصف الصفحة الرئيسية | `app/layout.tsx → metadata الأساسي`، `app/page.tsx → metadata الصفحة الرئيسية` | العنوان والوصف والـcanonical؛ وصف المشاركة نصّه في `app/layout.tsx → metadata (وصف المشاركة)`. |
| مساعد المحادثة | `lib/assistant/knowledge.ts → مداخل «عن ISG»، «service-internal-control»، «industries»، «deliverables»` | يعكس نفس المحتوى canonical بلا إجماليات مخترعة؛ لا يشمل `philosophy` ولا `reasons` ولا `challenges` ولا `stakeholders` ولا `nextSteps`. |
