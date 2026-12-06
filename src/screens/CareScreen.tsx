import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GeneratedGrowthItem } from '../types';

type CareTab =
  | 'summary'
  | 'feeding'
  | 'sleep'
  | 'diapers'
  | 'development'
  | 'growth'
  | 'log';

const CARE_TABS: { id: CareTab; label: string }[] = [
  { id: 'summary', label: 'الرئيسية الملخصة' },
  { id: 'feeding', label: 'الرضاعة' },
  { id: 'sleep', label: 'النوم' },
  { id: 'diapers', label: 'الحفاضات' },
  { id: 'development', label: 'التطور والأسنان' },
  { id: 'growth', label: 'مراحل النمو' },
  { id: 'log', label: 'سجل اليوم' },
];

const BABY_TEETH = [
  { id: 't1', label: 'قاطع علوي أوسط أيمن', erupted: false },
  { id: 't2', label: 'قاطع علوي أوسط أيسر', erupted: false },
  { id: 't3', label: 'قاطع سفلي أوسط أيمن', erupted: true },
  { id: 't4', label: 'قاطع سفلي أوسط أيسر', erupted: true },
  { id: 't5', label: 'قاطع علوي جانبي أيمن', erupted: false },
  { id: 't6', label: 'قاطع علوي جانبي أيسر', erupted: false },
];

