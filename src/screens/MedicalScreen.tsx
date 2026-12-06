import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const MedicalScreen: React.FC = () => {
  const {
    appointments,
    labRecords,
    vaccinations,
    toggleVaccination,
    doctorQuestions,
    addDoctorQuestion,
    removeDoctorQuestion,
    navigate,
  } = useApp();

  const [newQuestion, setNewQuestion] = useState('');
  const [filterMember, setFilterMember] = useState<string>('الكل');

  const filteredAppointments = appointments.filter((a) =>
    filterMember === 'الكل' ? true : a.beneficiary === filterMember
  );

  const filteredLabs = labRecords.filter((l) =>
    filterMember === 'الكل' ? true : l.beneficiary === filterMember
  );

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    addDoctorQuestion(newQuestion);
    setNewQuestion('');
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 pt-5 pb-28 md:pb-12 space-y-6">
      {/* Page Header & Primary Medical Actions */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline-md md:font-headline-lg text-on-surface">
            السجل الطبي والمتابعة الأسرية
          </h1>
          <p className="font-body-md text-on-surface-variant mt-0.5">
            إدارة المواعيد، نتائج التحاليل بتقنية OCR، التطعيمات، وتقرير الطبيب الجاهز للطباعة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('ocr')}
            className="h-11 px-4 rounded-xl bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed font-label-lg font-bold flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">document_scanner</span>
            <span>مسح تحليل / تقرير (OCR)</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('appointment-form')}
            className="h-11 px-4 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface hover:border-primary/60 font-label-lg flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] text-primary">add_circle</span>
            <span>إضافة موعد</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('pdf-preview')}
            className="h-11 px-4 rounded-xl bg-tertiary-container/15 border border-tertiary/40 text-tertiary hover:bg-tertiary-container/25 font-label-lg flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
            <span>معاينة تقرير PDF</span>
          </button>
        </div>
      </section>

      {/* Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <span className="font-label-md text-on-surface-variant shrink-0">تصفية حسب الفرد:</span>
        {['الكل', 'آدم', 'ليلى', 'الأب', 'الأم'].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setFilterMember(name)}
            className={`shrink-0 h-8 px-3.5 rounded-lg font-label-md transition-colors cursor-pointer ${
              filterMember === name
                ? 'bg-primary-container text-on-primary-fixed font-bold'
                : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Appointments & Vaccinations Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Appointments List */}
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">event_available</span>
              <h2 className="font-headline-sm text-on-surface">المواعيد الطبية</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('appointment-form')}
              className="font-label-md text-primary hover:underline cursor-pointer"
            >
              + موعد جديد
            </button>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="bg-surface-container-low rounded-xl p-6 text-center border border-outline-variant/20">
              <p className="font-label-lg text-on-surface">لا توجد مواعيد مسجلة لهذا الفرد</p>
              <button
                type="button"
                onClick={() => navigate('appointment-form')}
                className="mt-3 h-10 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer"
              >
                إضافة أول موعد
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map((appt) => (
                <div
                  key={appt.id}
                  onClick={() => navigate('appointment-form', { appointmentId: appt.id })}
                  className="bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-label-sm text-primary">
                        {appt.beneficiary} · {appt.visitSubType}
                      </span>
                      <span className="font-label-sm text-on-surface-variant">·</span>
                      <span
                        className={`font-label-sm font-semibold ${
                          appt.status === 'حجز قادم'
                            ? 'text-secondary'
                            : appt.status === 'تم'
                            ? 'text-tertiary'
                            : appt.status === 'ملغي'
                            ? 'text-error'
                            : 'text-primary'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>
                    <h3 className="font-title-md text-on-surface">{appt.title}</h3>
                    <p className="font-body-sm text-on-surface-variant">{appt.location}</p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 tabular-nums">
                    <span className="font-label-lg text-on-surface">{appt.date}</span>
                    <span className="font-label-sm text-primary">{appt.time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Vaccinations List */}
        <section className="lg:col-span-5 bg-surface-container border border-outline-variant/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-tertiary">vaccines</span>
              <h2 className="font-headline-sm text-on-surface">سجل التطعيمات</h2>
            </div>
            <span className="font-label-sm text-on-surface-variant">انقر للتحديث</span>
          </div>

          <div className="space-y-2.5">
            {vaccinations.map((vac) => (
              <button
                key={vac.id}
                type="button"
                onClick={() => toggleVaccination(vac.id)}
                className="w-full text-right bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/40 rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div>
                  <p className="font-label-lg text-on-surface">
                    {vac.title} ({vac.child})
                  </p>
                  <p className="font-body-sm text-on-surface-variant">{vac.details}</p>
                </div>
                <span
                  className={`font-label-sm font-semibold shrink-0 ${
                    vac.status === 'مكتمل' ? 'text-tertiary' : 'text-primary'
                  }`}
                >
                  {vac.dueText}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Lab Results & Doctor Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Labs & Scanned Reports */}
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">biotech</span>
              <h2 className="font-headline-sm text-on-surface">التحاليل والتقارير المخبرية</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('ocr')}
              className="font-label-md text-primary hover:underline cursor-pointer"
            >
              + مسح مستند جديد
            </button>
          </div>

          <div className="space-y-3">
            {filteredLabs.map((lab) => (
              <div
                key={lab.id}
                className="bg-surface-container-low border border-outline-variant/40 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 font-label-sm text-on-surface-variant">
                      <span className="text-primary">{lab.beneficiary}</span>
                      <span>·</span>
                      <span>{lab.date}</span>
                      <span>·</span>
                      <span>{lab.doctor}</span>
                    </div>
                    <h3 className="font-title-md text-on-surface mt-1">{lab.title}</h3>
                  </div>
                  <span
                    className={`font-label-sm font-semibold shrink-0 ${
                      lab.status === 'normal'
                        ? 'text-tertiary'
                        : lab.status === 'followup'
                        ? 'text-primary'
                        : 'text-error'
                    }`}
                  >
                    {lab.valueDisplay ??
                      (lab.status === 'normal'
                        ? 'طبيعي'
                        : lab.status === 'followup'
                        ? 'يحتاج متابعة'
                        : 'عاجل')}
                  </span>
                </div>
                <p className="font-body-sm text-on-surface-variant">{lab.result}</p>
                {lab.prescription && (
                  <p className="font-body-sm text-tertiary">التوصية: {lab.prescription}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Doctor Questions */}
        <section className="lg:col-span-5 bg-surface-container border border-outline-variant/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">help_outline</span>
              <h2 className="font-headline-sm text-on-surface">أسئلة للطبيب</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('pdf-preview')}
              className="font-label-sm text-tertiary hover:underline cursor-pointer"
            >
              عرض في PDF
            </button>
          </div>

          <form onSubmit={handleAddQuestion} className="flex gap-2">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="أضف سؤالاً لزيارة الطبيب القادمة..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer shrink-0"
            >
              إضافة
            </button>
          </form>

          <ul className="space-y-2.5">
            {doctorQuestions.map((q, idx) => (
              <li
                key={idx}
                className="bg-surface-container-low border border-outline-variant/40 rounded-xl p-3 flex items-start justify-between gap-2"
              >
                <span className="font-body-md text-on-surface">{q}</span>
                <button
                  type="button"
                  aria-label="حذف السؤال"
                  onClick={() => removeDoctorQuestion(idx)}
                  className="text-on-surface-variant hover:text-error shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
};
