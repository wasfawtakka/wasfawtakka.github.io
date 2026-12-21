# خطة قياس حملة الوصفات السعودية — GA4 وUTM

**الحالة:** مواصفة قياس داخلية، غير مفعّلة تلقائيًا ولا تغيّر إعدادات GA4.  
**الهدف:** التمييز بين الزيارات القادمة من كل منصة ومنشور، ثم معرفة الوصفات التي يتابع الزائر قراءتها.

## 1) قواعد تسمية UTM

استخدم أحرفًا إنجليزية صغيرة، وشرطة سفلية بدل المسافات:

- `utm_source`: المنصة، مثل `instagram`, `facebook`, `pinterest`, `youtube`.
- `utm_medium`: نوع الزيارة، مثل `social` أو `video`.
- `utm_campaign`: اسم الحملة، مثل `saudi_dishes_2026_12`.
- `utm_content`: اسم الطبق وصيغة المحتوى، مثل `jareesh_static_01`.

لا تضع أسماء أشخاص أو بيانات شخصية في معاملات UTM.

## 2) أمثلة روابط تتبع

**Instagram — منشور الجريش**

`https://wasfawtakka.github.io/recipes/jareesh-najdi.html?utm_source=instagram&utm_medium=social&utm_campaign=saudi_dishes_2026_12&utm_content=jareesh_static_01`

**Pinterest — القرصان**

`https://wasfawtakka.github.io/recipes/qursan-najdi.html?utm_source=pinterest&utm_medium=social&utm_campaign=saudi_dishes_2026_12&utm_content=qursan_pin_01`

**YouTube — المطازيز**

`https://wasfawtakka.github.io/recipes/matazeez-najdi.html?utm_source=youtube&utm_medium=video&utm_campaign=saudi_dishes_2026_12&utm_content=matazeez_short_01`

هذه أمثلة للتسمية فقط؛ لا تعني أن المنشورات نُشرت أو أن الروابط استقبلت زيارات.

## 3) مؤشرات الأداء

| المؤشر | ماذا يخبرنا؟ | مصدر القياس |
|---|---|---|
| Sessions by source/medium | الزيارات من كل منصة | GA4 |
| Landing page | صفحة الوصفة التي استقبلت الزائر | GA4 |
| Engaged sessions | الزيارات التي تفاعلت فعليًا | GA4 |
| Views per session | هل انتقل الزائر لصفحات أخرى؟ | GA4 |
| Engagement rate | نسبة الجلسات المتفاعلة | GA4 |
| Organic clicks / impressions | الظهور والنقر من Google | Search Console |
| CTR | نسبة النقر إلى الظهور | Search Console |

## 4) قراءة النتائج دون تضليل

- لا تقارن المشاهدات على المنصة بجلسات GA4؛ فهما مقياسان مختلفان.
- قارن المنشورات على أساس المنصة والفترة والهدف نفسه.
- راقب النقرات والجلسات، لا عدد الإعجابات وحده.
- امنح كل منشور قيمة `utm_content` مستقلة حتى يمكن تمييزه.
- لا تعتبر ارتفاع الزيارات دليلًا على تحسن ترتيب Google؛ راجع Search Console منفصلًا.
- لا تسجل أي أرقام في تقرير الحملة إلا بعد قراءتها من الحساب الفعلي.

## 5) تقرير أسبوعي مختصر

| الأسبوع | المنصة | المنشور | جلسات GA4 | جلسات متفاعلة | صفحة الهبوط | ملاحظات |
|---|---|---|---:|---:|---|---|
| — | — | — | — | — | — | املأ من البيانات الفعلية |

## 6) ما يلزم قبل أول تقرير

1. التأكد من أن GA4 يستقبل الزيارات على الموقع الحي.
2. التأكد من ظهور معاملات UTM في تقارير اكتساب الزيارات.
3. ربط Search Console عند توفر صلاحية قراءة البيانات.
4. تسجيل تاريخ بداية ونهاية كل فترة مقارنة.
5. عدم نشر أي ادعاء عن نتائج الحملة قبل توفر بيانات فعلية.
