import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BeneficiaryKey, FamilyMember } from '../types';

type SettingsTab = 'family' | 'appearance' | 'export';
type RoleFilter = 'الكل' | 'أب' | 'أم' | 'طفل' | 'توأم' | 'البيت';

const ROLE_OPTIONS: { role: 'أب' | 'أم' | 'طفل' | 'توأم' | 'البيت'; short: BeneficiaryKey; icon: string }[] = [
  { role: 'أب', short: 'الأب', icon: 'face_6' },
  { role: 'أم', short: 'الأم', icon: 'face_3' },
  { role: 'طفل', short: 'آدم', icon: 'child_care' },
  { role: 'توأم', short: 'ليلى', icon: 'stroller' },
  { role: 'البيت', short: 'البيت', icon: 'home_work' },
];

export const SettingsScreen: React.FC = () => {
  const {
    members,
    addMember,
    updateMember,
    settings,
    setTheme,
    updateSettings,
    requestBrowserNotifications,
    triggerCloudSync,
    exportCsvReport,
    navigate,
    goBack,
    inventory,
    expenses,
    incomes,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>('family');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('الكل');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newRole, setNewRole] = useState<'أب' | 'أم' | 'طفل' | 'توأم' | 'البيت'>('طفل');
  const [newName, setNewName] = useState('');
  const [newNote, setNewNote] = useState('');

  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editMetric1, setEditMetric1] = useState('');
  const [editMetric2, setEditMetric2] = useState('');

  const filteredMembers = members.filter((m) =>
    roleFilter === 'الكل' ? true : m.role === roleFilter
  );

  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const withinBudget = totalExpenses <= totalIncome;

  const openEditModal = (member: FamilyMember) => {
    setEditingMember(member);
    setEditName(member.name);
    setEditSubtitle(member.subtitle);
    setEditMetric1(member.metric1Value);
    setEditMetric2(member.metric2Value);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !editName.trim()) return;
    updateMember(editingMember.id, {
      name: editName.trim(),
      subtitle: editSubtitle.trim() || editingMember.subtitle,
      metric1Value: editMetric1.trim() || editingMember.metric1Value,
      metric2Value: editMetric2.trim() || editingMember.metric2Value,
    });
    setEditingMember(null);
  };

  const handleSaveNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const roleMeta = ROLE_OPTIONS.find((r) => r.role === newRole) ?? ROLE_OPTIONS[2];
    addMember({
      name: newName.trim(),
      role: newRole,
      shortName: roleMeta.short,
      subtitle: newNote.trim() || `عضو مسجل (${newRole})`,
      statusLabel: newRole,
      icon: roleMeta.icon,
      accentColor: newRole === 'أب' || newRole === 'توأم' ? 'secondary' : 'primary',
      metric1Label: newRole === 'طفل' || newRole === 'توأم' ? 'الحالة' : 'الصلاحية',
      metric1Value: newRole === 'طفل' || newRole === 'توأم' ? 'ملف نشط' : 'رعاية ومتابعة',
      metric2Label: 'المزامنة',
      metric2Value: 'مفعّلة',
    });
    setNewName('');
    setNewNote('');
    setShowAddModal(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 pt-5 pb-16 space-y-6">
      {/* Header Summary Card */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="رجوع"
              onClick={goBack}
              className="w-9 h-9 rounded-xl bg-surface-container border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:border-primary/50 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </button>
            <span className="material-symbols-outlined material-symbols-filled text-primary">
              manage_accounts
            </span>
            <h1 className="font-headline-md text-on-surface">ملف العائلة والإعدادات الشاملة</h1>
          </div>
          <p className="font-body-md text-on-surface-variant">
            إدارة أفراد الأسرة، تخصيص المظهر الليلي والنهاري، ونسخ السجلات الطبية والمالية احتياطياً.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="px-3.5 py-2 rounded-xl bg-surface-container border border-tertiary/30 flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-[18px]">
              {settings.cloudSyncEnabled ? 'cloud_done' : 'cloud_off'}
            </span>
            <span className="font-label-md text-tertiary">
              {settings.cloudSyncEnabled ? 'متصل بالسحابة' : 'مزامنة متوقفة'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold flex items-center gap-2 hover:bg-primary active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            <span>إضافة شخص جديد</span>
          </button>
        </div>
      </section>

      {/* 3-Tab Navigation */}
      <nav
        aria-label="تبويبات الإعدادات"
        className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-1.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5"
      >
        <button
          type="button"
          onClick={() => setActiveTab('family')}
          className={`h-12 rounded-xl px-4 flex items-center justify-center gap-2 font-label-lg transition-all duration-200 cursor-pointer ${
            activeTab === 'family'
              ? 'bg-primary-container text-on-primary-fixed font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined ${
              activeTab === 'family' ? 'material-symbols-filled' : ''
            }`}
          >
            family_restroom
          </span>
          <span>ملف العائلة والأشخاص</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('appearance')}
          className={`h-12 rounded-xl px-4 flex items-center justify-center gap-2 font-label-lg transition-all duration-200 cursor-pointer ${
            activeTab === 'appearance'
              ? 'bg-primary-container text-on-primary-fixed font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined ${
              activeTab === 'appearance' ? 'material-symbols-filled' : ''
            }`}
          >
            palette
          </span>
          <span>المظهر والإعدادات</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('export')}
          className={`h-12 rounded-xl px-4 flex items-center justify-center gap-2 font-label-lg transition-all duration-200 cursor-pointer ${
            activeTab === 'export'
              ? 'bg-primary-container text-on-primary-fixed font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined ${
              activeTab === 'export' ? 'material-symbols-filled' : ''
            }`}
          >
            cloud_sync
          </span>
          <span>تصدير الملفات والمزامنة</span>
        </button>
      </nav>

      {/* TAB 1: Family Members */}
      {activeTab === 'family' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label-md text-on-surface-variant ml-2">تصنيف الأفراد:</span>
            {(['الكل', 'أب', 'أم', 'طفل', 'توأم', 'البيت'] as RoleFilter[]).map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`h-8 px-3 rounded-lg font-label-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container border border-outline-variant/40 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {role === 'الكل' ? `الكل (${members.length})` : role}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((member) => {
              const isHome = member.role === 'البيت';
              const iconColorClass =
                member.accentColor === 'secondary' ? 'text-secondary' : 'text-primary';
              return (
                <article
                  key={member.id}
                  className={`bg-surface-container border rounded-2xl p-4 flex flex-col justify-between gap-4 ${
                    member.isPrimaryCaregiver
                      ? 'border-primary/50'
                      : 'border-outline-variant/40'
                  } ${isHome ? 'md:col-span-2 lg:col-span-2' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center shrink-0 ${iconColorClass}`}
                      >
                        <span className="material-symbols-outlined material-symbols-filled">
                          {member.icon}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-headline-sm text-on-surface">{member.name}</h2>
                          <span
                            className={`font-label-sm font-semibold ${
                              member.accentColor === 'secondary'
                                ? 'text-secondary'
                                : isHome
                                ? 'text-on-surface-variant'
                                : 'text-primary'
                            }`}
                          >
                            · {member.statusLabel}
                          </span>
                        </div>
                        <p className="font-body-sm text-on-surface-variant mt-0.5">
                          {member.subtitle}
                        </p>
                      </div>
                    </div>

                    {isHome ? (
                      <button
                        type="button"
                        onClick={() => navigate('budget')}
                        className="h-9 px-3 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center gap-1.5 text-primary font-label-md hover:border-primary/60 transition-colors cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined text-base">settings</span>
                        <span>إدارة</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`تعديل ${member.name}`}
                        onClick={() => openEditModal(member)}
                        className="w-9 h-9 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/50 transition-colors cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid gap-2 pt-3 border-t border-outline-variant/30 ${
                      isHome ? 'grid-cols-3' : 'grid-cols-2'
                    }`}
                  >
                    <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-2.5">
                      <span className="block font-label-sm text-on-surface-variant">
                        {member.metric1Label}
                      </span>
                      <span className="font-label-md text-on-surface">
                        {isHome ? `${inventory.length} عناصر نشطة` : member.metric1Value}
                      </span>
                    </div>
                    <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-2.5">
                      <span className="block font-label-sm text-on-surface-variant">
                        {member.metric2Label}
                      </span>
                      <span
                        className={`font-label-md ${
                          isHome
                            ? withinBudget
                              ? 'text-tertiary'
                              : 'text-error'
                            : member.metric2Value.includes('مفعّلة') ||
                              member.metric2Value.includes('تلقائية') ||
                              member.metric2Value.includes('مكتمل')
                            ? 'text-tertiary'
                            : 'text-primary'
                        }`}
                      >
                        {isHome ? (withinBudget ? 'ضمن الحد' : 'تجاوز طفيف') : member.metric2Value}
                      </span>
                    </div>
                    {isHome && member.metric3Label && (
                      <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-2.5">
                        <span className="block font-label-sm text-on-surface-variant">
                          {member.metric3Label}
                        </span>
                        <span className="font-label-md text-on-surface">
                          {member.metric3Value}
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Appearance & Preferences */}
      {activeTab === 'appearance' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Theme Switcher */}
          <div className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline-sm text-on-surface">مظهر التطبيق</h2>
                <p className="font-body-sm text-on-surface-variant">
                  اختر السمة البصرية المريحة لعينيك أثناء الرعاية الليلية أو النهارية
                </p>
              </div>
              <span className="material-symbols-outlined text-primary">contrast</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('navy')}
                className={`text-right p-4 rounded-2xl bg-surface-container flex flex-col gap-3 transition-all duration-200 cursor-pointer ${
                  settings.theme === 'navy'
                    ? 'border-2 border-primary-container'
                    : 'border border-outline-variant/40 hover:border-on-surface-variant'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#0a0e17] border border-primary-container" />
                    <span className="w-4 h-4 rounded-full bg-[#eab308]" />
                  </div>
                  <span
                    className={`material-symbols-outlined ${
                      settings.theme === 'navy'
                        ? 'material-symbols-filled text-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {settings.theme === 'navy' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
                <div>
                  <p className="font-label-lg text-on-surface">الكحلي الملكي المطور</p>
                  <p className="font-body-sm text-on-surface-variant">
                    داكن مريح للعين مع لمسات ذهبية
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('pearl')}
                className={`text-right p-4 rounded-2xl bg-surface-container flex flex-col gap-3 transition-all duration-200 cursor-pointer ${
                  settings.theme === 'pearl'
                    ? 'border-2 border-primary-container'
                    : 'border border-outline-variant/40 hover:border-on-surface-variant'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#f5f6fa] border border-outline-variant" />
                    <span className="w-4 h-4 rounded-full bg-[#ffdf9a]" />
                  </div>
                  <span
                    className={`material-symbols-outlined ${
                      settings.theme === 'pearl'
                        ? 'material-symbols-filled text-primary'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {settings.theme === 'pearl' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
                <div>
                  <p className="font-label-lg text-on-surface">اللؤلؤي الفاتح</p>
                  <p className="font-body-sm text-on-surface-variant">
                    إضاءة نهارية ناعمة وعالية التباين
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Alerts, Privacy & Account */}
          <div className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 space-y-4">
            <h2 className="font-headline-sm text-on-surface">التنبيهات والخصوصية</h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 cursor-pointer hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">
                    notifications_active
                  </span>
                  <div>
                    <span className="block font-label-lg text-on-surface">
                      تنبيهات الرضاعة والنوم
                    </span>
                    <span className="block font-body-sm text-on-surface-variant">
                      تذكير لطيف قبل الموعد بـ 10 دقائق
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.feedingSleepAlerts}
                  onChange={(e) => updateSettings({ feedingSleepAlerts: e.target.checked })}
                  className="w-5 h-5 rounded bg-surface-container-low border-outline-variant text-primary-container focus:ring-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 cursor-pointer hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-secondary">calendar_month</span>
                  <div>
                    <span className="block font-label-lg text-on-surface">
                      التقويم الهجري والميلادي
                    </span>
                    <span className="block font-body-sm text-on-surface-variant">
                      عرض التاريخين معاً في السجل الطبي
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.dualCalendar}
                  onChange={(e) => updateSettings({ dualCalendar: e.target.checked })}
                  className="w-5 h-5 rounded bg-surface-container-low border-outline-variant text-primary-container focus:ring-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 cursor-pointer hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-tertiary">fingerprint</span>
                  <div>
                    <span className="block font-label-lg text-on-surface">قفل التطبيق بالبصمة</span>
                    <span className="block font-body-sm text-on-surface-variant">
                      حماية السجلات الطبية والمالية للعائلة
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.biometricLock}
                  onChange={(e) => updateSettings({ biometricLock: e.target.checked })}
                  className="w-5 h-5 rounded bg-surface-container-low border-outline-variant text-primary-container focus:ring-primary-container"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40 cursor-pointer hover:border-primary/40 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">campaign</span>
                  <div>
                    <span className="block font-label-lg text-on-surface">
                      إشعارات المتصفح والتنبيهات الفورية
                    </span>
                    <span className="block font-body-sm text-on-surface-variant">
                      إرسال تنبيه عند المصروفات ونقص المخزون والمهام
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.browserNotifications}
                  onChange={(e) => {
                    if (e.target.checked) {
                      void requestBrowserNotifications();
                    } else {
                      updateSettings({ browserNotifications: false });
                    }
                  }}
                  className="w-5 h-5 rounded bg-surface-container-low border-outline-variant text-primary-container focus:ring-primary-container"
                />
              </label>

              <div className="pt-2 flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant/40">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">account_circle</span>
                  <div>
                    <span className="block font-label-lg text-on-surface">حساب العائلة والمزامنة</span>
                    <span className="block font-body-sm text-on-surface-variant">
                      عائلة السعيد • إدارة تسجيل الدخول
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="h-9 px-3.5 rounded-xl bg-surface-container-high border border-outline-variant/40 text-primary font-label-md hover:border-primary/60 cursor-pointer"
                >
                  تسجيل الدخول / التبديل
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: Export & Cloud Sync */}
      {activeTab === 'export' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline-sm text-on-surface">تصدير الملفات والتقارير</h2>
                <p className="font-body-sm text-on-surface-variant">
                  استخراج نسخة رسمية لمشاركتها مع الطبيب أو حفظها
                </p>
              </div>
              <span className="material-symbols-outlined text-primary">download</span>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-error-container/30 text-error flex items-center justify-center border border-error/20 shrink-0">
                    <span className="material-symbols-outlined">picture_as_pdf</span>
                  </div>
                  <div>
                    <h3 className="font-label-lg text-on-surface">تقرير شامل بصيغة PDF</h3>
                    <p className="font-body-sm text-on-surface-variant">
                      السجل الطبي، التطعيمات، ومؤشرات النمو
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('pdf-preview')}
                  className="h-10 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold hover:bg-primary active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  تصدير PDF
                </button>
              </div>

              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-tertiary/15 text-tertiary flex items-center justify-center border border-tertiary/20 shrink-0">
                    <span className="material-symbols-outlined">table_view</span>
                  </div>
                  <div>
                    <h3 className="font-label-lg text-on-surface">جداول البيانات بصيغة Excel</h3>
                    <p className="font-body-sm text-on-surface-variant">
                      سجلات الرضاعة، النوم، وميزانية العائلة
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={exportCsvReport}
                  className="h-10 px-4 rounded-xl bg-surface-container-low border border-primary-container/50 text-primary font-label-md hover:bg-primary-container hover:text-on-primary-fixed active:scale-95 transition-all cursor-pointer shrink-0"
                >
                  تصدير Excel
                </button>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant/40 rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline-sm text-on-surface">المزامنة السحابية الآمنة</h2>
                  <p className="font-body-sm text-on-surface-variant">
                    مزامنة فورية مشفرة بين أجهزة الأب والأم
                  </p>
                </div>
                <span className="material-symbols-outlined material-symbols-filled text-tertiary">
                  cloud_done
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-on-surface-variant">حالة النسخ الاحتياطي</span>
                  <span className="font-label-md text-tertiary">
                    {settings.cloudSyncEnabled ? 'محدّث بالكامل' : 'غير مفعل'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-on-surface-variant">آخر مزامنة</span>
                  <span className="font-label-md text-on-surface">{settings.lastSyncLabel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-on-surface-variant">المساحة المستخدمة</span>
                  <span className="font-label-md text-on-surface tabular-nums">
                    {settings.storageUsedMb} ميجابايت من 5 جيجابايت
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerCloudSync}
              className="w-full h-12 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 hover:bg-primary active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined">sync</span>
              <span>مزامنة الآن</span>
            </button>
          </div>
        </section>
      )}

      {/* Add Member Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="إضافة شخص جديد للعائلة"
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={handleSaveNewMember}
            className="w-full max-w-md bg-surface-container border border-outline-variant/50 rounded-2xl p-5 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">إضافة شخص جديد للعائلة</h3>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3">
              <label className="block font-label-md text-on-surface-variant">اختر الصفة</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = newRole === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => setNewRole(opt.role)}
                      className={`h-10 rounded-xl font-label-md transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary-container text-on-primary-fixed font-bold'
                          : 'bg-surface-container-low border border-outline-variant/40 text-on-surface-variant'
                      }`}
                    >
                      {opt.role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-label-md text-on-surface-variant mb-1.5">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="مثال: عمر خالد"
                  className="w-full h-12 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:outline-none font-body-md"
                />
              </div>
              <div>
                <label className="block font-label-md text-on-surface-variant mb-1.5">
                  تاريخ الميلاد أو الملاحظة
                </label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="مثال: 15 مارس 2024"
                  className="w-full h-12 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:outline-none font-body-md"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 h-12 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold hover:bg-primary active:scale-95 transition-all cursor-pointer"
              >
                حفظ وإضافة
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-12 px-4 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface-variant font-label-lg hover:text-on-surface cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تعديل بيانات الفرد"
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-sm p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-surface-container border border-outline-variant/50 rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-on-surface">تعديل بيانات {editingMember.name}</h3>
              <button
                type="button"
                aria-label="إغلاق"
                onClick={() => setEditingMember(null)}
                className="w-9 h-9 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-label-md text-on-surface-variant mb-1">الاسم</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface focus:border-primary focus:outline-none font-body-md"
                />
              </div>
              <div>
                <label className="block font-label-md text-on-surface-variant mb-1">الوصف</label>
                <input
                  type="text"
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface focus:border-primary focus:outline-none font-body-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-md text-on-surface-variant mb-1">
                    {editingMember.metric1Label}
                  </label>
                  <input
                    type="text"
                    value={editMetric1}
                    onChange={(e) => setEditMetric1(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface focus:border-primary focus:outline-none font-body-md"
                  />
                </div>
                <div>
                  <label className="block font-label-md text-on-surface-variant mb-1">
                    {editingMember.metric2Label}
                  </label>
                  <input
                    type="text"
                    value={editMetric2}
                    onChange={(e) => setEditMetric2(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface focus:border-primary focus:outline-none font-body-md"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold hover:bg-primary cursor-pointer"
              >
                حفظ التعديلات
              </button>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="h-11 px-4 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface-variant font-label-lg cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
