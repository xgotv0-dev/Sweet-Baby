import React, { useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';
import { STITCH_IMAGES } from '../data/initialData';

export const OcrScannerScreen: React.FC = () => {
  const { goBack, addLabRecord, navigate, showToast } = useApp();

  const [docType, setDocType] = useState<'lab' | 'report'>('lab');
  const [beneficiary, setBeneficiary] = useState('آدم');
  const [previewUrl, setPreviewUrl] = useState<string>(STITCH_IMAGES.labReportThumb);
  const [fileName, setFileName] = useState('CBC_Lab.jpg');
  const [confidence, setConfidence] = useState(98);
  const [scanning, setScanning] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const [title, setTitle] = useState('تحليل صورة الدم الكاملة (CBC)');
  const [date, setDate] = useState('2025-05-12');
  const [doctor, setDoctor] = useState('د. سارة المنصور - طب الأطفال');
  const [result, setResult] = useState(
    'نسبة الهيموجلوبين 12.4 جم/ديسيلتر، كريات الدم البيضاء والصفائح ضمن المعدل الطبيعي للعمر.'
  );
  const [prescription, setPrescription] = useState(
    'الاستمرار على فيتامين د3 (400 وحدة دولية) نقطتين يومياً بعد الرضاعة.'
  );
  const [status, setStatus] = useState<'normal' | 'followup' | 'urgent'>('normal');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const switchDocType = (type: 'lab' | 'report') => {
    setDocType(type);
    if (type === 'lab') {
      setTitle('تحليل صورة الدم الكاملة (CBC)');
      setResult(
        'نسبة الهيموجلوبين 12.4 جم/ديسيلتر، كريات الدم البيضاء والصفائح ضمن المعدل الطبيعي للعمر.'
      );
    } else {
      setTitle('فحص دوري لنمو الطفل وتقييم التغذية');
      setResult(
        'النمو الحركي والوزن متوافقان مع المنحنى الطبيعي لعمر الطفل، لا توجد علامات التهاب.'
      );
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setOcrError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      if (file.type.startsWith('image/')) {
        setPreviewUrl(dataUrl);
      }

      setScanning(true);
      try {
        const res = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/jpeg',
            docType,
            beneficiary,
          }),
        });
        const data = (await res.json()) as {
          title?: string;
          date?: string;
          doctor?: string;
          result?: string;
          prescription?: string;
          status?: 'normal' | 'followup' | 'urgent';
          confidence?: number;
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || 'تعذر قراءة المستند تلقائياً.');
        }

        if (data.title) setTitle(data.title);
        if (data.date) setDate(data.date);
        if (data.doctor) setDoctor(data.doctor);
        if (data.result) setResult(data.result);
        if (data.prescription) setPrescription(data.prescription);
        if (data.status === 'normal' || data.status === 'followup' || data.status === 'urgent') {
          setStatus(data.status);
        }
        if (typeof data.confidence === 'number') setConfidence(data.confidence);
        showToast('تم استخراج بيانات المستند بنجاح عبر OCR', 'tertiary');
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'تعذر تشغيل القراءة التلقائية، يمكنك تعديل الحقول يدوياً.';
        setOcrError(message);
        showToast('يمكنك مراجعة الحقول وتعديلها يدوياً', 'primary');
      } finally {
        setScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveRecord = () => {
    addLabRecord({
      docType,
      beneficiary,
      title,
      date,
      doctor,
      result,
      prescription,
      status,
      fileName,
      imageUrl: previewUrl,
    });
    navigate('medical');
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {/* Task-Focused Top Header */}
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-md px-5 py-3.5 flex items-center justify-between border-b border-outline-variant/20">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="رجوع"
            onClick={goBack}
            className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-200 border border-outline-variant/20 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
          <div>
            <h1 className="font-headline-sm text-on-surface">مسح المستندات الطبية</h1>
            <p className="font-label-sm text-on-surface-variant">
              استخراج تلقائي للبيانات بتقنية OCR
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="مساعدة"
          onClick={() => setHelpOpen((prev) => !prev)}
          className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary hover:bg-surface-container-high active:scale-95 transition-all duration-200 border border-outline-variant/20 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">help</span>
        </button>
      </header>

      <main className="max-w-2xl w-full mx-auto px-5 pt-4 pb-28 space-y-6">
        {helpOpen && (
          <div className="bg-surface-container border border-primary/40 rounded-xl p-4 text-body-sm text-on-surface-variant">
            التقط صورة واضحة للتقرير أو ارفع ملف صورة/PDF، وسيتم تحليل الحقول الطبية تلقائياً مع إمكانية تعديلها قبل الحفظ في السجل الطبي.
          </div>
        )}

        {/* Segmented Tabs: تحليل طبي | تقرير طبي */}
        <section aria-label="نوع المستند">
          <div className="bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/20 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => switchDocType('lab')}
              className={`py-2.5 px-4 rounded-xl font-label-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                docType === 'lab'
                  ? 'bg-primary-container text-on-primary-fixed shadow-sm font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  docType === 'lab' ? 'material-symbols-filled' : ''
                }`}
              >
                biotech
              </span>
              <span>تحليل طبي</span>
            </button>
            <button
              type="button"
              onClick={() => switchDocType('report')}
              className={`py-2.5 px-4 rounded-xl font-label-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                docType === 'report'
                  ? 'bg-primary-container text-on-primary-fixed shadow-sm font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  docType === 'report' ? 'material-symbols-filled' : ''
                }`}
              >
                clinical_notes
              </span>
              <span>تقرير طبي</span>
            </button>
          </div>
        </section>

        {/* Beneficiary Selector */}
        <section aria-label="اختيار المستفيد" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="font-label-lg text-on-surface">اختيار المستفيد</label>
            <span className="font-label-sm text-on-surface-variant">ملف العائلة</span>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { name: 'آدم', icon: 'child_care' },
              { name: 'ليلى', icon: 'face_3' },
              { name: 'الأب', icon: 'person' },
              { name: 'الأم', icon: 'woman' },
            ].map((b) => {
              const active = beneficiary === b.name;
              return (
                <button
                  key={b.name}
                  type="button"
                  onClick={() => setBeneficiary(b.name)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all duration-200 active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-surface-container border-primary-container text-on-surface'
                      : 'bg-surface-container-low border-outline-variant/20 text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      active
                        ? 'bg-primary-container/20 text-primary'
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
                  <span className="font-label-md">{b.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Upload / Camera Scan Area */}
        <section
          aria-label="مسح أو رفع المستند"
          className="bg-surface-container rounded-2xl p-4 border border-outline-variant/20 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 text-tertiary">
              <span className="material-symbols-outlined material-symbols-filled text-[16px]">
                auto_awesome
              </span>
              <span className="font-label-sm">
                {scanning ? 'جاري استخراج البيانات بـ OCR...' : 'تم استخراج البيانات تلقائياً بـ OCR'}
              </span>
            </div>
            <span className="font-label-sm text-on-surface-variant tabular-nums">
              دقة التعرف: {confidence}%
            </span>
          </div>

          {ocrError && (
            <div className="rounded-xl bg-error-container/25 border border-error/40 px-3.5 py-2.5 font-body-sm text-error">
              {ocrError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Thumbnail Preview */}
            <div className="relative w-full sm:w-32 h-36 sm:h-32 rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant/30 shrink-0 group">
              <SmartImage
                src={previewUrl}
                alt="معاينة المستند الطبي"
                fallbackIcon="description"
                fallbackTitle={fileName}
                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/85 via-transparent to-transparent flex items-end justify-between p-2">
                <span className="font-label-sm text-on-surface bg-surface-container/80 backdrop-blur-sm px-2 py-0.5 rounded-md truncate max-w-[85px]">
                  {fileName}
                </span>
                <button
                  type="button"
                  aria-label="معاينة كاملة"
                  onClick={() => setZoomOpen(true)}
                  className="w-7 h-7 rounded-lg bg-surface-container/90 text-primary flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">zoom_in</span>
                </button>
              </div>
            </div>

            {/* Camera / Upload Actions */}
            <div className="flex-1 flex flex-col justify-center gap-2.5">
              <p className="font-body-sm text-on-surface-variant">
                يمكنك التقاط صورة بالكاميرا أو رفع ملف PDF/صورة آخر لاستخراج البيانات تلقائياً.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-surface-container-high text-on-surface border border-outline-variant/30 hover:border-primary-container/60 font-label-md flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">
                    {scanning ? 'progress_activity' : 'photo_camera'}
                  </span>
                  <span>{scanning ? 'جاري المسح...' : 'مسح بالكاميرا'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-surface-container-low text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-high hover:text-on-surface font-label-md flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">upload_file</span>
                  <span>رفع ملف</span>
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Structured Extracted Data Fields */}
        <section
          aria-label="البيانات المستخرجة"
          className="bg-surface-container rounded-2xl p-5 border border-outline-variant/20 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/15">
            <h2 className="font-headline-sm text-on-surface">البيانات المستخرجة</h2>
            <span className="font-label-sm text-primary">قابلة للتعديل</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-label-md text-on-surface-variant" htmlFor="ocr-title">
                {docType === 'lab' ? 'اسم التحليل' : 'عنوان الزيارة'}
              </label>
              <input
                id="ocr-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[48px] bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-2.5 text-on-surface font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-label-md text-on-surface-variant" htmlFor="ocr-date">
                  التاريخ
                </label>
                <input
                  id="ocr-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[48px] bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-2.5 text-on-surface font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-label-md text-on-surface-variant" htmlFor="ocr-doctor">
                  الطبيب
                </label>
                <input
                  id="ocr-doctor"
                  type="text"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="w-full min-h-[48px] bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-2.5 text-on-surface font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-label-md text-on-surface-variant" htmlFor="ocr-result">
                {docType === 'lab' ? 'النتيجة' : 'التشخيص'}
              </label>
              <textarea
                id="ocr-result"
                rows={2}
                value={result}
                onChange={(e) => setResult(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                className="block font-label-md text-on-surface-variant"
                htmlFor="ocr-prescription"
              >
                الوصفة الطبية
              </label>
              <textarea
                id="ocr-prescription"
                rows={2}
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-4 py-3 text-on-surface font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block font-label-md text-on-surface-variant">الحالة</label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'normal' as const, label: 'طبيعي', icon: 'check_circle', activeClass: 'bg-tertiary-container/15 text-tertiary border-tertiary/40' },
                  { id: 'followup' as const, label: 'يحتاج متابعة', icon: 'schedule', activeClass: 'bg-primary-container/15 text-primary border-primary-container/40' },
                  { id: 'urgent' as const, label: 'عاجل', icon: 'warning', activeClass: 'bg-error-container/25 text-error border-error/40' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatus(opt.id)}
                    className={`py-2.5 px-3 rounded-xl font-label-md border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      status === opt.id
                        ? opt.activeClass
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant/20 hover:bg-surface-container-high'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low/95 backdrop-blur-md px-5 py-4 border-t border-outline-variant/15">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={handleSaveRecord}
            className="w-full min-h-[48px] bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed font-label-lg font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">save</span>
            <span>حفظ في السجل الطبي</span>
          </button>
        </div>
      </div>

      {/* Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div className="relative max-w-2xl w-full bg-surface-container rounded-2xl overflow-hidden border border-outline-variant/40">
            <button
              type="button"
              aria-label="إغلاق"
              onClick={() => setZoomOpen(false)}
              className="absolute top-3 left-3 z-10 w-10 h-10 rounded-xl bg-surface-container-lowest/80 text-on-surface flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <SmartImage
              src={previewUrl}
              alt="معاينة مكبرة للمستند الطبي"
              fallbackIcon="description"
              fallbackTitle={fileName}
              className="w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
