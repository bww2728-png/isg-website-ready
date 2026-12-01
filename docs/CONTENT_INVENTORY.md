# جرد المحتوى مقابل الملف التعريفي — Content Inventory

الفرع: `fix/isg-profile-2026-content-fidelity`

المصدر: ISG Profile.pdf 2026 (18 صفحة)

تاريخ التدقيق: 2026-12-01

## مقدمة

- المصدر الرسمي الوحيد المُراجَع ضده: `ISG Profile.pdf` (18 صفحة).
- طريقة التحقق: قراءة صفحات الـPDF المُصيَّرة (`isg_assets/pdf_pages/p01.png` ... `p18.png`) + النص المستخرج (`isg_assets/profile_text.md`، ترتيبه مشوَّش بسبب RTL ولذلك لا يُقتبس حرفياً) + مطابقة كل عنصر بموضعه الفعلي في `lib/content.ts` وبالصفحة التي تعرضه تحت `app/`.
- لا يحتوي هذا الجرد أي رقم أو اسم أو نتيجة غير مُثبت في المصدر أو في الكود.
- الواجهة تُبنى من طبقة واحدة: `lib/content.ts` (المحتوى canonical)، ويقرأ منها أيضاً مساعد المحادثة `lib/assistant/knowledge.ts`.
- سياسة المراجع: مراجع `lib/**` رمزية بالمعرّف، ومراجع `app/**` رمزية بالقسم — لا أرقام أسطر، لأن أرقام الأسطر تنزاح مع التعديلات.
- حُدِّث الجرد بعد تثبيت الوسم الرسمي `site.tagline`، وإضافة `philosophy` و`reasons`، وربط `challenges` و`challengeRole` و`stakeholders` بالواجهة، وضبط عُقد الحضور على ثلاث، وتصحيح نص الواجهة إلى «العمل يجري من ثلاث نقاط» (`app/about/page.tsx → قسم «الحضور»`)، وتمثيل «الخطوة التالية» (`nextSteps`) في قسم CTA بالصفحة الرئيسية (`app/page.tsx → قسم CTA (nextSteps)`).

## مفتاح الحالات

| الحالة | المعنى |
| --- | --- |
| VERIFIED | العنصر مطابق للمصدر ومعرَّف في الكود ومعروض في واجهة. |
| PARTIAL | العنصر مطابق للمصدر ومعرَّف في الكود، لكنه غير معروض (أو معروض جزئياً) في أي واجهة. |
| MISSING | لا أثر للعنصر في الكود ولا في الواجهة. |
| INCORRECT | العنصر معروض بما يخالف المصدر. |
| REQUIRES COMPANY CONFIRMATION | العنصر نفسه غير قابل للتثبيت من الملف، ويحتاج تأكيد الشركة. |

## جدول الصفحات (18 صفحة)

