import React, { useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';

type MemoriesTab = 'profile' | 'memories' | 'calendar' | 'todos';

export const MemoriesScreen: React.FC = () => {
  const {
    members,
    careLogs,
    expenses,
    appointments,
    memories,
    addMemory,
    todos,
    toggleTodo,
    addTodo,
    deleteTodo,
    calendarEvents,
  } = useApp();

  const [activeTab, setActiveTab] = useState<MemoriesTab>('profile');
  const [selectedMemberKey, setSelectedMemberKey] = useState<'آدم' | 'ليلى' | 'الأب' | 'الأم'>('آدم');
  const [noteInput, setNoteInput] = useState('');
  const [notePhoto, setNotePhoto] = useState<string | undefined>(undefined);
  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [selectedTag, setSelectedTag] = useState<string>('الكل');
  const [newTodoTitle, setNewTodoTitle] = useState('');

  const selectedMember = members.find((m) => m.shortName === selectedMemberKey) ?? members[0];
  const memberExpenseTotal = expenses
    .filter(
      (e) =>
        e.beneficiary === selectedMemberKey ||
        ((selectedMemberKey === 'آدم' || selectedMemberKey === 'ليلى') &&
          e.beneficiary === 'الأطفال')
    )
    .reduce((sum, e) => sum + e.amount, 0);

  const memberAppt = appointments.find((a) => a.beneficiary === selectedMemberKey);
  const memberCare = careLogs.find((c) => c.child === selectedMemberKey);

  const remainingTodos = todos.filter((t) => !t.completed).length;

  const filteredCalendarEvents = calendarEvents.filter((evt) =>
    selectedTag === 'الكل' ? true : evt.tag === selectedTag
  );

  const handleSaveMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addMemory({
      tag: `${selectedMemberKey} • ألبوم العائلة`,
      dateLabel: 'اليوم',
      title: noteInput.trim().slice(0, 48),
      description: noteInput.trim(),
      imageUrl: notePhoto,
      imageAlt: noteInput.trim(),
    });
    setNoteInput('');
    setNotePhoto(undefined);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNotePhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;
    addTodo({
      title: newTodoTitle.trim(),
      assignee: selectedMemberKey,
      priorityOrTime: 'مهمة جديدة',
      dueTag: 'اليوم',
      completed: false,
    });
    setNewTodoTitle('');
  };

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-28 md:pb-12 space-y-5">
      {/* Screen Title & Quick Action */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-headline-md md:font-headline-lg text-on-surface">
            الذكريات والتقويم والملف الشامل
          </h1>
          <p className="font-body-md text-on-surface-variant mt-0.5">
            كل تفاصيل العائلة، اللحظات الثمينة، والمهام اليومية في مكان واحد
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('memories')}
          className="h-11 px-4 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 active:scale-95 transition-all duration-200 self-start sm:self-auto shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">add_circle</span>
          <span>إضافة ذكرى أو مهمة</span>
        </button>
      </section>

      {/* Primary 4 Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist">
        {[
          { id: 'profile' as const, label: 'الملف الشامل', icon: 'folder_shared' },
          { id: 'memories' as const, label: 'الذكريات والملاحظات', icon: 'photo_library' },
          { id: 'calendar' as const, label: 'التقويم والوسوم', icon: 'calendar_month' },
          { id: 'todos' as const, label: 'قائمة المهام لا تنسَ', icon: 'checklist' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 h-11 px-4 rounded-xl font-label-lg flex items-center gap-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                  : 'bg-surface-container text-on-surface-variant border border-outline-variant/40 hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: الملف الشامل */}
      {activeTab === 'profile' && (
        <section className="space-y-5">
          <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-label-lg text-on-surface-variant">
                اختر فرد العائلة لعرض ملفه الشامل
              </span>
              <span className="font-label-sm text-tertiary">مزامنة شاملة</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  { key: 'آدم' as const, sub: 'رضيع • 8 أشهر', icon: 'face' },
                  { key: 'ليلى' as const, sub: 'توأم • 8 أشهر', icon: 'face_3' },
                  { key: 'الأب' as const, sub: 'ولي الأمر', icon: 'person' },
                  { key: 'الأم' as const, sub: 'ولية الأمر', icon: 'woman' },
                ]
              ).map((m) => {
                const active = selectedMemberKey === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setSelectedMemberKey(m.key)}
                    className={`flex items-center gap-3 p-3 rounded-xl text-right transition-all duration-200 active:scale-95 cursor-pointer ${
                      active
                        ? 'bg-surface-container-high border-2 border-primary'
                        : 'bg-surface-container-low border border-outline-variant/40 hover:border-primary/50'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-primary-container/20 text-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined">{m.icon}</span>
                    </div>
                    <div>
                      <div className="font-label-lg text-on-surface">{m.key}</div>
                      <div
                        className={`font-body-sm ${
                          active ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {m.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aggregated 4-Card Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            {/* Health Card */}
            <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary">medical_services</span>
                  <h2 className="font-headline-sm text-on-surface">الصحة</h2>
                </div>
                <span className="font-label-sm text-on-surface-variant">السجل الطبي</span>
              </div>
              <div className="space-y-2.5">
                <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40">
                  <div className="font-body-sm text-on-surface-variant">الموعد القادم</div>
                  <div className="font-label-lg text-on-surface mt-0.5">
                    {memberAppt ? `${memberAppt.title}` : 'فحص دوري منتظم'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-surface-container-low rounded-xl p-2.5 border border-outline-variant/40">
                    <div className="font-body-sm text-on-surface-variant">الوزن</div>
                    <div className="font-label-lg text-tertiary">
                      {selectedMember?.weightKg ?? 8.6} كجم
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-2.5 border border-outline-variant/40">
                    <div className="font-body-sm text-on-surface-variant">الحرارة</div>
                    <div className="font-label-lg text-on-surface">36.7 °م</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Care Card */}
            <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">child_friendly</span>
                  <h2 className="font-headline-sm text-on-surface">الرعاية</h2>
                </div>
                <span className="font-label-sm text-on-surface-variant">اليوم</span>
              </div>
              <div className="space-y-2.5">
                <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40">
                  <div className="font-body-sm text-on-surface-variant">آخر نشاط مسجل</div>
                  <div className="font-label-lg text-on-surface mt-0.5">
                    {memberCare ? memberCare.title : 'متابعة الأنشطة اليومية'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-surface-container-low rounded-xl p-2.5 border border-outline-variant/40">
                    <div className="font-body-sm text-on-surface-variant">النوم</div>
                    <div className="font-label-lg text-secondary">
                      {selectedMemberKey === 'آدم' || selectedMemberKey === 'ليلى'
                        ? '11.5 ساعة'
                        : '7.5 ساعة'}
                    </div>
                  </div>
                  <div className="bg-surface-container-low rounded-xl p-2.5 border border-outline-variant/40">
                    <div className="font-body-sm text-on-surface-variant">المتابعة</div>
                    <div className="font-label-lg text-on-surface">مكتملة</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Expenses Card */}
            <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">
                    account_balance_wallet
                  </span>
                  <h2 className="font-headline-sm text-on-surface">المصروفات</h2>
                </div>
                <span className="font-label-sm text-on-surface-variant">هذا الشهر</span>
              </div>
              <div className="space-y-3">
                <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40">
                  <div className="font-body-sm text-on-surface-variant">إجمالي الإنفاق</div>
                  <div className="font-headline-md text-primary mt-0.5">
                    {memberExpenseTotal.toLocaleString('en-US')} ج.م
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-body-sm text-on-surface-variant mb-1.5">
                    <span>الميزانية المخصصة</span>
                    <span>65%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden border border-outline-variant/20">
                    <div className="h-full bg-primary-container rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Memories Summary Card */}
            <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">photo_library</span>
                  <h2 className="font-headline-sm text-on-surface">الذكريات</h2>
                </div>
                <span className="font-label-sm text-primary">{memories.length} ذكرى</span>
              </div>
              <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40 space-y-1.5">
                <div className="font-body-sm text-primary">أحدث إنجاز</div>
                <div className="font-label-lg text-on-surface">{memories[0]?.title}</div>
                <div className="font-body-sm text-on-surface-variant">
                  {memories[0]?.dateLabel} • ألبوم العائلة
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: الذكريات والملاحظات */}
      {activeTab === 'memories' && (
        <section className="space-y-5">
          <form
            onSubmit={handleSaveMemory}
            className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">edit_note</span>
                <h2 className="font-headline-sm text-on-surface">تدوين ملاحظة أو ذكرى سريعة</h2>
              </div>
              <label className="cursor-pointer font-label-md text-primary hover:underline flex items-center gap-1">
                <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
                <span>{notePhoto ? 'تم إرفاق صورة' : 'إرفاق صورة'}</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="اكتب لحظة جميلة أو ملاحظة عائلية..."
                className="flex-1 h-12 px-4 rounded-xl bg-surface-container-low border border-outline-variant/50 text-on-surface placeholder:text-on-surface-variant font-body-md focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="h-12 px-6 rounded-xl bg-primary-container text-on-primary-fixed font-label-lg font-bold shrink-0 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                حفظ الذكرى
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {memories.map((mem) => (
              <article
                key={mem.id}
                className="bg-surface-container border border-outline-variant/40 rounded-2xl overflow-hidden flex flex-col"
              >
                <SmartImage
                  src={mem.imageUrl}
                  alt={mem.imageAlt || mem.title}
                  fallbackIcon="photo_library"
                  fallbackTitle={mem.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-primary">{mem.tag}</span>
                    <span className="font-body-sm text-on-surface-variant">{mem.dateLabel}</span>
                  </div>
                  <h3 className="font-headline-sm text-on-surface">{mem.title}</h3>
                  <p className="font-body-md text-on-surface-variant">{mem.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: التقويم والوسوم */}
      {activeTab === 'calendar' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-surface-container border border-outline-variant/40 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-on-surface">رمضان 1446 هـ</h2>
              <span className="font-label-sm text-primary">اليوم المحدد: {selectedDay} رمضان</span>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center font-label-md text-on-surface-variant">
              <div>ح</div>
              <div>ن</div>
              <div>ث</div>
              <div>ر</div>
              <div>خ</div>
              <div>ج</div>
              <div>س</div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center font-body-md tabular-nums">
              <div className="py-2 rounded-xl text-on-surface-variant/40">29</div>
              {Array.from({ length: 20 }, (_, i) => i + 1).map((day) => {
                const hasEvent = calendarEvents.some((e) => e.day === day);
                const isSelected = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`py-2 rounded-xl relative cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-primary-container text-on-primary-fixed font-bold'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {day}
                    {hasEvent && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container absolute bottom-1 left-1/2 -translate-x-1/2" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 space-y-4">
            <h2 className="font-headline-sm text-on-surface">الوسوم والتصنيفات</h2>
            <div className="flex flex-wrap gap-2">
              {['الكل', '#تطعيمات', '#إنجازات', '#مواعيد_طبية', '#مناسبات'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`h-8 px-3 rounded-lg font-label-md cursor-pointer transition-colors ${
                    selectedTag === tag
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-2.5">
              {filteredCalendarEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="bg-surface-container-low border border-outline-variant/40 rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <div className="font-label-lg text-on-surface">{evt.title}</div>
                    <div className="font-body-sm text-on-surface-variant">
                      {evt.dateLabel} • {evt.tag}
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined ${
                      evt.tone === 'tertiary'
                        ? 'text-tertiary'
                        : evt.tone === 'secondary'
                        ? 'text-secondary'
                        : 'text-primary'
                    }`}
                  >
                    {evt.icon}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: قائمة المهام لا تنسَ */}
      {activeTab === 'todos' && (
        <section className="bg-surface-container border border-outline-variant/40 rounded-2xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">notifications_active</span>
              <h2 className="font-headline-sm text-on-surface">قائمة المهام (لا تنسَ)</h2>
            </div>
            <span className="font-label-sm text-primary tabular-nums">
              {remainingTodos} مهام متبقية
            </span>
          </div>

          <form onSubmit={handleAddTodo} className="flex gap-2">
            <input
              type="text"
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="أضف مهمة جديدة حتى لا تنساها..."
              className="flex-1 h-11 px-4 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-primary-container text-on-primary-fixed font-label-md font-bold cursor-pointer"
            >
              إضافة
            </button>
          </form>

          <div className="space-y-3">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className={`flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/40 hover:border-primary/50 transition-all ${
                  todo.completed ? 'opacity-60' : ''
                }`}
              >
                <label className="flex items-center gap-3 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    className="w-5 h-5 rounded bg-surface-container-high border-outline-variant text-primary-container focus:ring-primary-container"
                  />
                  <div>
                    <div
                      className={`font-label-lg text-on-surface ${
                        todo.completed ? 'line-through' : ''
                      }`}
                    >
                      {todo.title}
                    </div>
                    <div className="font-body-sm text-on-surface-variant">
                      {todo.assignee} • {todo.priorityOrTime}
                    </div>
                  </div>
                </label>
                <div className="flex items-center gap-2 shrink-0">
                  {todo.completed ? (
                    <span className="material-symbols-outlined text-tertiary">check_circle</span>
                  ) : (
                    <span className="font-label-sm text-primary">{todo.dueTag}</span>
                  )}
                  <button
                    type="button"
                    aria-label={`حذف ${todo.title}`}
                    onClick={() => deleteTodo(todo.id)}
                    className="w-8 h-8 rounded-lg text-on-surface-variant hover:text-error flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
