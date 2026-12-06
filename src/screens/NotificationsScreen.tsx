import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

type NotificationFilter = 'all' | 'urgent' | 'medical' | 'inventory' | 'budget';

const FILTERS: { id: NotificationFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'urgent', label: 'عاجل' },
  { id: 'budget', label: 'ميزانية' },
  { id: 'medical', label: 'طبي' },
  { id: 'inventory', label: 'مخزون' },
];

export const NotificationsScreen: React.FC = () => {
  const {
    notifications,
    markAllNotificationsRead,
    markNotificationActioned,
    dismissNotification,
    addNotification,
    restoreNotifications,
    requestBrowserNotifications,
    settings,
    updateSettings,
    navigate,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<NotificationFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCategory, setCustomCategory] = useState<'urgent' | 'medical' | 'inventory' | 'budget'>('urgent');

  const visibleNotifications = notifications.filter((item) => {
    if (item.dismissed) return false;
    if (activeFilter === 'all') return true;
    return item.categories.includes(activeFilter);
  });

  const dismissedCount = notifications.filter((n) => n.dismissed).length;

  const getToneClasses = (tone: 'error' | 'primary' | 'tertiary' | 'secondary') => {
    switch (tone) {
      case 'error':
        return 'bg-error-container/30 text-error border border-error/20';
      case 'primary':
        return 'bg-primary-container/20 text-primary border border-primary/25';
      case 'tertiary':
        return 'bg-tertiary-container/20 text-tertiary border border-tertiary/25';
      case 'secondary':
        return 'bg-secondary-container/20 text-secondary border border-secondary/25';
    }
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const catLabelMap = {
      urgent: 'عاجل',
      medical: 'طبي',
      inventory: 'مخزون',
      budget: 'ميزانية',
    };
    const iconMap = {
      urgent: 'notifications_active',
      medical: 'medication',
      inventory: 'inventory_2',
      budget: 'account_balance_wallet',
    };
    const toneMap = {
      urgent: 'error' as const,
      medical: 'secondary' as const,
      inventory: 'primary' as const,
      budget: 'tertiary' as const,
    };

    addNotification({
      title: customTitle.trim(),
      description: customDesc.trim() || 'تذكير مخصص من مركز الإشعارات.',
      categories: [customCategory],
      badgeLabels: [catLabelMap[customCategory]],
      timeLabel: 'الآن',
      icon: iconMap[customCategory],
      tone: toneMap[customCategory],
      primaryActionLabel: 'تأكيد الإنجاز',
      primaryActionToast: 'تم تأكيد التذكير بنجاح',
      secondaryActionLabel: 'تجاهل',
    });

    setCustomTitle('');
    setCustomDesc('');
    setShowAddForm(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1120px] mx-auto px-4 md:px-6 pt-5 pb-28 md:pb-12 space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline-md md:font-headline-lg text-on-surface">
            مركز الإشعارات والتنبيهات
          </h1>
          <p className="font-body-md text-on-surface-variant mt-1">
            متابعة فورية للمواعيد الطبية، الميزانية، الجرعات، والمخزون الأساسي
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold hover:bg-primary active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_alert</span>
            <span>تذكير جديد</span>
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-surface-container text-primary font-label-md hover:bg-surface-container-high active:scale-95 transition-all duration-200 border border-outline-variant/40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">done_all</span>
            <span>تحديد الكل كمقروء</span>
          </button>
        </div>
      </section>

      {/* Live Browser & In-App Notification Activation Bar */}
      <section className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              settings.browserNotifications
                ? 'bg-tertiary-container/20 text-tertiary'
                : 'bg-primary-container/20 text-primary'
            }`}
          >
            <span className="material-symbols-outlined material-symbols-filled">
              {settings.browserNotifications ? 'notifications_active' : 'notifications'}
            </span>
          </div>
          <div>
            <h2 className="font-title-md text-on-surface">
              {settings.browserNotifications
                ? 'الإشعارات الفورية مفعّلة'
                : 'تفعيل الإشعارات الفورية والتنبيهات'}
            </h2>
            <p className="font-body-sm text-on-surface-variant">
              تنبيه تلقائي عند خصم المصروفات أو انخفاض الرصيد والمخزون وإتمام المهام
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {settings.browserNotifications ? (
            <button
              type="button"
              onClick={() => updateSettings({ browserNotifications: false })}
              className="h-10 px-4 rounded-xl bg-surface-container-high border border-tertiary/40 text-tertiary font-label-md font-bold cursor-pointer"
            >
              مفعّل (إيقاف مؤقت)
            </button>
          ) : (
            <button
              type="button"
              onClick={requestBrowserNotifications}
              className="h-10 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer active:scale-95 transition-all"
            >
              تفعيل الإشعارات الآن
            </button>
          )}
          {dismissedCount > 0 && (
            <button
              type="button"
              onClick={restoreNotifications}
              className="h-10 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:text-on-surface font-label-sm cursor-pointer"
            >
              استعادة ({dismissedCount})
            </button>
          )}
        </div>
      </section>

      {/* Add Custom Reminder Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddReminder}
          className="bg-surface-container border border-primary/40 rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-headline-sm text-on-surface">إضافة تذكير أو تنبيه جديد</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="عنوان التنبيه (مثال: سداد فاتورة الإنترنت)"
              className="sm:col-span-2 h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary"
            />
            <select
              value={customCategory}
              onChange={(e) =>
                setCustomCategory(
                  e.target.value as 'urgent' | 'medical' | 'inventory' | 'budget'
                )
              }
              className="h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary"
            >
              <option value="urgent">عاجل</option>
              <option value="budget">ميزانية</option>
              <option value="medical">طبي</option>
              <option value="inventory">مخزون</option>
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder="تفاصيل إضافية للتذكير (اختياري)..."
              className="flex-1 h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold cursor-pointer shrink-0"
            >
              حفظ وإرسال تنبيه
            </button>
          </div>
        </form>
      )}

      <section
        aria-label="تصفية التنبيهات"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              className={`shrink-0 px-4 py-2 rounded-xl font-label-lg transition-all duration-200 active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant/40 hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </section>

      {visibleNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 px-4 text-center bg-surface-container-low rounded-2xl border border-outline-variant/30">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50 mb-3">
            notifications_off
          </span>
          <p className="font-title-md text-on-surface">لا توجد تنبيهات في هذا التصنيف</p>
          <p className="font-body-sm text-on-surface-variant mt-1">
            جميع المهام والتنبيهات محدثة
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleNotifications.map((item) => {
            const isUrgent = item.categories.includes('urgent');
            return (
              <article
                key={item.id}
                className={`bg-surface-container rounded-2xl p-5 border border-outline-variant/40 flex flex-col justify-between gap-4 transition-all duration-200 hover:bg-surface-container-high ${
                  item.read ? 'opacity-75' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${getToneClasses(
                          item.tone
                        )}`}
                      >
                        <span className="material-symbols-outlined">{item.icon}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap font-label-sm">
                          {item.badgeLabels.map((badge, idx) => (
                            <span
                              key={idx}
                              className={
                                badge === 'عاجل'
                                  ? 'text-error font-semibold'
                                  : badge === 'طبي'
                                  ? 'text-secondary font-semibold'
                                  : badge === 'بعد ٤ أيام' || badge === 'ميزانية'
                                  ? 'text-tertiary font-semibold'
                                  : 'text-on-surface-variant'
                              }
                            >
                              {idx > 0 ? `· ${badge}` : badge}
                            </span>
                          ))}
                        </div>
                        <h2 className="font-title-md text-on-surface mt-1">{item.title}</h2>
                      </div>
                    </div>
                    <span
                      className={`font-label-sm shrink-0 ${
                        item.timeLabel === 'الآن' ? 'text-primary font-semibold' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.timeLabel}
                    </span>
                  </div>

                  <p className="font-body-md text-on-surface-variant leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationActioned(item.id, item.primaryActionToast);
                      if (item.categories.includes('budget')) {
                        navigate('budget');
                      }
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-xl font-label-lg active:scale-95 transition-all duration-200 cursor-pointer ${
                      isUrgent
                        ? 'bg-primary-container text-on-primary-fixed font-bold hover:bg-primary'
                        : 'bg-surface-container-high text-on-surface border border-outline-variant/40 hover:bg-surface-bright'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        !isUrgent
                          ? item.tone === 'tertiary'
                            ? 'text-primary'
                            : 'text-secondary'
                          : ''
                      }`}
                    >
                      {item.categories.includes('inventory')
                        ? 'add_shopping_cart'
                        : item.tone === 'primary'
                        ? 'check_circle'
                        : item.tone === 'tertiary'
                        ? 'calendar_month'
                        : 'schedule'}
                    </span>
                    <span>{item.primaryActionLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.secondaryActionLabel === 'التفاصيل') {
                        markNotificationActioned(item.id, 'تم فتح السجل الطبي للتفاصيل');
                        navigate('medical');
                      } else {
                        dismissNotification(item.id);
                      }
                    }}
                    className="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface-variant font-label-lg border border-outline-variant/30 hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-200 cursor-pointer"
                  >
                    {item.secondaryActionLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
};
