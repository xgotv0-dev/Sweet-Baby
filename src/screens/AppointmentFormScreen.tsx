import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BeneficiaryKey, MedicalAppointment } from '../types';

export const AppointmentFormScreen: React.FC = () => {
  const { goBack, appointments, editingAppointmentId, saveAppointment, deleteAppointment } =
    useApp();

  const existing = editingAppointmentId
    ? appointments.find((a) => a.id === editingAppointmentId)
    : undefined;

  const [beneficiary, setBeneficiary] = useState<BeneficiaryKey>(existing?.beneficiary ?? 'آدم');
  const [visitCategory, setVisitCategory] = useState<'doctor' | 'labs' | 'other'>(
    existing?.visitCategory ?? 'doctor'
  );
  const [doctorSub, setDoctorSub] = useState<'كشف' | 'مراجعة'>('كشف');
  const [labsSub, setLabsSub] = useState<'سحب' | 'استلام'>('سحب');
  const [customVisit, setCustomVisit] = useState('');
  const [title, setTitle] = useState(existing?.title ?? 'فحص نمو دوري - عيادة الأطفال');
  const [location, setLocation] = useState(
    existing?.location ?? 'مركز الرعاية التخصصي - الدور الثاني'
  );
  const [date, setDate] = useState(existing?.date ?? '2025-05-18');
  const [time, setTime] = useState(existing?.time ?? '10:30');
  const [status, setStatus] = useState<MedicalAppointment['status']>(
    existing?.status ?? 'حجز قادم'
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');

  useEffect(() => {
    if (existing) {
      setBeneficiary(existing.beneficiary);
      setVisitCategory(existing.visitCategory);
      if (existing.visitCategory === 'doctor' && (existing.visitSubType === 'كشف' || existing.visitSubType === 'مراجعة')) {
        setDoctorSub(existing.visitSubType);
      } else if (existing.visitCategory === 'labs' && (existing.visitSubType === 'سحب' || existing.visitSubType === 'استلام')) {
        setLabsSub(existing.visitSubType);
      } else if (existing.visitCategory === 'other') {
        setCustomVisit(existing.visitSubType);
      }
      setTitle(existing.title);
      setLocation(existing.location);
      setDate(existing.date);
      setTime(existing.time);
      setStatus(existing.status);
      setNotes(existing.notes);
    }
  }, [existing]);

  const handleSave = () => {
    const visitSubType =
      visitCategory === 'doctor'
        ? doctorSub
        : visitCategory === 'labs'
        ? labsSub
        : customVisit.trim() || 'زيارة خاصة';

    saveAppointment(
      {
        beneficiary,
        visitCategory,
        visitSubType,
        title: title.trim() || 'موعد طبي',
        location: location.trim() || 'العيادة التخصصية',
        date,
        time,
        status,
        notes,
      },
      editingAppointmentId
    );
    goBack();
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col items-center">
      <div className="w-full max-w-2xl min-h-screen flex flex-col bg-background relative">
        <header className="sticky top-0 z-30 bg-surface-container-low/95 backdrop-blur-md px-5 py-4 flex items-center justify-between border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="إغلاق"
              onClick={goBack}
              className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/30 flex items-center justify-center text-on-surface hover:bg-surface-container-highest active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
            <div>
              <h1 className="font-headline-sm text-on-surface">
                {editingAppointmentId ? 'تعديل الموعد الطبي' : 'إضافة وتعديل الموعد'}
              </h1>
              <p className="font-body-sm text-on-surface-variant">السجل الطبي والمتابعة الأسرية</p>
            </div>
          </div>
          {editingAppointmentId && (
            <button
              type="button"
              onClick={() => {
                deleteAppointment(editingAppointmentId);
                goBack();
              }}
              className="h-9 px-3 rounded-xl bg-error-container/25 text-error border border-error/40 font-label-md cursor-pointer"
            >
              حذف
            </button>
          )}
        </header>

        <main className="flex-1 px-5 py-5 pb-32 space-y-6">
          {/* Beneficiary */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-title-md text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  family_restroom
                </span>
                <span>المستفيد</span>
              </label>
              <span className="font-label-sm text-on-surface-variant">اختر فرد العائلة</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  { name: 'آدم', icon: 'child_care' },
                  { name: 'ليلى', icon: 'face_3' },
                  { name: 'الأب', icon: 'man' },
                  { name: 'الأم', icon: 'woman' },
                ] as const
              ).map((b) => {
                const active = beneficiary === b.name;
                return (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => setBeneficiary(b.name)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-primary-container text-on-primary-fixed border-primary font-bold'
                        : 'bg-surface-container text-on-surface border-outline-variant/30 hover:bg-surface-container-high'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-on-primary-fixed/15'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          active ? 'material-symbols-filled' : ''
                        }`}
                      >
                        {b.icon}
                      </span>
                    </div>
                    <span className="font-label-lg">{b.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Visit Category */}
          <section className="bg-surface-container rounded-2xl p-4 sm:p-5 border border-outline-variant/30 space-y-4">
            <label className="font-title-md text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                medical_services
              </span>
              <span>نوع الزيارة</span>
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'doctor' as const, label: 'طبيب', icon: 'stethoscope' },
                { id: 'labs' as const, label: 'تحاليل', icon: 'biotech' },
                { id: 'other' as const, label: 'أخرى', icon: 'edit_note' },
              ].map((cat) => {
                const active = visitCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setVisitCategory(cat.id)}
                    className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border transition-all active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-primary-container/15 text-primary border-primary/50'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{cat.icon}</span>
                    <span className="font-label-lg">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {visitCategory === 'doctor' && (
              <div className="flex items-center gap-2.5 pt-1">
                <span className="font-label-md text-on-surface-variant shrink-0">تفصيل الزيارة:</span>
                <div className="flex gap-2 flex-1">
                  {(['كشف', 'مراجعة'] as const).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setDoctorSub(sub)}
                      className={`flex-1 py-2 px-3 rounded-lg font-label-lg transition-all cursor-pointer ${
                        doctorSub === sub
                          ? 'bg-primary-container text-on-primary-fixed font-bold'
                          : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-high'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visitCategory === 'labs' && (
              <div className="flex items-center gap-2.5 pt-1">
                <span className="font-label-md text-on-surface-variant shrink-0">نوع الإجراء:</span>
                <div className="flex gap-2 flex-1">
                  {(['سحب', 'استلام'] as const).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setLabsSub(sub)}
                      className={`flex-1 py-2 px-3 rounded-lg font-label-lg transition-all cursor-pointer ${
                        labsSub === sub
                          ? 'bg-primary-container text-on-primary-fixed font-bold'
                          : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-high'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visitCategory === 'other' && (
              <div className="pt-1">
                <input
                  type="text"
                  value={customVisit}
                  onChange={(e) => setCustomVisit(e.target.value)}
                  placeholder="اكتب نوع الزيارة المخصص (مثال: جلسة علاج طبيعي، تطعيم)..."
                  className="w-full h-12 px-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
            )}
          </section>

          {/* Title & Location */}
          <section className="bg-surface-container rounded-2xl p-4 sm:p-5 border border-outline-variant/30 space-y-4">
            <div className="space-y-2">
              <label className="font-label-lg text-on-surface block" htmlFor="appointment-title">
                عنوان الموعد
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                  title
                </span>
                <input
                  id="appointment-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="أدخل عنوان الموعد..."
                  className="w-full h-12 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-label-lg text-on-surface block" htmlFor="appointment-location">
                المكان / العيادة
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                  location_on
                </span>
                <input
                  id="appointment-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="اسم المستشفى، العيادة أو المختبر..."
                  className="w-full h-12 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface placeholder-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
              </div>
            </div>
          </section>

          {/* Date & Time */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-surface-container rounded-2xl p-4 border border-outline-variant/30 space-y-2">
              <label
                className="font-label-lg text-on-surface flex items-center gap-2"
                htmlFor="appointment-date"
              >
                <span className="material-symbols-outlined text-primary text-[18px]">
                  calendar_today
                </span>
                <span>التاريخ</span>
              </label>
              <input
                id="appointment-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>

            <div className="bg-surface-container rounded-2xl p-4 border border-outline-variant/30 space-y-2">
              <label
                className="font-label-lg text-on-surface flex items-center gap-2"
                htmlFor="appointment-time"
              >
                <span className="material-symbols-outlined text-primary text-[18px]">schedule</span>
                <span>الوقت</span>
              </label>
              <input
                id="appointment-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
          </section>

          {/* Status */}
          <section className="space-y-3">
            <label className="font-title-md text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                event_available
              </span>
              <span>حالة الموعد</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { label: 'حجز قادم' as const, activeClass: 'bg-secondary/15 text-secondary border-secondary/40' },
                  { label: 'تم' as const, activeClass: 'bg-tertiary/15 text-tertiary border-tertiary/40' },
                  { label: 'مؤجل' as const, activeClass: 'bg-primary/15 text-primary border-primary/40' },
                  { label: 'ملغي' as const, activeClass: 'bg-error/15 text-error border-error/40' },
                ]
              ).map((st) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setStatus(st.label)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border font-label-lg transition-all active:scale-95 cursor-pointer ${
                    status === st.label
                      ? st.activeClass
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/30 hover:bg-surface-container-high'
                  }`}
                >
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="space-y-2">
            <label
              className="font-title-md text-on-surface flex items-center gap-2"
              htmlFor="appointment-notes"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">notes</span>
              <span>ملاحظات</span>
            </label>
            <textarea
              id="appointment-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف تعليمات الطبيب، متطلبات الصيام، أو الأسئلة التي تود طرحها..."
              className="w-full p-4 rounded-2xl bg-surface-container border border-outline-variant/30 text-on-surface placeholder-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
            />
          </section>
        </main>

        {/* Sticky Bottom Save Button */}
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
          <div className="w-full max-w-2xl bg-surface-container-low/95 backdrop-blur-md px-5 py-4 border-t border-outline-variant/20 pointer-events-auto">
            <button
              type="button"
              onClick={handleSave}
              className="w-full h-12 rounded-xl bg-primary-container text-on-primary-fixed font-headline-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-primary active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                check_circle
              </span>
              <span>حفظ الموعد</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
