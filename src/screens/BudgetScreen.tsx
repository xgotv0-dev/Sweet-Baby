import React, { useState } from 'react';
import { CircularBudgetRing } from '../components/CircularBudgetRing';
import { SmartExpenseInput } from '../components/SmartExpenseInput';
import { useApp } from '../context/AppContext';
import { InventoryItem } from '../types';

type BudgetTab = 'summary' | 'inventory' | 'expenses' | 'gifts';

export const BudgetScreen: React.FC = () => {
  const {
    incomes,
    expenses,
    deleteExpense,
    inventory,
    updateInventoryQty,
    addInventoryItem,
    gifts,
    toggleGiftStatus,
    addGift,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<BudgetTab>('summary');
  const [unitFilter, setUnitFilter] = useState<string>('الكل');
  const [paymentFilter, setPaymentFilter] = useState<string>('الكل');
  const [categoryFilter, setCategoryFilter] = useState<string>('الكل');

  // Add Inventory Modal
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemBeneficiary, setNewItemBeneficiary] = useState('الأطفال');
  const [newItemUnit, setNewItemUnit] = useState<InventoryItem['unit']>('عبوة');
  const [newItemQty, setNewItemQty] = useState('2');

  // Add Gift Modal
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [giftBeneficiary, setGiftBeneficiary] = useState('الأطفال');
  const [giftPerson, setGiftPerson] = useState('');
  const [giftRelation, setGiftRelation] = useState('');
  const [giftAmount, setGiftAmount] = useState('');

  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const salaryTotal = incomes
    .filter((i) => i.type === 'راتب شهري')
    .reduce((sum, i) => sum + i.amount, 0);
  const loanTotal = incomes
    .filter((i) => i.type === 'سلفة من شخص')
    .reduce((sum, i) => sum + i.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBalance = totalIncome - totalExpenses;
  const spendPercent = totalIncome > 0 ? Math.min(100, Math.round((totalExpenses / totalIncome) * 100)) : 0;

  const fatherSpent = expenses
    .filter((e) => e.beneficiary === 'الأب')
    .reduce((s, e) => s + e.amount, 0);
  const motherSpent = expenses
    .filter((e) => e.beneficiary === 'الأم')
    .reduce((s, e) => s + e.amount, 0);
  const kidsSpent = expenses
    .filter((e) => e.beneficiary === 'الأطفال' || e.beneficiary === 'آدم' || e.beneficiary === 'ليلى')
    .reduce((s, e) => s + e.amount, 0);
  const homeSpent = expenses
    .filter((e) => e.beneficiary === 'البيت')
    .reduce((s, e) => s + e.amount, 0);

  const safeDiv = (val: number) =>
    totalExpenses > 0 ? Math.min(100, Math.round((val / totalExpenses) * 100)) : 0;

  const filteredInventory = inventory.filter((item) =>
    unitFilter === 'الكل' ? true : item.unit === unitFilter
  );

  const uniqueCategories = ['الكل', ...Array.from(new Set(expenses.map((e) => e.category)))];

  const filteredExpenses = expenses.filter((exp) => {
    const matchPayment = paymentFilter === 'الكل' ? true : exp.paymentMethod === paymentFilter;
    const matchCategory = categoryFilter === 'الكل' ? true : exp.category === categoryFilter;
    return matchPayment && matchCategory;
  });

  const handleSaveInventoryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    addInventoryItem({
      name: newItemName.trim(),
      beneficiary: newItemBeneficiary,
      unit: newItemUnit,
      quantity: Math.max(0, Number(newItemQty) || 1),
      lowThreshold: 1,
    });
    setNewItemName('');
    setNewItemQty('2');
    setInvModalOpen(false);
  };

  const handleSaveGift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftPerson.trim() || !giftAmount) return;
    addGift({
      beneficiary: giftBeneficiary,
      personName: giftPerson.trim(),
      relation: giftRelation.trim() || 'قريب',
      amount: Number(giftAmount) || 0,
      status: 'تم الاستلام',
    });
    setGiftPerson('');
    setGiftRelation('');
    setGiftAmount('');
    setGiftModalOpen(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 pt-5 pb-28 md:pb-12 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline-md md:font-headline-lg text-on-surface">
            الميزانية والمخزون الشاملة
          </h1>
          <p className="font-body-md text-on-surface-variant mt-0.5">
            إدارة ذكية لميزانية الأسرة، المخزون المنزلي، والمصروفات والهدايا
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => navigate('transaction-form', { transactionMode: 'expense' })}
            className="h-10 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>تسجيل معاملة</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        aria-label="أقسام الميزانية والمخزون"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        role="tablist"
      >
        {[
          { id: 'summary' as const, label: 'الملخص', icon: 'dashboard' },
          { id: 'inventory' as const, label: 'المخزون الذكي', icon: 'inventory_2' },
          { id: 'expenses' as const, label: 'المصروفات الشهرية', icon: 'receipt_long' },
          { id: 'gifts' as const, label: 'الهدايا', icon: 'featured_seasonal_and_gifts' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 h-10 px-4 rounded-xl font-label-lg transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SUMMARY */}
      {activeTab === 'summary' && (
        <section className="space-y-6">
          {/* Smart Quick Daily Expense Bar */}
          <div className="bg-surface-container border border-outline-variant/40 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  bolt
                </span>
                <h2 className="font-headline-sm text-on-surface">
                  إضافة مصروف يومي ذكي
                </h2>
              </div>
              <span className="font-label-sm text-on-surface-variant">
                استخراج المبلغ والتصنيف التلقائي وخصمه من الرصيد فوراً
              </span>
            </div>
            <SmartExpenseInput />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Total & Remaining Balance Card with Circular Ring */}
            <div className="lg:col-span-7 bg-surface-container border border-outline-variant/40 rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-lg">
                    <span className="material-symbols-outlined text-[20px] text-primary">
                      account_balance_wallet
                    </span>
                    <span>الرصيد المتبقي من الميزانية</span>
                  </div>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span
                      className={`font-headline-lg font-bold ${
                        remainingBalance <= 0 ? 'text-error' : 'text-tertiary'
                      }`}
                    >
                      {remainingBalance.toLocaleString('en-US')}
                    </span>
                    <span className="font-label-lg text-primary">ج.م</span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant tabular-nums">
                    إجمالي المستلم: {totalIncome.toLocaleString('en-US')} ج.م • تم صرف {spendPercent}%
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <CircularBudgetRing
                    totalIncome={totalIncome}
                    totalExpenses={totalExpenses}
                    size={104}
                    strokeWidth={9}
                  />
                  <button
                    type="button"
                    onClick={() => navigate('transaction-form', { transactionMode: 'income' })}
                    className="h-11 px-4 rounded-xl bg-primary-container hover:bg-primary text-on-primary-fixed font-label-md font-bold flex items-center gap-1.5 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
                  >
                    <span className="material-symbols-outlined text-[19px]">add_circle</span>
                    <span>إضافة رصيد</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-outline-variant/30 tabular-nums">
                <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">payments</span>
                  </div>
                  <div>
                    <span className="block font-label-sm text-on-surface-variant">راتب شهري</span>
                    <span className="font-headline-sm text-on-surface">
                      {salaryTotal.toLocaleString('en-US')}{' '}
                      <span className="font-label-sm text-on-surface-variant">ج.م</span>
                    </span>
                  </div>
                </div>
                <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">handshake</span>
                  </div>
                  <div>
                    <span className="block font-label-sm text-on-surface-variant">
                      سلفة من شخص
                    </span>
                    <span className="font-headline-sm text-on-surface">
                      {loanTotal.toLocaleString('en-US')}{' '}
                      <span className="font-label-sm text-on-surface-variant">ج.م</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Expenses per Beneficiary */}
            <div className="lg:col-span-5 bg-surface-container border border-outline-variant/40 rounded-xl p-5 flex flex-col justify-between tabular-nums">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-headline-sm text-on-surface">إجمالي المصروفات لكل مستفيد</h2>
                <span className="font-label-md text-primary font-bold">
                  {totalExpenses.toLocaleString('en-US')} ج.م
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'الأب', amount: fatherSpent, icon: 'person', barClass: 'bg-primary-container', iconClass: 'text-primary' },
                  { label: 'الأم', amount: motherSpent, icon: 'face_3', barClass: 'bg-primary-container', iconClass: 'text-primary' },
                  { label: 'الأطفال', amount: kidsSpent, icon: 'child_care', barClass: 'bg-tertiary', iconClass: 'text-tertiary' },
                  { label: 'البيت', amount: homeSpent, icon: 'home', barClass: 'bg-secondary', iconClass: 'text-secondary' },
                ].map((b) => (
                  <div
                    key={b.label}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-on-surface">{b.label}</span>
                      <span className={`material-symbols-outlined text-[18px] ${b.iconClass}`}>
                        {b.icon}
                      </span>
                    </div>
                    <p className="font-headline-sm text-on-surface mt-1">
                      {b.amount.toLocaleString('en-US')}{' '}
                      <span className="font-label-sm text-on-surface-variant">ج.م</span>
                    </p>
                    <div className="w-full h-1.5 bg-surface-container-high rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full ${b.barClass} rounded-full transition-all duration-300`}
                        style={{ width: `${safeDiv(b.amount)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Smart Inventory Summary */}
          <div className="bg-surface-container border border-outline-variant/40 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">inventory_2</span>
                <h2 className="font-headline-sm text-on-surface">ملخص المخزون الذكي</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="font-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>عرض الكل</span>
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 tabular-nums">
              {inventory.slice(0, 3).map((item) => {
                const isLow = item.quantity <= item.lowThreshold;
                return (
                  <div
                    key={item.id}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-label-sm text-primary">{item.beneficiary}</span>
                      <h3 className="font-label-lg text-on-surface mt-0.5">{item.name}</h3>
                      <p className="font-body-sm text-on-surface-variant mt-0.5">
                        نوع الوحدة: <span className="text-on-surface">{item.unit}</span>
                      </p>
                    </div>
                    <div className="text-left">
                      <span
                        className={`font-headline-sm ${isLow ? 'text-error' : 'text-primary'}`}
                      >
                        {item.quantity}
                      </span>
                      <span
                        className={`block font-label-sm ${
                          isLow ? 'text-error' : 'text-on-surface-variant'
                        }`}
                      >
                        {isLow ? 'أوشك على النفاد' : 'متبقي'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Bento Row: Expenses Summary + Gifts Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-surface-container border border-outline-variant/40 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">receipt_long</span>
                  <h2 className="font-headline-sm text-on-surface">ملخص المصروفات</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('expenses')}
                  className="font-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>التفاصيل</span>
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                </button>
              </div>

              <div className="space-y-3">
                {expenses.slice(0, 3).map((exp) => (
                  <div
                    key={exp.id}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined">
                          {exp.beneficiary === 'الأطفال' || exp.beneficiary === 'آدم' || exp.beneficiary === 'ليلى'
                            ? 'child_care'
                            : exp.beneficiary === 'البيت'
                            ? 'shopping_cart'
                            : 'payments'}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-label-lg text-on-surface">{exp.title}</h3>
                          <span className="font-label-sm text-tertiary">· {exp.category}</span>
                          <span className="font-label-sm text-primary">· {exp.classification}</span>
                        </div>
                        <p className="font-body-sm text-on-surface-variant mt-0.5">
                          المستفيد: <span className="text-on-surface">{exp.beneficiary}</span> •
                          المتجر: <span className="text-on-surface">{exp.store}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 tabular-nums">
                      <span className="font-headline-sm text-on-surface">
                        {exp.amount.toLocaleString('en-US')} ج.م
                      </span>
                      <span className="font-label-sm text-tertiary">{exp.paymentMethod}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-surface-container border border-outline-variant/40 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">
                    featured_seasonal_and_gifts
                  </span>
                  <h2 className="font-headline-sm text-on-surface">ملخص الهدايا</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('gifts')}
                  className="font-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>عرض الكل</span>
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                </button>
              </div>

              <div className="space-y-3 tabular-nums">
                {gifts.slice(0, 2).map((g) => (
                  <div
                    key={g.id}
                    className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-on-surface">{g.beneficiary}</span>
                      <span
                        className={`font-label-sm font-bold ${
                          g.status === 'تم الاستلام' ? 'text-tertiary' : 'text-on-surface-variant'
                        }`}
                      >
                        {g.status}
                      </span>
                    </div>
                    <p className="font-body-sm text-on-surface-variant mt-1">
                      من: <span className="text-on-surface">{g.personName}</span> (الصلة:{' '}
                      <span className="text-on-surface">{g.relation}</span>)
                    </p>
                    <div className="mt-2 flex items-center justify-between pt-2 border-t border-outline-variant/30">
                      <span className="font-label-sm text-on-surface-variant">القيمة</span>
                      <span className="font-headline-sm text-primary">
                        {g.amount.toLocaleString('en-US')} ج.م
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: SMART INVENTORY */}
      {activeTab === 'inventory' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {['الكل', 'عبوة', 'كيس', 'قطعة', 'علبة', 'لتر'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitFilter(u)}
                  className={`h-8 px-3 rounded-lg font-label-md cursor-pointer transition-colors ${
                    unitFilter === u
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setInvModalOpen(true)}
              className="h-10 px-4 rounded-xl bg-surface-container border border-outline-variant/40 text-primary font-label-lg flex items-center gap-1.5 cursor-pointer hover:border-primary/60"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>إضافة صنف</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 tabular-nums">
            {filteredInventory.map((item) => {
              const isLow = item.quantity <= item.lowThreshold;
              return (
                <div
                  key={item.id}
                  className="bg-surface-container border border-outline-variant/40 rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-label-sm text-primary">{item.beneficiary}</span>
                      <span className="font-label-sm text-on-surface-variant">{item.unit}</span>
                    </div>
                    <h3 className="font-headline-sm text-on-surface">{item.name}</h3>
                    <p
                      className={`font-body-sm mt-1 ${
                        isLow ? 'text-error font-semibold' : 'text-on-surface-variant'
                      }`}
                    >
                      الكمية المتاحة: {item.quantity} {item.unit}{' '}
                      {isLow ? '(أوشك على النفاد)' : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant/30">
                    <button
                      type="button"
                      aria-label="إنقاص"
                      onClick={() => updateInventoryQty(item.id, -1)}
                      className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant/40 text-on-surface flex items-center justify-center cursor-pointer hover:border-primary"
                    >
                      <span className="material-symbols-outlined text-[18px]">remove</span>
                    </button>
                    <button
                      type="button"
                      aria-label="زيادة"
                      onClick={() => updateInventoryQty(item.id, 1)}
                      className="w-9 h-9 rounded-lg bg-primary-container text-on-primary-fixed flex items-center justify-center cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: MONTHLY EXPENSES */}
      {activeTab === 'expenses' && (
        <section className="space-y-4">
          <div className="bg-surface-container border border-outline-variant/40 rounded-xl p-4">
            <SmartExpenseInput />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {['الكل', 'نقد', 'تحويل إنستا', 'تحويل محفظة'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentFilter(method)}
                  className={`h-8 px-3 rounded-lg font-label-md cursor-pointer transition-colors ${
                    paymentFilter === method
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant'
                  }`}
                >
                  {method}
                </button>
              ))}
              {uniqueCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`h-8 px-3 rounded-lg font-label-sm cursor-pointer transition-colors ${
                    categoryFilter === cat
                      ? 'bg-tertiary-container/25 border border-tertiary/50 text-tertiary font-bold'
                      : 'bg-surface-container-low border border-outline-variant/30 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('transaction-form', { transactionMode: 'expense' })}
              className="h-10 px-4 rounded-xl bg-surface-container border border-outline-variant/40 text-primary font-label-lg flex items-center gap-1.5 cursor-pointer hover:border-primary/60"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>تسجيل مصروف</span>
            </button>
          </div>

          <div className="bg-surface-container border border-outline-variant/40 rounded-xl p-4 space-y-3">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-label-lg text-on-surface">{exp.title}</h3>
                    <span className="font-label-sm text-tertiary">· {exp.category}</span>
                    <span className="font-label-sm text-primary">· {exp.classification}</span>
                  </div>
                  <p className="font-body-sm text-on-surface-variant mt-1">
                    المستفيد: {exp.beneficiary} • المتجر: {exp.store} • {exp.date}
                  </p>
                </div>
                <div className="flex items-center gap-3 justify-between sm:justify-end tabular-nums">
                  <div className="flex sm:flex-col items-center sm:items-end gap-1">
                    <span className="font-headline-sm text-on-surface">
                      {exp.amount.toLocaleString('en-US')} ج.م
                    </span>
                    <span className="font-label-sm text-tertiary">{exp.paymentMethod}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={`حذف ${exp.title}`}
                    onClick={() => deleteExpense(exp.id)}
                    className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: GIFTS */}
      {activeTab === 'gifts' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-on-surface">سجل الهدايا والنقوط</h2>
            <button
              type="button"
              onClick={() => setGiftModalOpen(true)}
              className="h-10 px-4 rounded-xl bg-surface-container border border-outline-variant/40 text-primary font-label-lg flex items-center gap-1.5 cursor-pointer hover:border-primary/60"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>إضافة هدية</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
            {gifts.map((g) => (
              <div
                key={g.id}
                className="bg-surface-container border border-outline-variant/40 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-label-lg text-on-surface">المستفيد: {g.beneficiary}</span>
                  <button
                    type="button"
                    onClick={() => toggleGiftStatus(g.id)}
                    className={`px-2.5 py-0.5 rounded-lg font-label-sm font-bold cursor-pointer ${
                      g.status === 'تم الاستلام'
                        ? 'bg-tertiary-container text-on-tertiary-container'
                        : 'bg-surface-container-high border border-outline-variant/40 text-on-surface-variant'
                    }`}
                  >
                    {g.status}
                  </button>
                </div>
                <p className="font-body-md text-on-surface-variant">
                  الشخص: <span className="text-on-surface">{g.personName}</span> • الصلة:{' '}
                  <span className="text-on-surface">{g.relation}</span>
                </p>
                <div className="mt-3 pt-3 border-t border-outline-variant/30 flex items-center justify-between">
                  <span className="font-label-sm text-on-surface-variant">القيمة</span>
                  <span className="font-headline-sm text-primary">
                    {g.amount.toLocaleString('en-US')} ج.م
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal: Add Inventory Item */}
      {invModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
          onClick={() => setInvModalOpen(false)}
        >
          <form
            onSubmit={handleSaveInventoryItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-high border border-outline-variant/40 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">إضافة صنف للمخزون</h3>
              <button
                type="button"
                onClick={() => setInvModalOpen(false)}
                className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                required
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="اسم الصنف (مثال: حفاضات مقاس 4)"
                className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newItemBeneficiary}
                  onChange={(e) => setNewItemBeneficiary(e.target.value)}
                  className="h-11 px-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                >
                  <option value="الأطفال">الأطفال</option>
                  <option value="البيت">البيت</option>
                  <option value="الأب">الأب</option>
                  <option value="الأم">الأم</option>
                </select>
                <select
                  value={newItemUnit}
                  onChange={(e) => setNewItemUnit(e.target.value as InventoryItem['unit'])}
                  className="h-11 px-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                >
                  <option value="عبوة">عبوة</option>
                  <option value="كيس">كيس</option>
                  <option value="قطعة">قطعة</option>
                  <option value="علبة">علبة</option>
                  <option value="لتر">لتر</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold cursor-pointer"
            >
              حفظ الصنف
            </button>
          </form>
        </div>
      )}

      {/* Modal: Add Gift */}
      {giftModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
          onClick={() => setGiftModalOpen(false)}
        >
          <form
            onSubmit={handleSaveGift}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-high border border-outline-variant/40 rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">إضافة هدية / نقوط</h3>
              <button
                type="button"
                onClick={() => setGiftModalOpen(false)}
                className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <select
                value={giftBeneficiary}
                onChange={(e) => setGiftBeneficiary(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
              >
                <option value="الأطفال">الأطفال</option>
                <option value="آدم">آدم</option>
                <option value="ليلى">ليلى</option>
                <option value="الأم">الأم</option>
              </select>
              <input
                type="text"
                required
                value={giftPerson}
                onChange={(e) => setGiftPerson(e.target.value)}
                placeholder="اسم الشخص المهدي"
                className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={giftRelation}
                  onChange={(e) => setGiftRelation(e.target.value)}
                  placeholder="الصلة (مثال: العم)"
                  className="h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface"
                />
                <input
                  type="number"
                  required
                  value={giftAmount}
                  onChange={(e) => setGiftAmount(e.target.value)}
                  placeholder="القيمة (ج.م)"
                  className="h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold cursor-pointer"
            >
              حفظ الهدية
            </button>
          </form>
        </div>
      )}
    </main>
  );
};
