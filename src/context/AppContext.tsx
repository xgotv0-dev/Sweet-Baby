import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CARE_LOGS,
  INITIAL_DOCTOR_QUESTIONS,
  INITIAL_EXPENSES,
  INITIAL_GIFTS,
  INITIAL_INCOMES,
  INITIAL_INVENTORY,
  INITIAL_LAB_RECORDS,
  INITIAL_MEMBERS,
  INITIAL_MEMORIES,
  INITIAL_MILESTONES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_TODOS,
  INITIAL_VACCINATIONS,
} from '../data/initialData';
import {
  AppSettings,
  BeneficiaryKey,
  CalendarEventItem,
  CareLog,
  ExpenseItem,
  FamilyMember,
  GiftItem,
  GrowthMilestone,
  IncomeItem,
  InventoryItem,
  LabRecord,
  MedicalAppointment,
  MemoryItem,
  NotificationItem,
  ScreenId,
  ThemeChoice,
  TodoItem,
  VaccinationItem,
} from '../types';
import { ParsedSmartExpense, parseSmartExpense } from '../utils/smartExpenseParser';

interface ToastState {
  message: string;
  tone: 'primary' | 'tertiary' | 'error';
  visible: boolean;
}

interface AppContextValue {
  activeScreen: ScreenId;
  previousScreen: ScreenId;
  navigate: (screen: ScreenId, opts?: { appointmentId?: string; transactionMode?: 'expense' | 'income' }) => void;
  goBack: () => void;
  editingAppointmentId: string | null;
  transactionInitialMode: 'expense' | 'income';

  activeBeneficiary: BeneficiaryKey;
  setActiveBeneficiary: (b: BeneficiaryKey) => void;

  members: FamilyMember[];
  addMember: (m: Omit<FamilyMember, 'id'>) => void;
  updateMember: (id: string, patch: Partial<FamilyMember>) => void;

  careLogs: CareLog[];
  addCareLog: (log: Omit<CareLog, 'id'>) => void;

  feedingSeconds: number;
  feedingRunning: boolean;
  feedingSide: 'يمين' | 'يسار' | 'صناعي';
  setFeedingSide: (s: 'يمين' | 'يسار' | 'صناعي') => void;
  toggleFeedingTimer: () => void;
  resetFeedingTimer: () => void;
  saveFeedingSession: (child?: 'آدم' | 'ليلى') => void;

  laylaSleeping: boolean;
  toggleLaylaSleep: () => void;

  milestones: GrowthMilestone[];
  toggleMilestone: (id: string) => void;
  addMilestones: (items: Omit<GrowthMilestone, 'id'>[]) => void;

  appointments: MedicalAppointment[];
  saveAppointment: (appt: Omit<MedicalAppointment, 'id'>, editId?: string | null) => void;
  deleteAppointment: (id: string) => void;

  labRecords: LabRecord[];
  addLabRecord: (rec: Omit<LabRecord, 'id'>) => void;

  vaccinations: VaccinationItem[];
  toggleVaccination: (id: string) => void;

  doctorQuestions: string[];
  addDoctorQuestion: (q: string) => void;
  removeDoctorQuestion: (index: number) => void;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationActioned: (id: string, toastMsg: string) => void;
  dismissNotification: (id: string) => void;
  addNotification: (notif: Omit<NotificationItem, 'id' | 'read' | 'dismissed'>) => void;
  restoreNotifications: () => void;
  requestBrowserNotifications: () => Promise<void>;

