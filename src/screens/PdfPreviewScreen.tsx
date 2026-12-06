import React, { useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/initialData';

export const PdfPreviewScreen: React.FC = () => {
  const { goBack, members, vaccinations, labRecords, doctorQuestions, showToast } = useApp();
  const [selectedChild, setSelectedChild] = useState<'آدم' | 'ليلى'>('آدم');

  const childMember = members.find((m) => m.shortName === selectedChild);
  const childVaccinations = vaccinations.filter((v) => v.child === selectedChild);
  const childLabs = labRecords.filter((l) => l.beneficiary === selectedChild);

  const weight = childMember?.weightKg ?? (selectedChild === 'آدم' ? 8.6 : 7.9);
  const height = childMember?.heightCm ?? (selectedChild === 'آدم' ? 71.2 : 69.5);
  const head = childMember?.headCm ?? (selectedChild === 'آدم' ? 44.5 : 43.8);

  const handleExportPDF = () => {
    showToast('تم تجهيز نسخة PDF للطباعة والحفظ', 'tertiary');
    window.setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleShareWhatsApp = async () => {
    const summary = [
      `التقرير الطبي الشامل - ${selectedChild} (${childMember?.ageText ?? '8 أشهر'})`,
      `الوزن: ${weight} كجم | الطول: ${height} سم | محيط الرأس: ${head} سم`,
      `فصيلة الدم: ${childMember?.bloodType ?? 'O+'} | الحساسية: ${childMember?.allergies ?? 'لا يوجد'}`,
      `أسئلة للطبيب: ${doctorQuestions.join(' / ')}`,
    ].join('\n');

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
      }
      showToast(`تم نسخ ملخص تقرير ${selectedChild} للمشاركة عبر واتساب`, 'tertiary');
    } catch {
      showToast(`تقرير ${selectedChild} جاهز للمشاركة عبر واتساب`, 'primary');
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface pb-28">
      {/* Focused Sub-Page Top Bar */}
      <header className="no-print sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-md px-5 py-3 flex items-center justify-between border-b border-outline-variant/20">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="رجوع"
            onClick={goBack}
            className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high active:scale-95 transition-all duration-200 border border-outline-variant/30 cursor-pointer"
          >
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
          <div>
            <h1 className="font-headline-sm text-on-surface">معاينة تقرير الطبيب</h1>
            <p className="font-label-sm text-on-surface-variant">
              نسخة PDF جاهزة للطباعة والمشاركة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(['آدم', 'ليلى'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedChild(c)}
              className={`h-8 px-3 rounded-lg font-label-sm cursor-pointer ${
                selectedChild === c
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content: PDF Preview Sheet */}
      <main className="px-5 pt-4 max-w-3xl mx-auto">
        <article className="print-sheet bg-surface-container-low rounded-2xl border border-outline-variant/40 shadow-2xl overflow-hidden">
          {/* Document Header Banner */}
          <div className="bg-surface-container p-5 border-b border-outline-variant/30">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <SmartImage
                  src={childMember?.avatarUrl ?? STITCH_IMAGES.adamPortrait}
                  alt={`صورة ${selectedChild}`}
                  fallbackIcon="child_care"
                  className="w-14 h-14 rounded-2xl object-cover border border-primary-container/40 bg-surface-container-high shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline-md text-primary">{selectedChild}</h2>
                    <span className="font-label-sm text-secondary">
                      · {childMember?.ageText ?? '8 أشهر'}
                    </span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant mt-0.5">
                    التقرير الطبي الشامل • زيارة طبيب الأطفال
                  </p>
                </div>
              </div>

              <div className="text-left shrink-0">
                <span className="block font-label-sm text-on-surface-variant">تاريخ التقرير</span>
                <span className="font-label-lg text-on-surface">14 مايو 2025</span>
              </div>
            </div>

            {/* Quick Vitals Strip */}
            <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-outline-variant/20 tabular-nums">
              <div className="bg-surface-container-low/80 rounded-xl p-2.5 border border-outline-variant/20 text-center">
                <span className="block font-label-sm text-on-surface-variant">فصيلة الدم</span>
                <span className="font-title-md text-on-surface mt-0.5 block" dir="ltr">
                  {childMember?.bloodType ?? 'O+'}
                </span>
              </div>
              <div className="bg-surface-container-low/80 rounded-xl p-2.5 border border-outline-variant/20 text-center">
                <span className="block font-label-sm text-on-surface-variant">الحساسية</span>
                <span className="font-label-lg text-tertiary mt-0.5 block">
                  {childMember?.allergies ?? 'لا يوجد'}
                </span>
              </div>
              <div className="bg-surface-container-low/80 rounded-xl p-2.5 border border-outline-variant/20 text-center">
                <span className="block font-label-sm text-on-surface-variant">رقم الملف</span>
                <span className="font-label-lg text-on-surface mt-0.5 block" dir="ltr">
                  {childMember?.fileNumber ?? '#AD-0825'}
                </span>
              </div>
            </div>
          </div>

          {/* Document Body Sections */}
          <div className="p-5 space-y-5">
            {/* 1. WHO Growth Summary */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    monitoring
                  </span>
                  <h3 className="font-headline-sm text-on-surface">ملخص النمو (WHO)</h3>
                </div>
                <span className="font-label-sm text-tertiary">نمو طبيعي</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 tabular-nums">
                <div className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/25">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-on-surface-variant">الوزن</span>
                    <span className="font-label-sm text-tertiary">المئيني 55%</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="font-headline-md text-on-surface">{weight}</span>
                    <span className="font-body-sm text-on-surface-variant">كجم</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-2.5 overflow-hidden">
                    <div className="h-full bg-tertiary rounded-full" style={{ width: '55%' }} />
                  </div>
                </div>

                <div className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/25">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-on-surface-variant">الطول</span>
                    <span className="font-label-sm text-secondary">المئيني 68%</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="font-headline-md text-on-surface">{height}</span>
                    <span className="font-body-sm text-on-surface-variant">سم</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-2.5 overflow-hidden">
                    <div className="h-full bg-secondary rounded-full" style={{ width: '68%' }} />
                  </div>
                </div>

                <div className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/25">
                  <div className="flex items-center justify-between">
                    <span className="font-label-md text-on-surface-variant">محيط الرأس</span>
                    <span className="font-label-sm text-primary">المئيني 50%</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <span className="font-headline-md text-on-surface">{head}</span>
                    <span className="font-body-sm text-on-surface-variant">سم</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-2.5 overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full"
                      style={{ width: '50%' }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Vaccinations & Medications Bento */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="bg-surface-container rounded-xl p-4 border border-outline-variant/25">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-tertiary text-[20px]">
                    vaccines
                  </span>
                  <h3 className="font-title-md text-on-surface">سجل التطعيمات</h3>
                </div>
                <div className="space-y-2.5">
                  {childVaccinations.map((vac) => (
                    <div
                      key={vac.id}
                      className="flex items-center justify-between py-1.5 border-b border-outline-variant/20 last:border-b-0"
                    >
                      <div>
                        <p className="font-label-lg text-on-surface">{vac.title}</p>
                        <p className="font-body-sm text-on-surface-variant">{vac.details}</p>
                      </div>
                      <span
                        className={`font-label-sm shrink-0 ${
                          vac.status === 'مكتمل' ? 'text-tertiary' : 'text-primary'
                        }`}
                      >
                        {vac.dueText}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-surface-container rounded-xl p-4 border border-outline-variant/25">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    thermostat
                  </span>
                  <h3 className="font-title-md text-on-surface">الأدوية والحرارة</h3>
                </div>
                <div className="space-y-2.5 tabular-nums">
                  <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/20">
                    <div>
                      <p className="font-label-lg text-on-surface">متوسط الحرارة (7 أيام)</p>
                      <p className="font-body-sm text-on-surface-variant">
                        آخر قياس: اليوم 08:30 ص
                      </p>
                    </div>
                    <span className="font-title-md text-tertiary" dir="ltr">
                      37.1 °C
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <div>
                      <p className="font-label-lg text-on-surface">فيتامين د3 (نقط)</p>
                      <p className="font-body-sm text-on-surface-variant">400 وحدة دولية يومياً</p>
                    </div>
                    <span className="font-label-sm text-secondary shrink-0">منتظم</span>
                  </div>
                </div>
              </section>
            </div>

            {/* 3. Lab Results */}
            <section className="bg-surface-container rounded-xl p-4 border border-outline-variant/25">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    biotech
                  </span>
                  <h3 className="font-title-md text-on-surface">التحاليل المخبرية</h3>
                </div>
                <span className="font-label-sm text-on-surface-variant">آخر تحديث: 2 مايو 2025</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                {(childLabs.length > 0 ? childLabs : labRecords.slice(0, 2)).map((lab) => (
                  <div
                    key={lab.id}
                    className="flex items-center justify-between bg-surface-container-low rounded-lg p-3 border border-outline-variant/20"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">{lab.title}</p>
                      <p className="font-body-sm text-on-surface-variant">
                        {lab.normalRange ? `المعدل الطبيعي: ${lab.normalRange}` : lab.date}
                      </p>
                    </div>
                    <span className="font-title-md text-tertiary shrink-0" dir="ltr">
                      {lab.valueDisplay ?? 'طبيعي'}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Doctor Questions */}
            <section className="bg-surface-container rounded-xl p-4 border border-outline-variant/25">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  help_outline
                </span>
                <h3 className="font-title-md text-on-surface">أسئلة للطبيب</h3>
              </div>
              <ul className="space-y-2 font-body-md text-on-surface">
                {doctorQuestions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container mt-2.5 shrink-0" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Document Footer */}
          <footer className="bg-surface-container/60 px-5 py-3 border-t border-outline-variant/20 flex items-center justify-between">
            <span className="font-label-sm text-on-surface-variant">
              تم إنشاء التقرير بواسطة تطبيق رفيق الطفل
            </span>
            <span className="font-label-sm text-primary">نسخة موثقة للمراجعة الطبية</span>
          </footer>
        </article>
      </main>

      {/* Prominent Bottom Action Bar */}
      <div className="no-print fixed bottom-0 left-0 right-0 z-50 bg-surface-container-low/95 backdrop-blur-md border-t border-outline-variant/30 px-5 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={handleExportPDF}
            className="flex-1 min-h-[48px] rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all duration-200 shadow-lg cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
            <span>تصدير PDF</span>
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="flex-1 min-h-[48px] rounded-xl bg-tertiary-container/15 text-tertiary border border-tertiary/30 font-label-lg flex items-center justify-center gap-2 hover:bg-tertiary-container/25 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">share</span>
            <span>مشاركة عبر واتساب</span>
          </button>
        </div>
      </div>
    </div>
  );
};
