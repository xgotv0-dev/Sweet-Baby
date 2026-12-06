import React, { useState } from 'react';
import { CircularBudgetRing } from '../components/CircularBudgetRing';
import { SmartExpenseInput } from '../components/SmartExpenseInput';
import { useApp } from '../context/AppContext';
import { BeneficiaryKey } from '../types';

const BENEFICIARY_CHIPS: { name: BeneficiaryKey; icon: string }[] = [
  { name: 'آدم', icon: 'face' },
  { name: 'ليلى', icon: 'face_3' },
  { name: 'الأب', icon: 'man' },
  { name: 'الأم', icon: 'woman' },
  { name: 'البيت', icon: 'cottage' },
];

export const HomeScreen: React.FC = () => {
  const {
    activeBeneficiary,
    setActiveBeneficiary,
    careLogs,
    addCareLog,
    laylaSleeping,
    incomes,
    expenses,
    gifts,
    appointments,
    inventory,
    vaccinations,
    todos,
    toggleTodo,
    addTodo,
    deleteTodo,
    navigate,
    showToast,
  } = useApp();

  const [newTaskText, setNewTaskText] = useState('');

  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBalance = totalIncome - totalExpenses;
  const spendPercent = totalIncome > 0 ? Math.min(100, Math.round((totalExpenses / totalIncome) * 100)) : 0;
  const completedTodosCount = todos.filter((t) => t.completed).length;
  const totalGifts = gifts.reduce((sum, g) => sum + g.amount, 0);
  const upcomingAppointments = appointments.filter((a) => a.status === 'حجز قادم');
  const lowStockItems = inventory.filter((item) => item.quantity <= item.lowThreshold);
  const upcomingVaccinations = vaccinations.filter((v) => v.status === 'قادم');

  const adamFeedings = careLogs.filter((l) => l.child === 'آدم' && l.type === 'feeding').length + 3;
  const adamDiapers = careLogs.filter((l) => l.child === 'آدم' && l.type === 'diaper').length + 3;
  const laylaFeedings = careLogs.filter((l) => l.child === 'ليلى' && l.type === 'feeding').length + 2;
  const laylaDiapers = careLogs.filter((l) => l.child === 'ليلى' && l.type === 'diaper').length + 4;

  const handleAddTodayTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    addTodo({
      title: newTaskText.trim(),
      assignee: activeBeneficiary,
      priorityOrTime: 'مهام اليوم',
      dueTag: 'اليوم',
      completed: false,
    });
    setNewTaskText('');
  };

  const handleQuickLog = (actionName: string) => {
    if (actionName === 'مصروف') {
      navigate('transaction-form', { transactionMode: 'expense' });
      return;
    }
    const targetChild: 'آدم' | 'ليلى' = activeBeneficiary === 'ليلى' ? 'ليلى' : 'آدم';
    const typeMap: Record<string, 'feeding' | 'diaper' | 'sleep' | 'medicine'> = {
      رضاعة: 'feeding',
      حفاضة: 'diaper',
      نوم: 'sleep',
      'حرارة/دواء': 'medicine',
    };
    const logType = typeMap[actionName] ?? 'feeding';
    const titleMap: Record<string, string> = {
      رضاعة: `رضعة سريعة (${targetChild})`,
      حفاضة: `تغيير حفاضة - مبللة (${targetChild})`,
      نوم: `تسجيل قيلولة (${targetChild})`,
      'حرارة/دواء': `قياس حرارة 36.8°م / فيتامين د (${activeBeneficiary})`,
    };
    addCareLog({
      child: targetChild,
      type: logType,
      title: titleMap[actionName] ?? `${actionName} (${activeBeneficiary})`,
      details: 'اليوم، الآن',
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      diaperKind: actionName === 'حفاضة' ? 'مبللة' : undefined,
      amountMl: actionName === 'رضاعة' ? 120 : undefined,
    });
    showToast(`تم تسجيل (${actionName}) لـ ${activeBeneficiary} بنجاح`, 'tertiary');
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 pt-4 pb-28 md:pb-10 space-y-5">
      {/* Beneficiary Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <span className="font-label-md text-on-surface-variant shrink-0 ml-1">المستفيد:</span>
        {BENEFICIARY_CHIPS.map((chip) => {
          const isActive = activeBeneficiary === chip.name;
          return (
            <button
              key={chip.name}
              type="button"
              onClick={() => setActiveBeneficiary(chip.name)}
              className={`shrink-0 h-9 px-3.5 rounded-lg font-label-md flex items-center gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'bg-surface-container-high border border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
              >
                {chip.icon}
              </span>
              <span className="whitespace-nowrap">{chip.name}</span>
            </button>
          );
        })}
      </div>

      {/* Quick-Log Action Bar (التسجيل الفوري) */}
      <section
        aria-labelledby="quick-log-title"
        className="bg-surface-container border border-outline-variant/40 rounded-xl p-4"
      >
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
              bolt
            </span>
            <h1 className="font-headline-sm text-on-surface" id="quick-log-title">
              التسجيل الفوري
            </h1>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-high border border-outline-variant/40 font-label-md text-primary">
            <span>لـ:</span>
            <strong>{activeBeneficiary}</strong>
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:gap-4">
          {[
            { label: 'رضاعة', icon: 'water_drop' },
            { label: 'حفاضة', icon: 'baby_changing_station' },
            { label: 'نوم', icon: 'bedtime' },
            { label: 'مصروف', icon: 'payments' },
            { label: 'حرارة/دواء', icon: 'thermometer' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleQuickLog(item.label)}
              className="group flex flex-col items-center gap-2 p-2.5 rounded-xl bg-surface-container-high border border-outline-variant/40 hover:border-primary/60 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-surface-container-low border border-primary/40 flex items-center justify-center text-primary group-hover:bg-primary-container group-hover:text-on-primary-fixed transition-colors">
                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
              </div>
              <span className="font-label-md text-on-surface text-center leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Card: نبض اليوم لكل طفل */}
        <section
          aria-labelledby="pulse-title"
          className="md:col-span-7 bg-surface-container border border-outline-variant/40 rounded-xl p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-[22px]">
                monitoring
              </span>
              <h2 className="font-headline-sm text-on-surface" id="pulse-title">
                نبض اليوم لكل طفل
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('care')}
              className="font-label-sm text-primary hover:underline cursor-pointer"
            >
              فتح مركز الرعاية
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Adam's Pulse */}
            <div
              onClick={() => navigate('care')}
              className="bg-surface-container-high border border-outline-variant/40 rounded-xl p-3.5 space-y-3 cursor-pointer hover:border-primary/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                      face
                    </span>
                  </div>
                  <div>
                    <h3 className="font-label-lg text-on-surface">آدم</h3>
                    <p className="font-label-sm text-on-surface-variant">8 أشهر</p>
                  </div>
                </div>
                <span className="font-label-sm text-primary">نشط</span>
              </div>
              <div className="space-y-2 pt-1 tabular-nums">
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      water_drop
                    </span>
                    رضاعة
                  </span>
                  <span className="text-on-surface font-semibold">{adamFeedings} مرات • منذ ساعتين</span>
                </div>
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">
                      bedtime
                    </span>
                    نوم
                  </span>
                  <span className="text-on-surface font-semibold">11.5 ساعة</span>
                </div>
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      baby_changing_station
                    </span>
                    حفاضات
                  </span>
                  <span className="text-on-surface font-semibold">{adamDiapers} تغييرات</span>
                </div>
              </div>
            </div>

            {/* Layla's Pulse */}
            <div
              onClick={() => navigate('care')}
              className="bg-surface-container-high border border-outline-variant/40 rounded-xl p-3.5 space-y-3 cursor-pointer hover:border-tertiary/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-low border border-outline-variant/30 flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                      face_3
                    </span>
                  </div>
                  <div>
                    <h3 className="font-label-lg text-on-surface">ليلى</h3>
                    <p className="font-label-sm text-on-surface-variant">8 أشهر</p>
                  </div>
                </div>
                <span className="font-label-sm text-tertiary">
                  {laylaSleeping ? 'نائمة الآن' : 'مستيقظة'}
                </span>
              </div>
              <div className="space-y-2 pt-1 tabular-nums">
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      water_drop
                    </span>
                    رضاعة
                  </span>
                  <span className="text-on-surface font-semibold">{laylaFeedings} مرات • منذ 3 ساعات</span>
                </div>
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-tertiary">
                      bedtime
                    </span>
                    نوم
                  </span>
                  <span className="text-on-surface font-semibold">12 ساعة</span>
                </div>
                <div className="flex items-center justify-between font-body-sm">
                  <span className="flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      baby_changing_station
                    </span>
                    حفاضات
                  </span>
                  <span className="text-on-surface font-semibold">{laylaDiapers} تغييرات</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Card: الميزانية والمواعيد */}
        <section
          aria-labelledby="budget-title"
          className="md:col-span-5 bg-surface-container border border-outline-variant/40 rounded-xl p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-[22px]">
                account_balance_wallet
              </span>
              <h2 className="font-headline-sm text-on-surface" id="budget-title">
                الميزانية والمواعيد
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('budget')}
              className="font-label-sm text-primary hover:underline cursor-pointer"
            >
              التفاصيل
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 bg-surface-container-high border border-outline-variant/40 rounded-xl p-3 tabular-nums">
            <div className="space-y-1.5 min-w-0">
              <div>
                <p className="font-label-sm text-on-surface-variant">الرصيد المتبقي</p>
                <p
                  className={`font-headline-md font-bold ${
                    remainingBalance <= 0 ? 'text-error' : 'text-tertiary'
                  }`}
                >
                  {remainingBalance.toLocaleString('en-US')}{' '}
                  <span className="font-label-sm text-on-surface-variant">ج.م</span>
                </p>
              </div>
              <div className="flex items-center gap-3 font-body-sm text-on-surface-variant flex-wrap">
                <span>
                  المستلم:{' '}
                  <strong className="text-on-surface">{totalIncome.toLocaleString('en-US')}</strong>
                </span>
                <span>
                  المصروف:{' '}
                  <strong className="text-primary">{totalExpenses.toLocaleString('en-US')}</strong>
                </span>
              </div>
            </div>
            <CircularBudgetRing
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              size={92}
              strokeWidth={8}
            />
          </div>

          {/* Progress Bar */}
          <div className="space-y-1 tabular-nums">
            <div className="flex justify-between font-label-sm">
              <span className="text-on-surface-variant">نسبة الصرف الشهري</span>
              <span className="text-primary font-semibold">{spendPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  spendPercent >= 85 ? 'bg-error' : 'bg-primary-container'
                }`}
                style={{ width: `${spendPercent}%` }}
              />
            </div>
          </div>

          {/* Smart Expense Natural-Language Bar */}
          <SmartExpenseInput compact />

          {/* Gifts & Appointments */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 tabular-nums">
            <button
              type="button"
              onClick={() => navigate('budget')}
              className="flex items-center gap-2.5 bg-surface-container-high border border-outline-variant/40 hover:border-primary/50 rounded-xl p-2.5 text-right transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-[20px]">redeem</span>
              <div>
                <p className="font-label-sm text-on-surface-variant">الهدايا</p>
                <p className="font-label-lg text-on-surface">
                  {totalGifts.toLocaleString('en-US')} ج.م
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => navigate('medical')}
              className="flex items-center gap-2.5 bg-surface-container-high border border-outline-variant/40 hover:border-tertiary/50 rounded-xl p-2.5 text-right transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-tertiary text-[20px]">event</span>
              <div>
                <p className="font-label-sm text-on-surface-variant">المواعيد القادمة</p>
                <p className="font-label-lg text-on-surface">
                  {upcomingAppointments.length} موعد
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Card: احتياجات عاجلة */}
        <section
          aria-labelledby="urgent-title"
          className="md:col-span-12 bg-surface-container border border-outline-variant/40 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-error text-[22px]">
                priority_high
              </span>
              <h2 className="font-headline-sm text-on-surface" id="urgent-title">
                احتياجات عاجلة
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('notifications')}
              className="font-label-sm text-error hover:underline cursor-pointer"
            >
              {lowStockItems.length + upcomingVaccinations.length + upcomingAppointments.length > 0
                ? 'عرض مركز التنبيهات'
                : 'لا توجد تنبيهات'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Inventory Alert */}
            <button
              type="button"
              onClick={() => navigate('budget')}
              className="flex items-center justify-between bg-surface-container-high border border-outline-variant/40 hover:border-error/50 rounded-xl p-3 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-error-container/40 text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">inventory_2</span>
                </div>
                <div>
                  <h3 className="font-label-lg text-on-surface">
                    {lowStockItems[0]?.name ?? 'حليب أطفال (مرحلة 1)'}
                  </h3>
                  <p className="font-body-sm text-on-surface-variant">
                    {lowStockItems[0]
                      ? `المخزون منخفض • متبقي ${lowStockItems[0].quantity} ${lowStockItems[0].unit}`
                      : 'المخزون مستقر حالياً'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                chevron_left
              </span>
            </button>

            {/* Vaccination Alert */}
            <button
              type="button"
              onClick={() => navigate('medical')}
              className="flex items-center justify-between bg-surface-container-high border border-outline-variant/40 hover:border-primary/50 rounded-xl p-3 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">vaccines</span>
                </div>
                <div>
                  <h3 className="font-label-lg text-on-surface">
                    {upcomingVaccinations[0]?.title ?? 'تطعيم 9 أشهر - آدم وليلى'}
                  </h3>
                  <p className="font-body-sm text-on-surface-variant">
                    موعد قادم • {upcomingVaccinations[0]?.dueText ?? 'بعد 4 أيام'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                chevron_left
              </span>
            </button>

            {/* Appointment Alert */}
            <button
              type="button"
              onClick={() => navigate('medical')}
              className="flex items-center justify-between bg-surface-container-high border border-outline-variant/40 hover:border-tertiary/50 rounded-xl p-3 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-tertiary-container/20 text-tertiary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                </div>
                <div>
                  <h3 className="font-label-lg text-on-surface">
                    {upcomingAppointments[0]?.title ?? 'مراجعة طب الأطفال'}
                  </h3>
                  <p className="font-body-sm text-on-surface-variant">
                    {upcomingAppointments[0]
                      ? `${upcomingAppointments[0].date} • ${upcomingAppointments[0].time}`
                      : 'لا توجد مواعيد قريبة'}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">
                chevron_left
              </span>
            </button>
          </div>
        </section>

        {/* Card: مهام اليوم */}
        <section
          aria-labelledby="today-tasks-title"
          className="md:col-span-12 bg-surface-container border border-outline-variant/40 rounded-xl p-4 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-tertiary text-[22px]">
                checklist
              </span>
              <h2 className="font-headline-sm text-on-surface" id="today-tasks-title">
                مهام اليوم
              </h2>
            </div>
            <div className="flex items-center gap-3 tabular-nums">
              <span className="font-label-sm text-tertiary font-semibold">
                {completedTodosCount} من {todos.length} مكتملة
              </span>
              <button
                type="button"
                onClick={() => navigate('memories')}
                className="font-label-sm text-primary hover:underline cursor-pointer"
              >
                عرض الكل
              </button>
            </div>
          </div>

          <form onSubmit={handleAddTodayTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="أضف مهمة جديدة لليوم..."
              aria-label="أضف مهمة جديدة لليوم"
              className="flex-1 h-10 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 font-body-sm focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer shrink-0 active:scale-95 transition-all"
            >
              إضافة
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className={`flex items-center justify-between gap-2 p-3 rounded-xl bg-surface-container-high border border-outline-variant/40 transition-all ${
                  todo.completed ? 'opacity-65' : 'hover:border-primary/50'
                }`}
              >
                <label className="flex items-center gap-3 flex-1 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    className="w-5 h-5 rounded bg-surface-container-low border-outline-variant text-primary-container focus:ring-primary-container shrink-0"
                  />
                  <div className="min-w-0">
                    <span
                      className={`block font-label-lg text-on-surface truncate ${
                        todo.completed ? 'line-through text-on-surface-variant' : ''
                      }`}
                    >
                      {todo.title}
                    </span>
                    <span className="block font-body-sm text-on-surface-variant">
                      {todo.assignee} • {todo.dueTag}
                    </span>
                  </div>
                </label>
                <div className="flex items-center gap-1.5 shrink-0">
                  {todo.completed && (
                    <span className="material-symbols-outlined material-symbols-filled text-tertiary text-[18px]">
                      check_circle
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`حذف ${todo.title}`}
                    onClick={() => deleteTodo(todo.id)}
                    className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