  inventory: InventoryItem[];
  updateInventoryQty: (id: string, delta: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;

  expenses: ExpenseItem[];
  addExpense: (exp: Omit<ExpenseItem, 'id'>) => void;
  addSmartExpense: (rawText: string, overrideBeneficiary?: BeneficiaryKey) => ParsedSmartExpense | null;
  deleteExpense: (id: string) => void;

  incomes: IncomeItem[];
  addIncome: (inc: Omit<IncomeItem, 'id'>) => void;

  gifts: GiftItem[];
  toggleGiftStatus: (id: string) => void;
  addGift: (g: Omit<GiftItem, 'id'>) => void;

  memories: MemoryItem[];
  addMemory: (mem: Omit<MemoryItem, 'id'>) => void;

  todos: TodoItem[];
  toggleTodo: (id: string) => void;
  addTodo: (todo: Omit<TodoItem, 'id'>) => void;
  deleteTodo: (id: string) => void;

  calendarEvents: CalendarEventItem[];
  addCalendarEvent: (evt: Omit<CalendarEventItem, 'id'>) => void;

  settings: AppSettings;
  setTheme: (theme: ThemeChoice) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  triggerCloudSync: () => void;
  exportCsvReport: () => void;

  toast: ToastState;
  showToast: (message: string, tone?: 'primary' | 'tertiary' | 'error') => void;

  isAuthenticated: boolean;
  loginUser: (provider: string, email?: string) => void;
  logoutUser: () => void;
}

const STORAGE_KEY = 'rafiq_al_tifl_state_v1';

const AppContext = createContext<AppContextValue | null>(null);

interface PersistedShape {
  members: FamilyMember[];
  careLogs: CareLog[];
  milestones: GrowthMilestone[];
  appointments: MedicalAppointment[];
  labRecords: LabRecord[];
  vaccinations: VaccinationItem[];
  doctorQuestions: string[];
  notifications: NotificationItem[];
  inventory: InventoryItem[];
  expenses: ExpenseItem[];
  incomes: IncomeItem[];
  gifts: GiftItem[];
  memories: MemoryItem[];
  todos: TodoItem[];
  calendarEvents: CalendarEventItem[];
  settings: AppSettings;
}

function loadInitialState(): PersistedShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedShape>;
      return {
        members: parsed.members ?? INITIAL_MEMBERS,
        careLogs: parsed.careLogs ?? INITIAL_CARE_LOGS,
        milestones: parsed.milestones ?? INITIAL_MILESTONES,
        appointments: parsed.appointments ?? INITIAL_APPOINTMENTS,
        labRecords: parsed.labRecords ?? INITIAL_LAB_RECORDS,
        vaccinations: parsed.vaccinations ?? INITIAL_VACCINATIONS,
        doctorQuestions: parsed.doctorQuestions ?? INITIAL_DOCTOR_QUESTIONS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        inventory: parsed.inventory ?? INITIAL_INVENTORY,
        expenses: parsed.expenses ?? INITIAL_EXPENSES,
        incomes: parsed.incomes ?? INITIAL_INCOMES,
        gifts: parsed.gifts ?? INITIAL_GIFTS,
        memories: parsed.memories ?? INITIAL_MEMORIES,
        todos: parsed.todos ?? INITIAL_TODOS,
        calendarEvents: parsed.calendarEvents ?? INITIAL_CALENDAR_EVENTS,
        settings: { ...INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // Fallback to initial seeded data
  }
  return {
    members: INITIAL_MEMBERS,
    careLogs: INITIAL_CARE_LOGS,
    milestones: INITIAL_MILESTONES,
    appointments: INITIAL_APPOINTMENTS,
    labRecords: INITIAL_LAB_RECORDS,
    vaccinations: INITIAL_VACCINATIONS,
    doctorQuestions: INITIAL_DOCTOR_QUESTIONS,
    notifications: INITIAL_NOTIFICATIONS,
    inventory: INITIAL_INVENTORY,
    expenses: INITIAL_EXPENSES,
    incomes: INITIAL_INCOMES,
    gifts: INITIAL_GIFTS,
    memories: INITIAL_MEMORIES,
    todos: INITIAL_TODOS,
    calendarEvents: INITIAL_CALENDAR_EVENTS,
    settings: INITIAL_SETTINGS,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useRef<PersistedShape>(loadInitialState());

  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [transactionInitialMode, setTransactionInitialMode] = useState<'expense' | 'income'>('expense');
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const [activeBeneficiary, setActiveBeneficiary] = useState<BeneficiaryKey>('آدم');

  const [members, setMembers] = useState<FamilyMember[]>(initial.current.members);
  const [careLogs, setCareLogs] = useState<CareLog[]>(initial.current.careLogs);
  const [milestones, setMilestones] = useState<GrowthMilestone[]>(initial.current.milestones);
  const [appointments, setAppointments] = useState<MedicalAppointment[]>(initial.current.appointments);
  const [labRecords, setLabRecords] = useState<LabRecord[]>(initial.current.labRecords);
  const [vaccinations, setVaccinations] = useState<VaccinationItem[]>(initial.current.vaccinations);
  const [doctorQuestions, setDoctorQuestions] = useState<string[]>(initial.current.doctorQuestions);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.current.notifications);
  const [inventory, setInventory] = useState<InventoryItem[]>(initial.current.inventory);
  const [expenses, setExpenses] = useState<ExpenseItem[]>(initial.current.expenses);
  const [incomes, setIncomes] = useState<IncomeItem[]>(initial.current.incomes);
  const [gifts, setGifts] = useState<GiftItem[]>(initial.current.gifts);
  const [memories, setMemories] = useState<MemoryItem[]>(initial.current.memories);
  const [todos, setTodos] = useState<TodoItem[]>(initial.current.todos);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>(initial.current.calendarEvents);
  const [settings, setSettings] = useState<AppSettings>(initial.current.settings);

  const [feedingSeconds, setFeedingSeconds] = useState(765);
  const [feedingRunning, setFeedingRunning] = useState(true);
  const [feedingSide, setFeedingSide] = useState<'يمين' | 'يسار' | 'صناعي'>('يمين');
  const [laylaSleeping, setLaylaSleeping] = useState(true);

  const [toast, setToast] = useState<ToastState>({
    message: '',
    tone: 'primary',
    visible: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: 'primary' | 'tertiary' | 'error' = 'primary') => {
    setToast({ message, tone, visible: true });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  };

  useEffect(() => {
    const html = document.documentElement;
    if (settings.theme === 'navy') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    try {
      const payload: PersistedShape = {
        members,
        careLogs,
        milestones,
        appointments,
        labRecords,
        vaccinations,
        doctorQuestions,
        notifications,
        inventory,
        expenses,
        incomes,
        gifts,
        memories,
        todos,
        calendarEvents,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    members,
    careLogs,
    milestones,
    appointments,
    labRecords,
    vaccinations,
    doctorQuestions,
    notifications,
    inventory,
    expenses,
    incomes,
    gifts,
    memories,
    todos,
    calendarEvents,
    settings,
  ]);

  useEffect(() => {
    if (!feedingRunning) return;
    const interval = window.setInterval(() => {
      setFeedingSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [feedingRunning]);

  const navigate = (
    screen: ScreenId,
    opts?: { appointmentId?: string; transactionMode?: 'expense' | 'income' }
  ) => {
    if (screen !== activeScreen) {
      setPreviousScreen(activeScreen);
    }
    if (opts?.appointmentId !== undefined) {
      setEditingAppointmentId(opts.appointmentId);
    } else if (screen === 'appointment-form') {
      setEditingAppointmentId(null);
    }
    if (opts?.transactionMode) {
      setTransactionInitialMode(opts.transactionMode);
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    const fallback: ScreenId =
      activeScreen === 'ocr' || activeScreen === 'appointment-form' || activeScreen === 'pdf-preview'
        ? 'medical'
        : activeScreen === 'transaction-form'
        ? 'budget'
        : 'home';
    const target = previousScreen && previousScreen !== activeScreen ? previousScreen : fallback;
    setActiveScreen(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addMember = (m: Omit<FamilyMember, 'id'>) => {
    const newMember: FamilyMember = { ...m, id: `m-${Date.now()}` };
    setMembers((prev) => [...prev, newMember]);
    showToast(`تمت إضافة "${m.name}" إلى ملف العائلة`, 'tertiary');
  };

  const updateMember = (id: string, patch: Partial<FamilyMember>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    showToast('تم تحديث بيانات الفرد بنجاح', 'tertiary');
  };

  const addCareLog = (log: Omit<CareLog, 'id'>) => {
    const entry: CareLog = { ...log, id: `cl-${Date.now()}` };
    setCareLogs((prev) => [entry, ...prev]);
  };

  const toggleFeedingTimer = () => setFeedingRunning((r) => !r);
  const resetFeedingTimer = () => setFeedingSeconds(0);

  const saveFeedingSession = (child: 'آدم' | 'ليلى' = 'آدم') => {
    const mins = Math.max(1, Math.round(feedingSeconds / 60));
    addCareLog({
      child,
      type: 'feeding',
      title: `رضاعة (${feedingSide}) - ${mins} دقيقة (${child})`,
      details: 'الآن',
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: mins,
      feedingSide,
    });
    setFeedingRunning(false);
    setFeedingSeconds(0);
    showToast(`تم حفظ جلسة الرضاعة (${mins} د) لـ ${child}`, 'tertiary');
  };

  const toggleLaylaSleep = () => {
    setLaylaSleeping((prev) => {
      const next = !prev;
      addCareLog({
        child: 'ليلى',
        type: 'sleep',
        title: next ? 'بداية قيلولة (ليلى)' : 'استيقاظ من النوم (ليلى)',
        details: 'الآن',
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
        durationMinutes: next ? undefined : 95,
      });
      showToast(next ? 'تم تسجيل بدء نوم ليلى' : 'تم تسجيل استيقاظ ليلى', 'tertiary');
      return next;
    });
  };

  const toggleMilestone = (id: string) => {
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, achieved: !m.achieved } : m))
    );
  };

  const addMilestones = (items: Omit<GrowthMilestone, 'id'>[]) => {
    const withIds = items.map((item, i) => ({ ...item, id: `gm-${Date.now()}-${i}` }));
    setMilestones((prev) => [...withIds, ...prev]);
  };

  const saveAppointment = (appt: Omit<MedicalAppointment, 'id'>, editId?: string | null) => {
    if (editId) {
      setAppointments((prev) => prev.map((a) => (a.id === editId ? { ...appt, id: editId } : a)));
      showToast('تم تحديث الموعد الطبي بنجاح', 'tertiary');
    } else {
      setAppointments((prev) => [{ ...appt, id: `ap-${Date.now()}` }, ...prev]);
      showToast('تم حفظ الموعد بنجاح', 'tertiary');
    }
  };

  const deleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    showToast('تم حذف الموعد');
  };

  const addLabRecord = (rec: Omit<LabRecord, 'id'>) => {
    setLabRecords((prev) => [{ ...rec, id: `lab-${Date.now()}` }, ...prev]);
    showToast('تم حفظ المستند في السجل الطبي بنجاح', 'tertiary');
  };

  const toggleVaccination = (id: string) => {
    setVaccinations((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              status: v.status === 'مكتمل' ? 'قادم' : 'مكتمل',
              dueText: v.status === 'مكتمل' ? 'مجدول قريباً' : 'مكتمل',
            }
          : v
      )
    );
    showToast('تم تحديث حالة التطعيم', 'tertiary');
  };

  const addDoctorQuestion = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setDoctorQuestions((prev) => [...prev, trimmed]);
    showToast('تمت إضافة السؤال لقائمة الطبيب', 'tertiary');
  };

  const removeDoctorQuestion = (index: number) => {
    setDoctorQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const dispatchBrowserNotification = (title: string, body: string) => {
    try {
      if (
        settings.browserNotifications &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        new Notification(title, { body, dir: 'rtl', lang: 'ar' });
      }
    } catch {
      // Ignore restricted notification environments
    }
  };

  const addNotification = (notif: Omit<NotificationItem, 'id' | 'read' | 'dismissed'>) => {
    const newNotif: NotificationItem = {
      ...notif,
      id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      read: false,
      dismissed: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    dispatchBrowserNotification(notif.title, notif.description);
  };

  const restoreNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, dismissed: false })));
    showToast('تم استعادة جميع التنبيهات المخفية', 'primary');
  };