| الصفحة | المحتوى | الحالة | الدليل | ملاحظة |
| --- | --- | --- | --- | --- |
| 1 | الغلاف: `ISG - Business and Financial Advisory` / `Company Profile 2026`، الخط الخدمي (هيكلة · استشارات إدارية · تطوير أعمال · استشارات مالية)، العنوان الرئيسي، الوسم «من التشخيص إلى التنفيذ»، السلم الرباعي (تشخيص، تأهيل، تدريب، تمكين) | VERIFIED | `lib/content.ts → site.tagline, site.heroTitle, site.activity, philosophy`؛ `app/page.tsx → قسم الوعد (hero)، قسم «فلسفتنا» (philosophy)`؛ `app/services/page.tsx → الغلاف (site.tagline)` | الوسم `site.tagline` مصدره صفحتان 1 و18، ولم يبقَ ضمن «نصوص واجهة لا أصل لها»؛ السلم الرباعي صار عنصراً مستقلاً (`philosophy`) يُعرض في قسم `id="philosophy"`. |
| 2 | التعريف الرسمي، 4 سنوات في السوق الكويتي، النطاق الجغرافي، المخرجات الثلاث (رؤية أدق للربحية / أدوات إدارة / حوكمة ومتابعة)، لافتة «لا تكتفي تقاريرنا...»، الشرائح الأربع | VERIFIED | `lib/content.ts → site.descriptor, site.yearsInKuwait, site.countryList, proofStats, deliverables, audienceStages`؛ `app/page.tsx → قسم الوعد (hero)، شريط الإحصاءات (proofStats)، قسم «الجمهور» (audiences)، قسم «القيمة» (deliverables)`؛ `lib/form.ts → validateLead (audienceStages)` | المخرجات الثلاث (`deliverables`) مصدرها صفحة 2 وليست صفحة 10؛ `site.yearsInKuwait = 4` مؤكد حرفياً من نص الصفحة ويُعرض عبر `proofStats` («4 سنوات في السوق الكويتي»)؛ `site.countryList` ثلاث دول. |
| 3 | الرؤية، الرسالة، القيم الأربع، خبرة الفريق «أكثر من 25 عاماً» | VERIFIED | `lib/content.ts → vision, mission, values, site.teamExperience`؛ `app/about/page.tsx → قسم «الرؤية والرسالة»، قسم «القيم» (values)`؛ `app/page.tsx → قسم «لماذا تثق بنا» (values)` | `site.teamExperience` غير مستخدم مباشرة؛ الرقم يظهر داخل نص القيمة الثالثة (`values[2].text`). |
| 4 | أصحاب المصلحة (3)، الشرائح الأربع (قائمة / نمو / متعثرة / تبحث عن استثمار) | VERIFIED | `lib/content.ts → stakeholders, audienceStages, audiences`؛ `app/about/page.tsx → قسم «لمن نعمل» (stakeholders)`؛ `app/page.tsx → قسم «الجمهور» (audiences)`؛ `lib/form.ts → validateLead (audienceStages)` | `stakeholders` يُعرض في قسم «لمن نعمل» بصفحة «عن ISG»؛ `audienceStages` تُستخدم في تحقق نموذج التواصل. |
| 5 | التحديات الأربع، دور ISG في العملية | VERIFIED | `lib/content.ts → challenges, challengeRole`؛ `app/page.tsx → قسم «التحديات» (challenges، challengeRole)` | القسمان معروضان في الصفحة الرئيسية: بطاقات التحديات ثم نص دور ISG أسفلها. |
| 6 | نماذج التعامل مع فرق العمل (3)، مبدأ الانسحاب | VERIFIED | `lib/content.ts → teamModels, withdrawPrinciple`؛ `app/about/page.tsx → قسم «نماذج العمل مع الفريق» (teamModels، withdrawPrinciple)` | |
| 7 | الخدمات الست الرسمية بنطاق كل خدمة ورقم الوحدة | VERIFIED | `lib/content.ts → services` (`services[i].scope`، و`services[i].sourcePage = 7`)؛ `app/services/page.tsx → قسم «الخدمات» (services)`؛ `app/services/[slug]/page.tsx → الغلاف وقسم «النطاق الرسمي للخدمة» (services[i].scope)` | `sourcePage: 7` مضبوط لكل خدمة من الست. |
| 8 | المراجعة الداخلية: 6 مكوّنات، واعتماد السعودية «قيد الإجراء» | VERIFIED | `lib/content.ts → internalAudit` (`internalAudit.accreditation`، `internalAudit.components`)؛ `app/services/[slug]/page.tsx → قسم «المراجعة الداخلية» (#internal-audit)`؛ `lib/assistant/knowledge.ts → مدخل «service-internal-control»` | «قيد الإجراء» هو نص الملف وقت إعداده؛ تحديثه يحتاج تأكيداً (بند 4 في `CONTENT_CONFIRMATIONS.md`). |
| 9 | الجاهزية الاستثمارية: 6 أبعاد، 5 مراحل، 6 مخرجات للعميل، حدود النطاق | VERIFIED | `lib/content.ts → investmentReadiness.dimensions, investmentReadiness.phases, investmentReadiness.clientOutputs, investmentReadiness.boundaries`؛ `app/services/[slug]/page.tsx → أقسام «أبعاد الجاهزية» (dimensions)، «مراحل العمل» (phases)، «التسليم» (clientOutputs، boundaries)` | `professionalLimits` يجمع حدود صفحتي 9 و10 في نص واحد. |
| 10 | المخرجات: 9 فئات بعناصرها، وملاحظة الإصدار بالعربية/الإنجليزية | VERIFIED | `lib/content.ts → deliverableCategories, deliverablesNote`؛ `app/services/page.tsx → قسم «المخرجات» (#deliverables)` | |
| 11 | منهجية العمل الست، مبادئ العمل الأربعة، أطر ISO 9001 / COSO 2013 / IFRS | VERIFIED | `lib/content.ts → journey, pillars, statements, standards`؛ `app/page.tsx → قسم «المنهج» (pillars، standards، professionalLimits)، قسم «الرحلة» (journey)`؛ `app/about/page.tsx → قسم «المنهج» (pillars، journey)، قسم «المعايير والحدود» (standards، professionalLimits)` | الأطر تُعرض كإطار مرجعي لا كشهادات (تعليق `standards` في `lib/content.ts`). |
| 12 | الموارد البشرية: 5 مكوّنات | VERIFIED | `lib/content.ts → hrRestructuring` (`hrRestructuring.components`)؛ `app/services/[slug]/page.tsx → قسم «تأسيس الموارد البشرية» (hrRestructuring.components)` | |
| 13 | أمثلة مشاريع 1–4، «أكثر من 25 مشروعاً»، وبطاقات (4 سنوات / +25 مشروعاً / 13 قطاعاً في النماذج / 4 دول خليجية) | VERIFIED | `lib/content.ts → caseStudies` (`caseStudies[i].sourcePage = 13`)؛ `lib/content.ts → site.specialists, site.projects, proofStats`؛ `app/case-studies/page.tsx → شبكة «دراسات الحالة» والأقسام التفصيلية` | بطاقة «13 قطاعاً في النماذج المعروضة» لا تُنشر كإجمالي في الواجهة (انظر «تضاربات في المصدر»)، وبطاقة «4 دول خليجية» لا تُنشر كعقود حضور (بند 7). |
| 14 | أمثلة مشاريع 5–9؛ التاسع «مشروع جديد — تدخل أولي» | VERIFIED | `lib/content.ts → caseStudies` (`caseStudies[i].sourcePage = 14`؛ التاسع `status: "preliminary"`)؛ `app/case-studies/page.tsx → شبكة «دراسات الحالة» (شارة «مشروع جديد — نطاق أولي»)` | |
| 15 | أمثلة مشاريع 10–13، قائمة القطاعات (14 تصنيفاً)، قاعدة السرية | VERIFIED | `lib/content.ts → caseStudies` (`caseStudies[i].sourcePage = 15`)؛ `lib/content.ts → sectors, confidentialityRule`؛ `app/industries/page.tsx → الغلاف (confidentialityRule)، قسم «القطاعات» (sectors)`؛ `app/page.tsx → قسم «القطاعات» (sectors)` | القائمة على الصفحة 14 تصنيفاً مقابل «13 قطاعاً في النماذج» على صفحة 13. |
| 16 | القيادات الخمس، بيان «15 متخصصاً»، البريد الرسمي، رقما الهاتف | VERIFIED | `lib/content.ts → team, teamScale, site.contactEmail, PHONE_NUMBERS`؛ `app/page.tsx → قسم «الفريق» (team، teamScale)`؛ `app/about/page.tsx → قسم «القيادة» (team، teamScale)` | `site.specialists` و`site.projects` غير مستخدمين مباشرة؛ يُعرض الرقمان عبر `proofStats` و`teamScale`. |
| 17 | فرع الرياض — حي النرجس، «يُستكمل افتتاحه قبل نهاية عام 2026»، «بدأت الشركة أعمال التأسيس»، والأسباب الأربعة | VERIFIED | `lib/content.ts → presence` (`presence[1].status`)، `lib/content.ts → reasons`، `lib/content.ts → site.branchCity`؛ `app/page.tsx → قسم «الحضور الإقليمي» (presence)`؛ `app/about/page.tsx → قسم «الحضور» (presence)`؛ `lib/seo.ts → location (عنوان الرياض في organizationJsonLd)` | الأسباب الأربعة معروضة في قسم «لماذا ISG»؛ `site.branchCity` غير مستخدم؛ حالة الفرع تحتاج تأكيداً (بند 1). |
| 18 | الغلاف الخلفي: البريد `isgkw.com` ورقما الهاتف، «الخطوة التالية» (3 خطوات) | VERIFIED | `lib/content.ts → site.contactEmail, PHONE_NUMBERS, nextSteps`؛ `components/Footer.tsx → قسم التواصل (البريد والهاتف)`؛ `app/contact/page.tsx → بيانات التواصل (البريد والهاتف)`؛ `app/page.tsx → قسم CTA (nextSteps)`؛ `lib/seo.ts → sameAs` | خطوات «الخطوة التالية» الثلاث تُعرض كقائمة مرقّمة داخل قسم CTA في الصفحة الرئيسية؛ `site.linkedin` غير موجود في الملف (بند 5). |

