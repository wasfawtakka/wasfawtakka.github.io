# تدقيق أولي لبيانات الفيديو المنظمة في صفحات الوصفات

**التاريخ:** 22 ديسمبر 2026  
**النطاق:** مراجعة نصوص صفحات مختارة على فرع التطوير فقط.  
**الحدود:** هذا تدقيق للبيانات الموجودة في HTML، وليس تحققًا من أن الفيديوهات تعمل أو أن محتواها يطابق الوصفة.

## النتائج

| الصفحة | VideoObject | عنوان الفيديو في البيانات | رابط الفيديو المسجل | الملاحظة |
|---|---:|---|---|---|
| الجريش النجدي | 1 | الجريش النجدي الأصلي بالدجاج والمسمنة | YouTube: `oGeLoKlMS9w` | يبدو مخصصًا للطبق بحسب الاسم؛ لم يتم تشغيله للتحقق. |
| السليق الطائفي | 1 | السليق الطائفي الأصلي بالدجاج المحمر | YouTube: `DkinmAYnUJg` | يبدو مخصصًا للطبق بحسب الاسم؛ لم يتم تشغيله للتحقق. |
| الكبة باللبن | 1 | الكبة باللبن الشامية الأصلية بالصنوبر والنعناع | YouTube: `w2XEgyMsX5c` | يحتاج تحققًا؛ نفس المعرّف يظهر في روابط اشتراك/قناة على صفحات أخرى، وقد لا يكون فيديو الكبة. |
| برياني الدجاج | 1 | برياني الدجاج | رابط Instagram Reel | يحتاج مراجعة توافقه مع متطلبات Google VideoObject وإمكانية الوصول للفيديو. |
| القرصان | 0 | — | لا يوجد VideoObject ظاهر في الصفحة | لا تضف VideoObject قبل وجود فيديو حقيقي مطابق. |
| المطازيز | 0 | — | لا يوجد VideoObject ظاهر في الصفحة | لا تضف VideoObject قبل وجود فيديو حقيقي مطابق. |
| الحنيذ | 0 | — | لا يوجد VideoObject ظاهر في الصفحة | لا تضف VideoObject قبل وجود فيديو حقيقي مطابق. |
| بطاطس النجرسكو | 0 | — | لا يوجد VideoObject ظاهر في الصفحة | لا تضف VideoObject قبل وجود فيديو حقيقي مطابق. |
| الدجاج الشواية | 0 | رابط قناة/اشتراك فقط | لا يوجد فيديو وصفة محدد في البيانات المفحوصة | لا تعتبر رابط الاشتراك فيديو وصفة. |
| الدجاج التندوري | 0 | رابط قناة/اشتراك فقط | لا يوجد فيديو وصفة محدد في البيانات المفحوصة | لا تعتبر رابط الاشتراك فيديو وصفة. |
| الشيش كباب والشيش طاووق وصوص الثوم | 0 | رابط قناة/اشتراك فقط | لا يوجد فيديو وصفة محدد في البيانات المفحوصة | لا تعتبر رابط الاشتراك فيديو وصفة. |

## التوصيات

1. مراجعة فيديو الكبة والتأكد من أن المعرّف `w2XEgyMsX5c` هو فعلًا فيديو الكبة؛ إن لم يكن كذلك، لا ينبغي إبقاء بيانات VideoObject الحالية.
2. التحقق من رابط Instagram Reel للبرياني وإمكانية استخدامه بصورة صحيحة في VideoObject وفق إرشادات Google الحالية.
3. الإبقاء على VideoObject للجريش والسليق فقط بعد التأكد من أن الفيديوهات تعرض الوصفات المذكورة وأن الروابط متاحة.
4. لا تنشئ VideoObject للصفحات التي لا تحتوي على فيديو وصفة حقيقي.
5. بعد التصوير، أضف بيانات الفيديو لكل صفحة على حدة: الاسم والوصف والصورة المصغرة وتاريخ الرفع الحقيقي وروابط الفيديو/التضمين الصحيحة. لا تخترع uploadDate أو مدة الفيديو.
6. اختبر البيانات المنظمة بعد كل تعديل، ثم راجع تقرير تحسينات الفيديو في Search Console عند توفر البيانات.

## الحالة

لم تُعدّل أي صفحة وصفة في هذه الجولة بناءً على هذا التدقيق؛ لأن مطابقة الفيديو الفعلية تحتاج مشاهدة/تأكيد المحتوى. هذا يمنع إضافة أو إبقاء بيانات منظمة قد تصف فيديو غير متعلق بالوصفة.


## Follow-up correction — 22 December 2026

- **Chicken biryani:** removed the page's `VideoObject` node because both `contentUrl` and `embedUrl` pointed to the Instagram Reel page itself. Google's current guidance defines `contentUrl` as the actual video file bytes and `embedUrl` as the specific video player URL, not the page where the video lives. The visible Instagram link remains on the recipe page; only the unsupported video structured-data node was removed. The `Recipe` node and other page content remain.
- **Kibbeh:** repository schedule data explicitly maps `w2XEgyMsX5c` to the kibbeh recipe (17 December 2026), so its repeated appearance in the site's mobile “latest recipe” links is intentional. This internal mapping supports the association but does not independently verify the video's actual visual content; retain the note to verify playback/content before treating it as externally confirmed.
- **Maqluba:** `datePublished` and the visible scheduled date both remain 23 December 2026. The date is consistent with the site's declared schedule; no change was needed.


## Follow-up structured-data cleanup — 22 December 2026

- **Chicken biryani:** the Instagram Reel page URL had been used as both `contentUrl` and `embedUrl`. This does not match Google's definitions: `contentUrl` is the actual video-file URL, while `embedUrl` is the specific player URL. Removed only the `VideoObject` node; the visible Instagram link and the page's `Recipe` node remain.
- **Jareesh and saleeg:** both YouTube video links and player IDs match their visible “watch video” links, but their `VideoObject` nodes had no `uploadDate`. Google currently lists `uploadDate` as required for Video structured data. Since the actual first-publication dates were not verified, removed those two incomplete `VideoObject` nodes rather than invent dates. The visible YouTube links and Recipe structured data remain.
- **Kibbeh:** the site's schedule data explicitly assigns YouTube ID `w2XEgyMsX5c` to the kibbeh recipe (17 December 2026). Its reuse as the mobile “latest recipe” link across pages is intentional. The internal mapping supports the association but does not independently verify the video's visual content.
- **Maqluba and buffalo wings:** the VideoObject `uploadDate` values match their respective scheduled page dates (23 December and 21 December 2026). Maqluba's future date also matches its homepage card and page badge.
- No visible video links were removed. Only structured-data nodes that could not be supported by the required/accurate metadata were removed.
