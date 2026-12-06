import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BeneficiaryKey, ExpenseItem } from '../types';
import {
  classifyExpenseCategory,
  EXPENSE_CATEGORIES,
  parseSmartExpense,
} from '../utils/smartExpenseParser';

export const TransactionFormScreen: React.FC = () => {
  const { goBack, transactionInitialMode, addExpense, addIncome, showToast } = useApp();

  const [mode, setMode] = useState<'expense' | 'income'>(transactionInitialMode);
  const [smartInput, setSmartInput] = useState('');
  const [amount, setAmount] = useState('');
  const [incomeType, setIncomeType] = useState<'راتب شهري' | 'سلفة من شخص'>('راتب شهري');
  const [beneficiary, setBeneficiary] = useState<BeneficiaryKey>('آدم');
  const [isAutoClassified, setIsAutoClassified] = useState(true);
  const [categories, setCategories] = useState<string[]>([...EXPENSE_CATEGORIES]);
  const [selectedCategory, setSelectedCategory] = useState<string>('مطاعم ومقاهي');
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatInput, setNewCatInput] = useState('');
  const [store, setStore] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ExpenseItem['paymentMethod']>('نقد');
  const [notes, setNotes] = useState('');

  const handleSmartExtract = () => {
    const parsed = parseSmartExpense(smartInput);
    if (!parsed) {
      showToast('يرجى كتابة الوصف والمبلغ مثل: غداء كشري 95 جنيه', 'error');
      return;
    }
    setAmount(String(parsed.amount));
    setStore(parsed.description);
    if (!categories.includes(parsed.category)) {
      setCategories((prev) => [parsed.category, ...prev]);
    }
    setSelectedCategory(parsed.category);
    if (parsed.beneficiary !== 'الأطفال') {
      setBeneficiary(parsed.beneficiary);
    }
    setIsAutoClassified(true);
    showToast(`تم استخراج ${parsed.amount} ج.م وتصنيفه ضمن (${parsed.category})`, 'tertiary');
  };

  const handleAddCategory = () => {
    const val = newCatInput.trim();
    if (!val) return;
    if (!categories.includes(val)) {
      setCategories((prev) => [...prev, val]);
    }
    setSelectedCategory(val);
    setNewCatInput('');
    setShowNewCat(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;

    if (mode === 'expense') {
      addExpense({
        title: store.trim() ? `${selectedCategory} - ${store.trim()}` : selectedCategory,
        beneficiary,
        category: selectedCategory,
        store: store.trim() || 'متجر عام',
        amount: numericAmount,
        paymentMethod,
        classification: isAutoClassified ? 'تصنيف تلقائي' : 'تصنيف يدوي',
        date: new Date().toISOString().slice(0, 10),
        notes: notes.trim() || undefined,
      });
    } else {
      addIncome({
        type: incomeType,
        amount: numericAmount,
        source: store.trim() || `${incomeType} (${beneficiary})`,
        date: new Date().toISOString().slice(0, 10),
        notes: notes.trim() || undefined,
      });
    }
    goBack();
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-start md:justify-center p-0 md:p-6">
      <main className="w-full max-w-xl bg-surface-container-low md:rounded-2xl md:border md:border-outline-variant/30 md:shadow-2xl min-h-screen md:min-h-0 flex flex-col overflow-hidden">
        {/* Task Header */}
        <header className="flex items-center justify-between px-5 py-4 bg-surface-container-low border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="إغلاق"
              onClick={goBack}
              className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-200 border border-outline-variant/25 cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <div>
              <h1 className="font-headline-sm text-on-surface">تسجيل معاملة مالية</h1>
              <p className="font-body-sm text-on-surface-variant">ميزانية الأسرة ورعاية الطفل</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm">
            <span className="material-symbols-outlined material-symbols-filled text-primary text-base">
              verified_user
            </span>
            <span>سجل آمن</span>
          </div>
        </header>

        {/* Top Segmented Tab Switcher */}
        <div className="px-5 py-4">
          <div
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/25"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'expense'}
              onClick={() => setMode('expense')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-label-lg transition-all duration-200 active:scale-95 cursor-pointer ${
                mode === 'expense'
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-lg">receipt_long</span>
              <span>إضافة مصروف</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'income'}
              onClick={() => setMode('income')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-label-lg transition-all duration-200 active:scale-95 cursor-pointer ${
                mode === 'income'
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-lg">account_balance_wallet</span>
              <span>إضافة رصيد مستلم</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 flex flex-col gap-5 px-5 pb-6 overflow-y-auto">
          {/* Smart Quick-Fill Input (Expense Mode) */}
          {mode === 'expense' && (
            <section className="bg-surface-container rounded-2xl p-4 border border-primary/30 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="smart-tx-input" className="font-label-md text-primary font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                  <span>تحليل مصروف يومي سريع</span>
                </label>
                <span className="font-label-sm text-on-surface-variant">يستخرج المبلغ والفئة تلقائياً</span>
              </div>
              <div className="flex gap-2">
                <input
                  id="smart-tx-input"
                  type="text"
                  value={smartInput}
                  onChange={(e) => setSmartInput(e.target.value)}
                  placeholder="مثال: غداء كشري 95 جنيه"
                  className="flex-1 h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/50 font-body-md focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSmartExtract}
                  className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer shrink-0 active:scale-95 transition-all"
                >
                  استخراج
                </button>
              </div>
            </section>
          )}

          {/* Prominent Amount Input */}
          <section className="bg-surface-container rounded-2xl p-5 border border-outline-variant/30 flex flex-col items-center justify-center gap-2 focus-within:border-primary transition-colors duration-200">
            <label className="font-label-md text-on-surface-variant" htmlFor="amount-input">
              المبلغ
            </label>
            <div className="flex items-baseline justify-center gap-2 w-full">
              <input
                id="amount-input"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-44 bg-transparent border-0 text-center font-headline-lg text-primary placeholder:text-on-surface-variant/40 focus:ring-0 focus:outline-none p-0 tabular-nums"
              />
              <span className="font-title-md text-on-surface-variant">ج.م</span>
            </div>

            {mode === 'income' && (
              <div className="w-full pt-3 mt-1 border-t border-outline-variant/20 flex items-center justify-center gap-2">
                <span className="font-label-sm text-on-surface-variant">نوع الرصيد:</span>
                {(['راتب شهري', 'سلفة من شخص'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIncomeType(t)}
                    className={`px-3 py-1 rounded-lg font-label-md border transition-all cursor-pointer ${
                      incomeType === t
                        ? 'bg-tertiary-container/20 text-tertiary border-tertiary/40 font-bold'
                        : 'bg-surface-container-high text-on-surface-variant border-outline-variant/25'
                    }`}
                  >
                    {t === 'راتب شهري' ? 'راتب' : 'سلفة'}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Beneficiary Selection */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-label-lg text-on-surface">
                {mode === 'expense' ? 'المستفيد' : 'المستلم / المصدر'}
              </label>
              <span className="font-label-sm text-on-surface-variant">اختر فرداً أو المنزل</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { name: 'آدم', icon: 'child_care' },
                  { name: 'ليلى', icon: 'child_care' },
                  { name: 'الأب', icon: 'person' },
                  { name: 'الأم', icon: 'person' },
                  { name: 'البيت', icon: 'home' },
                ] as const
              ).map((b) => {
                const active = beneficiary === b.name;
                return (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => setBeneficiary(b.name)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-label-lg border transition-all duration-200 active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-primary-container text-on-primary-fixed border-primary-container font-bold'
                        : 'bg-surface-container text-on-surface-variant border-outline-variant/25 hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-base ${
                        active ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {b.icon}
                    </span>
                    <span>{b.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Category (Expense only) */}
          {mode === 'expense' && (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-label-lg text-on-surface" htmlFor="category-select">
                  نوع المصروف
                </label>
                <button
                  type="button"
                  onClick={() => setIsAutoClassified((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border font-label-sm transition-all active:scale-95 cursor-pointer ${
                    isAutoClassified
                      ? 'bg-tertiary-container/15 text-tertiary border-tertiary/30'
                      : 'bg-surface-container-high text-on-surface-variant border-outline-variant/30'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {isAutoClassified ? 'auto_awesome' : 'edit'}
                  </span>
                  <span>{isAutoClassified ? 'تصنيف تلقائي ذكي' : 'تصنيف يدوي'}</span>
                </button>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                    category
                  </span>
                  <select
                    id="category-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full h-12 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-md text-on-surface focus:border-primary focus:ring-0 transition-colors"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewCat((prev) => !prev)}
                  className="h-12 px-3.5 rounded-xl bg-surface-container border border-outline-variant/30 text-primary hover:bg-surface-container-high flex items-center gap-1 font-label-md transition-all active:scale-95 shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">add</span>
                  <span className="hidden sm:inline">قسم جديد</span>
                </button>
              </div>

              {showNewCat && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newCatInput}
                    onChange={(e) => setNewCatInput(e.target.value)}
                    placeholder="اكتب اسم القسم الجديد..."
                    className="flex-1 h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold active:scale-95 transition-all cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Store / Source */}
          <section className="flex flex-col gap-2">
            <label className="font-label-lg text-on-surface" htmlFor="store-input">
              {mode === 'expense' ? 'المتجر / الجهة' : 'اسم المصدر / الشخص'}
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                storefront
              </span>
              <input
                id="store-input"
                type="text"
                value={store}
                onChange={(e) => {
                  const val = e.target.value;
                  setStore(val);
                  if (mode === 'expense' && isAutoClassified && val.trim().length >= 2) {
                    const guessed = classifyExpenseCategory(val);
                    setSelectedCategory(guessed);
                  }
                }}
                placeholder={
                  mode === 'expense'
                    ? 'مثال: غداء كشري، صيدلية العزبي، كارفور...'
                    : 'مثال: جهة العمل أو اسم الشخص'
                }
                className="w-full h-12 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-0 transition-colors"
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="flex flex-col gap-2.5">
            <label className="font-label-lg text-on-surface">طريقة الدفع</label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { label: 'نقد' as const, icon: 'payments' },
                  { label: 'تحويل إنستا' as const, icon: 'account_balance' },
                  { label: 'تحويل محفظة' as const, icon: 'account_balance_wallet' },
                ]
              ).map((pm) => {
                const active = paymentMethod === pm.label;
                return (
                  <button
                    key={pm.label}
                    type="button"
                    onClick={() => setPaymentMethod(pm.label)}
                    className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border font-label-md transition-all duration-200 active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-surface-container-high border-primary text-primary font-bold'
                        : 'bg-surface-container border-outline-variant/25 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">{pm.icon}</span>
                    <span>{pm.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Notes */}
          <section className="flex flex-col gap-2">
            <label className="font-label-lg text-on-surface" htmlFor="notes-input">
              الملاحظات
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-on-surface-variant pointer-events-none">
                notes
              </span>
              <textarea
                id="notes-input"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أضف تفاصيل إضافية (اختياري)..."
                className="w-full py-3 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-0 transition-colors resize-none"
              />
            </div>
          </section>

          {/* Save Button */}
          <div className="pt-2 mt-auto">
            <button
              type="submit"
              className="w-full min-h-[48px] py-3.5 px-6 rounded-xl bg-primary-container text-on-primary-fixed font-title-md font-bold flex items-center justify-center gap-2 shadow-lg hover:brightness-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined material-symbols-filled">
                check_circle
              </span>
              <span>{mode === 'expense' ? 'حفظ المصروف' : 'حفظ الرصيد المستلم'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