## تفصيل البنود غير VERIFIED

| الصفحة | البند | الحالة | السبب |
| --- | --- | --- | --- |
| 17 | حالة فرع الرياض الحالية | REQUIRES COMPANY CONFIRMATION | انظر `CONTENT_CONFIRMATIONS.md` بند 1. |
| 18 | حساب LinkedIn | REQUIRES COMPANY CONFIRMATION | انظر `CONTENT_CONFIRMATIONS.md` بند 5. |

## تضاربات في المصدر

### 1) «13 قطاعاً» مقابل 14 تصنيفاً

- صفحة 13 (بطاقة إحصائية): «13 قطاعاً في النماذج المعروضة» — الدليل: `isg_assets/pdf_pages/p13.png`.
- صفحة 15 (قائمة «القطاعات التي عملنا فيها»): 14 تصنيفاً، آخرها «الإعلام والإنتاج الفني» — الدليل: `isg_assets/pdf_pages/p15.png`.
- الكود يعرّف 14 قطاعاً في `lib/content.ts → sectors`، وتعليق رأس الملف يذكر «14 قطاعاً، 13 دراسة أعمال» (`lib/content.ts → تعليق رأس الملف`)، أي أن الملف نفسه يحمل الرقمين بأثرين مختلفين: عدد تصنيفات القطاعات (14) وعدد نماذج المشاريع المعروضة (13).
- القرار المعتمد: لا يُنشر إجمالي للقطاعات في الواجهة، وتُعرض القائمة كما هي:
  - `proofStats` لا يحتوي على بند للقطاعات (`lib/content.ts → proofStats`).
  - صفحة `/` تعرض شبكة القطاعات بلا رقم (`app/page.tsx → قسم «القطاعات» (sectors)`).
  - صفحة `/industries` تعرض القائمة بلا رقم (`app/industries/page.tsx → قسم «القطاعات» (sectors)`).
  - مساعد المحادثة يسرد القطاعات بلا إجمالي (`lib/assistant/knowledge.ts → مدخل «industries»`).