function formatTime(sec: number): string {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const CareScreen: React.FC = () => {
  const {
    careLogs,
    addCareLog,
    feedingSeconds,
    feedingRunning,
    feedingSide,
    setFeedingSide,
    toggleFeedingTimer,
    resetFeedingTimer,
    saveFeedingSession,
    laylaSleeping,
    toggleLaylaSleep,
    milestones,
    toggleMilestone,
    addMilestones,
    members,
    updateMember,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<CareTab>('summary');
  const [selectedChildFilter, setSelectedChildFilter] = useState<'آدم وليلى' | 'آدم' | 'ليلى'>(
    'آدم وليلى'
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [modalChild, setModalChild] = useState<'آدم' | 'ليلى' | 'التوأم معاً'>('آدم');
  const [teethState, setTeethState] = useState(BABY_TEETH);

  const [growthLoading, setGrowthLoading] = useState(false);
  const [generatedGrowth, setGeneratedGrowth] = useState<GeneratedGrowthItem[] | null>(null);
  const [growthSummary, setGrowthSummary] = useState<string | null>(null);

  // Feeding manual log state
  const [bottleMl, setBottleMl] = useState('120');
  const [feedingChild, setFeedingChild] = useState<'آدم' | 'ليلى'>('آدم');

  // Growth measurement form
  const [measureChild, setMeasureChild] = useState<'آدم' | 'ليلى'>('آدم');
  const [measureWeight, setMeasureWeight] = useState('8.6');
  const [measureHeight, setMeasureHeight] = useState('71.2');
  const [measureHead, setMeasureHead] = useState('44.5');

  const adamMember = members.find((m) => m.shortName === 'آدم');
  const laylaMember = members.find((m) => m.shortName === 'ليلى');

  const filteredLogs = careLogs.filter((l) =>
    selectedChildFilter === 'آدم وليلى'
      ? true
      : l.child === selectedChildFilter || l.child === 'التوأم معاً'
  );

  const wetCount = filteredLogs.filter((l) => l.type === 'diaper' && l.diaperKind === 'مبللة').length + 4;
  const dirtyCount = filteredLogs.filter((l) => l.type === 'diaper' && l.diaperKind === 'متسخة').length + 1;
  const totalDiapers = wetCount + dirtyCount;

  const triggerAutoGrowth = async () => {
    setGrowthLoading(true);
    try {
      const target = selectedChildFilter === 'ليلى' ? laylaMember : adamMember;
      const res = await fetch('/api/growth-stages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: target?.shortName ?? 'آدم',
          ageMonths: target?.ageMonths ?? 8,
          weightKg: target?.weightKg ?? 8.6,
          heightCm: target?.heightCm ?? 71.2,
          headCm: target?.headCm ?? 44.5,
        }),
      });
      const data = (await res.json()) as {
        summary?: string;
        milestones?: GeneratedGrowthItem[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'تعذر توليد مراحل النمو من الخادم.');
      }
      if (data.milestones && data.milestones.length > 0) {
        setGeneratedGrowth(data.milestones);
        setGrowthSummary(data.summary ?? 'تم تحديث توصيات مراحل النمو بنجاح');
        addMilestones(
          data.milestones.map((m) => ({
            title: m.title,
            subtitle: `${target?.shortName ?? 'آدم'} • ${m.tip}`,
            child: selectedChildFilter === 'ليلى' ? 'ليلى' : 'آدم',
            category: m.category,
            achieved: false,
            icon: 'auto_awesome',
          }))
        );
        showToast('تم توليد مراحل النمو وإضافتها بنجاح', 'tertiary');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر الاتصال بخدمة التحليل.';
      showToast(msg, 'error');
    } finally {
      setGrowthLoading(false);
    }
  };

  const handleQuickModalActivity = (activity: 'feeding' | 'sleep' | 'diaper' | 'growth') => {
    const labelMap = {
      feeding: `رضاعة مسجلة (${modalChild})`,
      sleep: `جلسة نوم (${modalChild})`,
      diaper: `تغيير حفاضة - مبللة (${modalChild})`,
      growth: `قياس نمو دوري (${modalChild})`,
    };
    addCareLog({
      child: modalChild,
      type: activity,
      title: labelMap[activity],
      details: 'الآن',
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      diaperKind: activity === 'diaper' ? 'مبللة' : undefined,
      amountMl: activity === 'feeding' ? 120 : undefined,
    });
    setAddModalOpen(false);
    showToast(`تم تسجيل النشاط لـ ${modalChild} بنجاح`, 'tertiary');
  };

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const target = members.find((m) => m.shortName === measureChild);
    if (target) {
      updateMember(target.id, {
        weightKg: Number(measureWeight) || target.weightKg,
        heightCm: Number(measureHeight) || target.heightCm,
        headCm: Number(measureHead) || target.headCm,
        metric1Value: `${measureWeight} كجم`,
      });
    }
    addCareLog({
      child: measureChild,
      type: 'growth',
      title: `تحديث القياسات: ${measureWeight} كجم · ${measureHeight} سم (${measureChild})`,
      details: 'اليوم، الآن',
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    });
    showToast(`تم حفظ قياسات ${measureChild} بنجاح`, 'tertiary');
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Sub-Header Controls & 7 Interactive Tabs */}
      <div className="bg-surface-container-low/95 border-b border-outline-variant/40">
        <div className="max-w-5xl mx-auto px-4 pt-3 pb-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-headline-md text-on-surface">الرعاية اليومية الشاملة</h1>
            <p className="font-body-sm text-on-surface-variant">
              تتبع الرضاعة، النوم، الحفاضات، والتطور الحركي للتوأم
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container p-1 rounded-xl border border-outline-variant/30">
            {(['آدم وليلى', 'آدم', 'ليلى'] as const).map((childOpt) => (
              <button
                key={childOpt}
                type="button"
                onClick={() => setSelectedChildFilter(childOpt)}
                className={`px-3 py-1.5 rounded-lg font-label-md whitespace-nowrap transition-all cursor-pointer ${
                  selectedChildFilter === childOpt
                    ? 'bg-primary-container text-on-primary-fixed font-bold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {childOpt}
              </button>
            ))}
          </div>
        </div>

        <nav aria-label="تبويبات الرعاية" className="w-full px-4 pb-3 pt-1">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-5xl mx-auto">
            {CARE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 h-9 px-4 rounded-xl whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                    active
                      ? 'font-label-lg bg-primary-container text-on-primary-fixed font-bold'
                      : 'font-label-md bg-surface-container text-on-surface-variant border border-outline-variant/40 hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-28 space-y-4">
        {/* TAB 1: الرئيسية الملخصة */}
        {activeTab === 'summary' && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* 1. مؤقت الرضاعة المباشر */}
              <div className="md:col-span-2 bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined">breastfeeding</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-headline-sm text-on-surface">مؤقت الرضاعة المباشر</h2>
                        <span className="font-label-sm text-primary">
                          · {feedingRunning ? 'يعمل الآن' : 'متوقف مؤقتاً'}
                        </span>
                      </div>
                      <p className="font-body-sm text-on-surface-variant">
                        آخر رضعة: منذ ساعتين و ١٥ دقيقة (آدم - ١٢٠ مل)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('feeding')}
                    className="font-label-md text-primary hover:underline cursor-pointer"
                  >
                    التفاصيل
                  </button>
                </div>

                <div className="bg-surface-container rounded-xl border border-outline-variant/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div
                      className="font-headline-lg text-primary tracking-wider tabular-nums"
                      dir="ltr"
                    >
                      {formatTime(feedingSeconds)}
                    </div>
                    <div className="flex gap-1.5">
                      {(['يمين', 'يسار', 'صناعي'] as const).map((side) => (
                        <button
                          key={side}
                          type="button"
                          onClick={() => setFeedingSide(side)}
                          className={`h-8 px-3 rounded-lg font-label-md transition-all cursor-pointer ${
                            feedingSide === side
                              ? 'bg-primary-container text-on-primary-fixed font-bold'
                              : 'bg-surface-container-high text-on-surface-variant border border-outline-variant/40'
                          }`}
                        >
                          {side}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleFeedingTimer}
                      className="h-11 px-4 rounded-xl bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed font-label-lg font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {feedingRunning ? 'pause' : 'play_arrow'}
                      </span>
                      <span>{feedingRunning ? 'إيقاف مؤقت' : 'استئناف'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => saveFeedingSession(selectedChildFilter === 'ليلى' ? 'ليلى' : 'آدم')}
                      className="h-11 px-3 rounded-xl bg-tertiary-container/20 text-tertiary border border-tertiary/40 font-label-md flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">check</span>
                      <span>حفظ</span>
                    </button>
                    <button
                      type="button"
                      aria-label="إعادة ضبط"
                      onClick={resetFeedingTimer}
                      className="w-11 h-11 rounded-xl bg-surface-container-high border border-outline-variant/40 text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">restart_alt</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. ملخص النوم */}
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined">bedtime</span>
                    </div>
                    <h2 className="font-headline-sm text-on-surface">ملخص النوم</h2>
                  </div>
                  <button
                    type="button"
                    onClick={toggleLaylaSleep}
                    className={`px-2.5 py-1 rounded-lg font-label-sm border cursor-pointer transition-colors ${
                      laylaSleeping
                        ? 'bg-tertiary-container/15 text-tertiary border-tertiary-container/30'
                        : 'bg-surface-container text-on-surface-variant border-outline-variant/40'
                    }`}
                  >
                    {laylaSleeping ? 'ليلى نائمة الآن' : 'ليلى مستيقظة'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 my-1 tabular-nums">
                  <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                    <p className="font-label-sm text-on-surface-variant">إجمالي اليوم</p>
                    <p className="font-headline-md text-on-surface mt-0.5">
                      13.5 <span className="font-body-sm text-on-surface-variant">ساعة</span>
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                    <p className="font-label-sm text-on-surface-variant">آخر قيلولة</p>
                    <p className="font-headline-md text-primary mt-0.5">
                      1:40 <span className="font-body-sm text-on-surface-variant">ساعة</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('sleep')}
                  className="w-full h-10 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/40 text-primary font-label-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>سجل النوم الكامل</span>
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
              </div>

              {/* 3. الحفاضات */}
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined">baby_changing_station</span>
                    </div>
                    <h2 className="font-headline-sm text-on-surface">الحفاضات</h2>
                  </div>
                  <span className="font-label-sm text-on-surface-variant">آخر تغيير: 45 د</span>
                </div>

                <div className="flex items-center justify-between bg-surface-container rounded-xl p-3 border border-outline-variant/40 tabular-nums">
                  <div className="text-center flex-1 border-l border-outline-variant/40">
                    <p className="font-headline-md text-on-surface">{wetCount}</p>
                    <p className="font-label-sm text-on-surface-variant">مبللة</p>
                  </div>
                  <div className="text-center flex-1 border-l border-outline-variant/40">
                    <p className="font-headline-md text-primary">{dirtyCount}</p>
                    <p className="font-label-sm text-on-surface-variant">متسخة</p>
                  </div>
                  <div className="text-center flex-1">
                    <p className="font-headline-md text-tertiary">{totalDiapers}</p>
                    <p className="font-label-sm text-on-surface-variant">الإجمالي</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAddModalOpen(true)}
                  className="w-full h-10 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/40 text-on-surface font-label-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-primary">add</span>
                  <span>تسجيل تغيير سريع</span>
                </button>
              </div>

              {/* 4. التطور والأسنان */}
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined">dentistry</span>
                    </div>
                    <h2 className="font-headline-sm text-on-surface">التطور والأسنان</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('development')}
                    className="font-label-sm text-primary hover:underline cursor-pointer"
                  >
                    الشهر الثامن
                  </button>
                </div>

                <div className="space-y-2">
                  {milestones.slice(0, 2).map((m) => (
                    <div
                      key={m.id}
                      onClick={() => toggleMilestone(m.id)}
                      className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 flex items-center justify-between cursor-pointer hover:border-primary/40 transition-colors"
                    >
                      <div>
                        <p className="font-label-md text-on-surface">{m.title}</p>
                        <p className="font-body-sm text-on-surface-variant">{m.subtitle}</p>
                      </div>
                      <span
                        className={`material-symbols-outlined ${
                          m.achieved ? 'text-primary material-symbols-filled' : 'text-on-surface-variant'
                        }`}
                      >
                        {m.icon}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. مراحل النمو + زر التوليد التلقائي */}
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined">monitoring</span>
                    </div>
                    <h2 className="font-headline-sm text-on-surface">مراحل النمو</h2>
                  </div>
                  <span className="font-label-sm text-on-surface-variant">محدث اليوم</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 tabular-nums">
                  <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                    <p className="font-label-sm text-on-surface-variant">الوزن (آدم / ليلى)</p>
                    <p className="font-label-lg text-on-surface mt-1">
                      {adamMember?.weightKg ?? 8.6} كجم / {laylaMember?.weightKg ?? 7.9} كجم
                    </p>
                  </div>
                  <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                    <p className="font-label-sm text-on-surface-variant">الطول المتوسط</p>
                    <p className="font-label-lg text-on-surface mt-1">
                      {adamMember?.heightCm ?? 71.2} سم
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={growthLoading}
                  onClick={triggerAutoGrowth}
                  className="w-full h-11 rounded-xl bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {growthLoading ? 'progress_activity' : 'auto_fix_high'}
                  </span>
                  <span>
                    {growthLoading ? 'جاري التوليد الذكي...' : 'توليد تلقائي لمراحل النمو'}
                  </span>
                </button>
                {growthSummary && (
                  <p className="font-label-sm text-tertiary text-center">{growthSummary}</p>
                )}
              </div>

              {/* 6. آخر سجل اليوم */}
              <div className="md:col-span-2 lg:col-span-3 bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">history</span>
                    </div>
                    <h2 className="font-headline-sm text-on-surface">آخر سجل اليوم</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('log')}
                    className="font-label-md text-primary hover:underline cursor-pointer"
                  >
                    عرض السجل الكامل
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredLogs.slice(0, 4).map((log) => (
                    <div
                      key={log.id}
                      className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant/40 flex items-center justify-center ${
                            log.type === 'sleep'
                              ? 'text-tertiary'
                              : log.type === 'diaper'
                              ? 'text-secondary'
                              : 'text-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {log.type === 'sleep'
                              ? 'bedtime'
                              : log.type === 'diaper'
                              ? 'baby_changing_station'
                              : log.type === 'growth'
                              ? 'monitoring'
                              : 'local_drink'}
                          </span>
                        </span>
                        <div>
                          <p className="font-label-md text-on-surface">{log.title}</p>
                          <p className="font-body-sm text-on-surface-variant">{log.details}</p>
                        </div>
                      </div>
                      <span className="font-label-sm text-on-surface-variant tabular-nums">
                        {log.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: الرضاعة */}
        {activeTab === 'feeding' && (
          <section className="space-y-4">
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-on-surface">تسجيل رضعة جديدة</h2>
                <span className="font-label-sm text-primary">رضاعة طبيعية أو صناعية</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex gap-2">
                  {(['آدم', 'ليلى'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFeedingChild(c)}
                      className={`flex-1 h-11 rounded-xl font-label-md cursor-pointer ${
                        feedingChild === c
                          ? 'bg-primary-container text-on-primary-fixed font-bold'
                          : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={bottleMl}
                  onChange={(e) => setBottleMl(e.target.value)}
                  placeholder="الكمية (مل)"
                  className="h-11 px-4 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface font-body-md tabular-nums focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => {
                    addCareLog({
                      child: feedingChild,
                      type: 'feeding',
                      title: `رضعة ${feedingSide} - ${bottleMl || '120'} مل (${feedingChild})`,
                      details: 'اليوم، الآن',
                      timestamp: new Date().toLocaleTimeString('ar-SA', {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                      amountMl: Number(bottleMl) || 120,
                      feedingSide,
                    });
                    showToast(`تم تسجيل رضعة ${bottleMl} مل لـ ${feedingChild}`, 'tertiary');
                  }}
                  className="h-11 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>حفظ الرضعة</span>
                </button>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 space-y-2.5">
              <h3 className="font-title-md text-on-surface mb-2">سجل الرضعات</h3>
              {filteredLogs
                .filter((l) => l.type === 'feeding')
                .map((log) => (
                  <div
                    key={log.id}
                    className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">{log.title}</p>
                      <p className="font-body-sm text-on-surface-variant">{log.details}</p>
                    </div>
                    <span className="font-label-md text-primary tabular-nums">{log.timestamp}</span>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* TAB 3: النوم */}
        {activeTab === 'sleep' && (
          <section className="space-y-4">
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-headline-sm text-on-surface">حالة النوم الحالية</h2>
                <p className="font-body-sm text-on-surface-variant mt-1">
                  تتبع القيلولات اليومية وساعات النوم الليلي للتوأم
                </p>
              </div>
              <button
                type="button"
                onClick={toggleLaylaSleep}
                className="h-11 px-5 rounded-xl bg-tertiary-container text-on-tertiary-fixed font-label-lg font-bold flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">bedtime</span>
                <span>{laylaSleeping ? 'إنهاء نوم ليلى' : 'بدء قيلولة ليلى'}</span>
              </button>
            </div>
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 space-y-2.5">
              <h3 className="font-title-md text-on-surface">سجل النوم</h3>
              {filteredLogs
                .filter((l) => l.type === 'sleep')
                .map((log) => (
                  <div
                    key={log.id}
                    className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">{log.title}</p>
                      <p className="font-body-sm text-on-surface-variant">{log.details}</p>
                    </div>
                    <span className="font-label-md text-tertiary tabular-nums">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* TAB 4: الحفاضات */}
        {activeTab === 'diapers' && (
          <section className="space-y-4">
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 space-y-3">
              <h2 className="font-headline-sm text-on-surface">تسجيل تغيير حفاضة</h2>
              <div className="grid grid-cols-3 gap-3">
                {(['مبللة', 'متسخة', 'مختلطة'] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      const c = selectedChildFilter === 'ليلى' ? 'ليلى' : 'آدم';
                      addCareLog({
                        child: c,
                        type: 'diaper',
                        title: `تغيير حفاضة - ${kind} (${c})`,
                        details: 'الآن',
                        timestamp: new Date().toLocaleTimeString('ar-SA', {
                          hour: '2-digit',
                          minute: '2-digit',
                        }),
                        diaperKind: kind,
                      });
                      showToast(`تم تسجيل حفاضة (${kind}) لـ ${c}`, 'tertiary');
                    }}
                    className="h-12 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface font-label-lg flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-secondary text-[20px]">
                      baby_changing_station
                    </span>
                    <span>{kind}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 space-y-2.5">
              <h3 className="font-title-md text-on-surface">سجل الحفاضات</h3>
              {filteredLogs
                .filter((l) => l.type === 'diaper')
                .map((log) => (
                  <div
                    key={log.id}
                    className="bg-surface-container rounded-xl p-3 border border-outline-variant/40 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-label-lg text-on-surface">{log.title}</p>
                      <p className="font-body-sm text-on-surface-variant">{log.details}</p>
                    </div>
                    <span className="font-label-md text-secondary tabular-nums">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* TAB 5: التطور والأسنان */}
        {activeTab === 'development' && (
          <section className="space-y-4">
            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-on-surface">خريطة بزوغ الأسنان اللبنية</h2>
                <span className="font-label-sm text-primary">انقر لتحديث حالة السن</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {teethState.map((tooth) => (
                  <button
                    key={tooth.id}
                    type="button"
                    onClick={() =>
                      setTeethState((prev) =>
                        prev.map((t) =>
                          t.id === tooth.id ? { ...t, erupted: !t.erupted } : t
                        )
                      )
                    }
                    className={`p-3 rounded-xl border text-right flex items-center justify-between transition-all cursor-pointer ${
                      tooth.erupted
                        ? 'bg-primary-container/15 border-primary text-primary'
                        : 'bg-surface-container border-outline-variant/40 text-on-surface-variant'
                    }`}
                  >
                    <span className="font-label-md">{tooth.label}</span>
                    <span className="material-symbols-outlined text-[18px]">
                      {tooth.erupted ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 space-y-3">
              <h2 className="font-headline-sm text-on-surface">المهارات الحركية واللغوية</h2>
              <div className="space-y-2.5">
                {milestones.map((m) => (
                  <label
                    key={m.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 cursor-pointer hover:border-primary/50"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={m.achieved}
                        onChange={() => toggleMilestone(m.id)}
                        className="w-5 h-5 rounded bg-surface-container-high border-outline-variant text-primary-container focus:ring-primary-container"
                      />
                      <div>
                        <p className="font-label-lg text-on-surface">{m.title}</p>
                        <p className="font-body-sm text-on-surface-variant">
                          {m.subtitle} · {m.category}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-label-sm ${
                        m.achieved ? 'text-tertiary' : 'text-on-surface-variant'
                      }`}
                    >
                      {m.achieved ? 'تم الإنجاز' : 'قيد المتابعة'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 6: مراحل النمو */}
        {activeTab === 'growth' && (
          <section className="space-y-4">
            <form
              onSubmit={handleSaveMeasurement}
              className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-on-surface">تحديث القياسات الدورية</h2>
                <div className="flex gap-2">
                  {(['آدم', 'ليلى'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setMeasureChild(c)}
                      className={`px-3 py-1 rounded-lg font-label-md cursor-pointer ${
                        measureChild === c
                          ? 'bg-primary-container text-on-primary-fixed font-bold'
                          : 'bg-surface-container text-on-surface-variant border border-outline-variant/40'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-label-md text-on-surface-variant mb-1">
                    الوزن (كجم)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={measureWeight}
                    onChange={(e) => setMeasureWeight(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-label-md text-on-surface-variant mb-1">
                    الطول (سم)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={measureHeight}
                    onChange={(e) => setMeasureHeight(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-label-md text-on-surface-variant mb-1">
                    محيط الرأس (سم)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={measureHead}
                    onChange={(e) => setMeasureHead(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container border border-outline-variant/40 text-on-surface tabular-nums"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold cursor-pointer active:scale-95 transition-all"
                >
                  حفظ القياس الجديد
                </button>
                <button
                  type="button"
                  disabled={growthLoading}
                  onClick={triggerAutoGrowth}
                  className="h-11 px-5 rounded-xl bg-surface-container border border-primary/40 text-primary font-label-lg flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">auto_fix_high</span>
                  <span>{growthLoading ? 'جاري التحليل...' : 'توليد تلقائي لمراحل النمو'}</span>
                </button>
              </div>
            </form>

            {generatedGrowth && (
              <div className="bg-surface-container-low rounded-2xl border border-tertiary/40 p-5 space-y-3">
                <h3 className="font-headline-sm text-tertiary">مراحل النمو المولّدة ذكياً</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {generatedGrowth.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/40 space-y-1.5"
                    >
                      <span className="font-label-sm text-primary">{item.category}</span>
                      <h4 className="font-label-lg text-on-surface">{item.title}</h4>
                      <p className="font-body-sm text-on-surface-variant">{item.tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 7: سجل اليوم */}
        {activeTab === 'log' && (
          <section className="bg-surface-container-low rounded-2xl border border-outline-variant/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-on-surface">سجل اليوم الكامل</h2>
              <span className="font-label-sm text-on-surface-variant tabular-nums">
                {filteredLogs.length} نشاط مسجل
              </span>
            </div>
            <div className="space-y-2.5">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-surface-container rounded-xl p-3.5 border border-outline-variant/40 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">
                        {log.type === 'sleep'
                          ? 'bedtime'
                          : log.type === 'diaper'
                          ? 'baby_changing_station'
                          : log.type === 'growth'
                          ? 'monitoring'
                          : 'local_drink'}
                      </span>
                    </span>
                    <div>
                      <p className="font-label-lg text-on-surface">{log.title}</p>
                      <p className="font-body-sm text-on-surface-variant">{log.details}</p>
                    </div>
                  </div>
                  <span className="font-label-md text-on-surface-variant tabular-nums">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Floating Action Button (FAB) */}
      <button
        type="button"
        aria-label="إضافة سجل جديد"
        onClick={() => setAddModalOpen(true)}
        className="fixed bottom-24 left-4 md:left-8 z-30 h-14 px-5 rounded-2xl bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed shadow-lg flex items-center gap-2 font-label-lg font-bold transition-all active:scale-95 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[24px]">add</span>
        <span>إضافة سجل</span>
      </button>

      {/* Child Selector & Quick Add Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-surface-container-lowest/85 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-surface-container-low rounded-t-3xl sm:rounded-2xl border border-outline-variant/40 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">إضافة نشاط رعاية جديد</h3>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setAddModalOpen(false)}
                className="w-9 h-9 rounded-xl bg-surface-container-high border border-outline-variant/40 text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div>
              <label className="block font-label-md text-on-surface-variant mb-2">
                تحديد الطفل
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['آدم', 'ليلى', 'التوأم معاً'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setModalChild(c)}
                    className={`h-11 rounded-xl font-label-md transition-all cursor-pointer ${
                      modalChild === c
                        ? 'bg-primary-container text-on-primary-fixed font-bold'
                        : 'bg-surface-container text-on-surface-variant border border-outline-variant/40'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-label-md text-on-surface-variant mb-2">
                نوع النشاط
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickModalActivity('feeding')}
                  className="h-12 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface flex items-center justify-center gap-2 font-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-primary">breastfeeding</span>
                  <span>رضاعة</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickModalActivity('sleep')}
                  className="h-12 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface flex items-center justify-center gap-2 font-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-tertiary">bedtime</span>
                  <span>نوم</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickModalActivity('diaper')}
                  className="h-12 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface flex items-center justify-center gap-2 font-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-secondary">
                    baby_changing_station
                  </span>
                  <span>حفاضة</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickModalActivity('growth')}
                  className="h-12 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/40 text-on-surface flex items-center justify-center gap-2 font-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-primary">monitoring</span>
                  <span>قياس نمو</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