  const requestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      updateSettings({ browserNotifications: true });
      showToast('تم تفعيل التنبيهات الفورية داخل التطبيق', 'tertiary');
      return;
    }
    try {
      const permission =
        Notification.permission === 'granted'
          ? 'granted'
          : await Notification.requestPermission();
      if (permission === 'granted') {
        updateSettings({ browserNotifications: true });
        new Notification('رفيق الطفل', {
          body: 'تم تفعيل الإشعارات الفورية بنجاح لمتابعة الرصيد والمهام والمواعيد.',
          dir: 'rtl',
          lang: 'ar',
        });
        showToast('تم تفعيل إشعارات المتصفح والتطبيق بنجاح', 'tertiary');
      } else {
        updateSettings({ browserNotifications: true });
        showToast('تم تفعيل الإشعارات داخل التطبيق (إذن المتصفح غير مفعّل)', 'primary');
      }
    } catch {
      updateSettings({ browserNotifications: true });
      showToast('تم تفعيل الإشعارات داخل التطبيق', 'tertiary');
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('تم تحديد جميع التنبيهات كمقروءة', 'tertiary');
  };

  const markNotificationActioned = (id: string, toastMsg: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    showToast(toastMsg, 'tertiary');
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, dismissed: true, read: true } : n)));
    showToast('تم إخفاء التنبيه');
  };

  const updateInventoryQty = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextQty = Math.max(0, item.quantity + delta);
        if (delta < 0 && nextQty <= item.lowThreshold && item.quantity > item.lowThreshold) {
          addNotification({
            title: `نقص مخزون: ${item.name}`,
            description: `الكمية المتبقية من "${item.name}" أصبحت ${nextQty} ${item.unit} فقط.`,
            categories: ['urgent', 'inventory'],
            badgeLabels: ['عاجل', 'مخزون'],
            timeLabel: 'الآن',
            icon: 'inventory_2',
            tone: 'error',
            primaryActionLabel: 'تأكيد الطلب',
            primaryActionToast: 'تمت إضافة الصنف لقائمة الشراء',
            secondaryActionLabel: 'تجاهل',
          });
        }
        return { ...item, quantity: nextQty };
      })
    );
  };

  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setInventory((prev) => [{ ...item, id: `inv-${Date.now()}` }, ...prev]);
    showToast(`تمت إضافة "${item.name}" للمخزون`, 'tertiary');
  };

  const notifyBudgetChange = (title: string, amount: number, category: string) => {
    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
    const currentSpent = expenses.reduce((s, e) => s + e.amount, 0) + amount;
    const remaining = totalIncome - currentSpent;
    const spentPct = totalIncome > 0 ? Math.round((currentSpent / totalIncome) * 100) : 0;

    if (spentPct >= 80) {
      addNotification({
        title: `تنبيه الميزانية: تجاوز ${spentPct}%`,
        description: `تم خصم ${amount} ج.م (${title} - ${category}). الرصيد المتبقي الآن ${remaining.toLocaleString('en-US')} ج.م.`,
        categories: ['urgent', 'budget'],
        badgeLabels: ['عاجل', 'ميزانية'],
        timeLabel: 'الآن',
        icon: 'account_balance_wallet',
        tone: 'error',
        primaryActionLabel: 'مراجعة الميزانية',
        primaryActionToast: 'تم الاطلاع على تنبيه الميزانية',
        secondaryActionLabel: 'تجاهل',
      });
    } else {
      addNotification({
        title: `خصم مصروف: ${title}`,
        description: `تم تصنيف "${title}" ضمن (${category}) وخصم ${amount} ج.م. المتبقي: ${remaining.toLocaleString('en-US')} ج.م.`,
        categories: ['budget'],
        badgeLabels: ['ميزانية', category],
        timeLabel: 'الآن',
        icon: 'receipt_long',
        tone: 'primary',
        primaryActionLabel: 'تمت المراجعة',
        primaryActionToast: 'تم تأكيد مراجعة المعاملة',
        secondaryActionLabel: 'إخفاء',
      });
    }
  };

  const addExpense = (exp: Omit<ExpenseItem, 'id'>) => {
    setExpenses((prev) => [{ ...exp, id: `exp-${Date.now()}` }, ...prev]);
    notifyBudgetChange(exp.title, exp.amount, exp.category);
    showToast(`تم خصم ${exp.amount} ج.م (${exp.category}) بنجاح`, 'tertiary');
  };

  const addSmartExpense = (
    rawText: string,
    overrideBeneficiary?: BeneficiaryKey
  ): ParsedSmartExpense | null => {
    const parsed = parseSmartExpense(rawText);
    if (!parsed) {
      showToast('يرجى إدخال الوصف والمبلغ مثل: غداء كشري 95 جنيه', 'error');
      return null;
    }
    const finalBeneficiary = overrideBeneficiary ?? parsed.beneficiary;
    const newExp: ExpenseItem = {
      id: `exp-${Date.now()}`,
      title: parsed.description,
      beneficiary: finalBeneficiary,
      category: parsed.category,
      store: parsed.store,
      amount: parsed.amount,
      paymentMethod: 'نقد',
      classification: 'تصنيف تلقائي',
      date: new Date().toISOString().slice(0, 10),
    };
    setExpenses((prev) => [newExp, ...prev]);
    notifyBudgetChange(parsed.description, parsed.amount, parsed.category);
    showToast(
      `تم خصم ${parsed.amount} ج.م (${parsed.description}) • الفئة: ${parsed.category}`,
      'tertiary'
    );
    return parsed;
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('تم حذف المصروف واسترجاع المبلغ للرصيد');
  };

  const addIncome = (inc: Omit<IncomeItem, 'id'>) => {
    setIncomes((prev) => [{ ...inc, id: `inc-${Date.now()}` }, ...prev]);
    addNotification({
      title: `رصيد مضاف: ${inc.amount.toLocaleString('en-US')} ج.م`,
      description: `تمت إضافة ${inc.type} (${inc.source}) إلى رصيد الأسرة المتاح.`,
      categories: ['budget'],
      badgeLabels: ['ميزانية', inc.type],
      timeLabel: 'الآن',
      icon: 'account_balance_wallet',
      tone: 'tertiary',
      primaryActionLabel: 'تمت المراجعة',
      primaryActionToast: 'تم تأكيد الرصيد الجديد',
      secondaryActionLabel: 'إخفاء',
    });
    showToast('تم إضافة الرصيد المستلم بنجاح', 'tertiary');
  };

  const toggleGiftStatus = (id: string) => {
    setGifts((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, status: g.status === 'تم الاستلام' ? 'قيد الانتظار' : 'تم الاستلام' }
          : g
      )
    );
  };

  const addGift = (g: Omit<GiftItem, 'id'>) => {
    setGifts((prev) => [{ ...g, id: `g-${Date.now()}` }, ...prev]);
    showToast('تمت إضافة الهدية بنجاح', 'tertiary');
  };

  const addMemory = (mem: Omit<MemoryItem, 'id'>) => {
    setMemories((prev) => [{ ...mem, id: `mem-${Date.now()}` }, ...prev]);
    showToast('تم حفظ الذكرى في ألبوم العائلة', 'tertiary');
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
      const target = updated.find((t) => t.id === id);
      if (target?.completed) {
        const allDone = updated.every((t) => t.completed);
        if (allDone) {
          showToast('أحسنت! تم إنجاز جميع مهام اليوم بنجاح', 'tertiary');
          dispatchBrowserNotification('مهام اليوم مكتملة', 'تم إنجاز جميع المهام المسجلة لهذا اليوم.');
        } else {
          showToast(`تم إتمام مهمة: ${target.title}`, 'tertiary');
        }
      }
      return updated;
    });
  };

  const addTodo = (todo: Omit<TodoItem, 'id'>) => {
    setTodos((prev) => [{ ...todo, id: `td-${Date.now()}` }, ...prev]);
    showToast('تمت إضافة المهمة بنجاح', 'tertiary');
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    showToast('تم حذف المهمة');
  };

  const addCalendarEvent = (evt: Omit<CalendarEventItem, 'id'>) => {
    setCalendarEvents((prev) => [{ ...evt, id: `ce-${Date.now()}` }, ...prev]);
    showToast('تمت إضافة الحدث إلى التقويم', 'tertiary');
  };

  const setTheme = (theme: ThemeChoice) => {
    setSettings((prev) => ({ ...prev, theme }));
    const label = theme === 'navy' ? 'الكحلي الملكي المطور' : 'اللؤلؤي الفاتح';
    showToast(`تم تحديد ثيم: ${label}`, 'primary');
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const triggerCloudSync = () => {
    setSettings((prev) => ({
      ...prev,
      lastSyncLabel: 'الآن',
      cloudSyncEnabled: true,
    }));
    showToast('تمت المزامنة السحابية بنجاح', 'tertiary');
  };

  const exportCsvReport = () => {
    const rows = [
      ['النوع', 'العنوان / البيان', 'المستفيد', 'التفاصيل / المبلغ', 'التاريخ'],
      ...careLogs.map((c) => ['رعاية', c.title, c.child, c.details, c.timestamp]),
      ...expenses.map((e) => ['مصروف', e.title, e.beneficiary, `${e.amount} ج.م`, e.date]),
      ...incomes.map((i) => ['رصيد مستلم', i.type, i.source, `${i.amount} ج.م`, i.date]),
      ...appointments.map((a) => ['موعد طبي', a.title, a.beneficiary, `${a.location} (${a.status})`, a.date]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rafiq-al-tifl-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('تم تنزيل ملف البيانات بصيغة Excel/CSV بنجاح', 'tertiary');
  };

  const loginUser = (provider: string, email?: string) => {
    setIsAuthenticated(true);
    setActiveScreen('home');
    showToast(
      email ? `تم تسجيل الدخول بالبريد (${email})` : `تم تسجيل الدخول عبر ${provider}`,
      'tertiary'
    );
  };

  const logoutUser = () => {
    setIsAuthenticated(false);
    setActiveScreen('auth');
  };

  return (
    <AppContext.Provider
      value={{
        activeScreen,
        previousScreen,
        navigate,
        goBack,
        editingAppointmentId,
        transactionInitialMode,
        activeBeneficiary,
        setActiveBeneficiary,
        members,
        addMember,
        updateMember,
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
        appointments,
        saveAppointment,
        deleteAppointment,
        labRecords,
        addLabRecord,
        vaccinations,
        toggleVaccination,
        doctorQuestions,
        addDoctorQuestion,
        removeDoctorQuestion,
        notifications,
        markAllNotificationsRead,
        markNotificationActioned,
        dismissNotification,
        addNotification,
        restoreNotifications,
        requestBrowserNotifications,
        inventory,
        updateInventoryQty,
        addInventoryItem,
        expenses,
        addExpense,
        addSmartExpense,
        deleteExpense,
        incomes,
        addIncome,
        gifts,
        toggleGiftStatus,
        addGift,
        memories,
        addMemory,
        todos,
        toggleTodo,
        addTodo,
        deleteTodo,
        calendarEvents,
        addCalendarEvent,
        settings,
        setTheme,
        updateSettings,
        triggerCloudSync,
        exportCsvReport,
        toast,
        showToast,
        isAuthenticated,
        loginUser,
        logoutUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