### 2) عُقد الحضور: مطابقة صفحة 17 (لا تضارب متبقٍ)

- صفحة 17 تعرض ثلاث بطاقات: الكويت (المقر الرئيسي)، الرياض — حي النرجس (قريباً)، قطر (مشروعات بدأ تنفيذها) — الدليل: `isg_assets/pdf_pages/p17.png`.
- الكود يطابقها: `presence` و`site.countryList` يضمّان ثلاث نقاط، و`proofStats` يعرض «3 دول حضور».
- الأثر الوحيد الباقي للدولة الخليجية الرابعة لا يمثّل حضوراً: بطاقة صفحة 13 («4 دول خليجية»، `lib/content.ts → caseStudies`)، ومشروع مجموعة تجزئة تعمل في ثلاث دول بينها الإمارات (`lib/content.ts → caseStudies → specialty-retail-gcc.country`)، ونطاق تغطية خط التواصل في `lib/seo.ts → areaServed في contactPoint`. مُدرَج في بند 7 أدناه.
- ملاحظة: صفحة 2 تذكر التوسع إلى السعودية فقط.

### 3) ازدواج داخلي في الكود (ليس تضارب مصدر)

- `industries` و`industryDescriptions` (`lib/content.ts → industries, industryDescriptions`) بقيتا للتوافق الخلفي وقد دُوِّنت في التعليق `lib/content.ts → تعليق industries`، ولم تُستوردا في أي واجهة بعد الانتقال إلى `sectors` (`lib/content.ts → sectors`).

## عناصر تتطلب تأكيد الشركة

القائمة التفصيلية (بصيغة سؤال/مُثبت/ناقص/أثر) في `docs/CONTENT_CONFIRMATIONS.md`. ملخصها:

1. حالة افتتاح فرع الرياض (حي النرجس) اليوم.
2. النطاق الرسمي للموقع (canonical وJSON-LD).
3. هل الإجمالي النهائي للقطاعات 13 أم 14.
4. حالة اعتماد المراجعة الداخلية في السعودية وتاريخ آخر تحديث.
5. حساب LinkedIn الرسمي.
6. صلاحية البريد `mina.samuel@isgkw.com` والرقمين كقنوات عامة رسمية.
7. فصل «الحضور» عن «نطاق التغطية»: حضور ISG ثلاث عُقد (`presence`)، وبطاقة صفحة 13 «4 دول خليجية» ومشروع مجموعة تجزئة قدّمته ISG (`caseStudies → specialty-retail-gcc.country` = الكويت · السعودية · الإمارات) ونطاق `areaServed` (`lib/seo.ts → areaServed في contactPoint`) أمور تغطية وعملاء لا حضور، ويحتاج الأمر قراراً: الإبقاء على الإمارات كنطاق تغطية أو حذفها.
8. حجم الفريق «15 متخصصاً» ومدى خبرة «أكثر من 25 عاماً».

## نصوص واجهة لا أصل لها في الملف

عناصر معروضة في الواجهة ومعرَّفة في `lib/content.ts` لكنها ليست منقولة من الملف التعريفي 2026 (لا تظهر في أي من الصفحات 18). تُبقى كما هي، وتُدرج هنا للنزاهة فقط:

| العنصر | الدليل | الموضع في الواجهة |
| --- | --- | --- |
| `site.positioning` | `lib/content.ts → site.positioning` | `components/Footer.tsx → قسم العلامة (site.positioning)`، `app/about/page.tsx → الغلاف (site.positioning)` |
| `site.impression` | `lib/content.ts → site.impression` | `app/about/page.tsx → قسم «شريك تنفيذي» (site.impression)`، `lib/assistant/knowledge.ts → مدخل «عن ISG»` |
| `site.tone` | `lib/content.ts → site.tone` | `app/about/page.tsx → قسم «شريك تنفيذي» (site.tone)` |
| `site.coreMessage` | `lib/content.ts → site.coreMessage` | `app/page.tsx → قسم «المنهج» (site.coreMessage)`، `app/about/page.tsx → قسم «المنهج» (site.coreMessage)` |
| `site.finalPromise` | `lib/content.ts → site.finalPromise` | غير مستورد في أي واجهة؛ نصه مكتوب حرفياً في `app/layout.tsx → metadata (وصف المشاركة)` |
| `supportElements` | `lib/content.ts → supportElements` | `app/page.tsx → قسم الوعد (hero) — بطاقة «من التشخيص إلى التنفيذ»` |
| `ctas`، `insightsPlan`، `insightsArticles`، `caseStudyAxes`، `caseStudyDescriptions`، `deliverablesNote` | `lib/content.ts → ctas, insightsPlan, insightsArticles, caseStudyAxes, caseStudyDescriptions, deliverablesNote` | صفحات `/`، `/insights`، `/case-studies`، `/services` |
