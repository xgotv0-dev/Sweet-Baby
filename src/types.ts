export type MainTab = 'home' | 'care' | 'medical' | 'budget' | 'memories';

export type ScreenId =
  | MainTab
  | 'notifications'
  | 'settings'
  | 'ocr'
  | 'appointment-form'
  | 'pdf-preview'
  | 'transaction-form'
  | 'auth';

export type BeneficiaryKey = 'آدم' | 'ليلى' | 'الأب' | 'الأم' | 'البيت';

export type ThemeChoice = 'navy' | 'pearl';

export interface FamilyMember {
  id: string;
  name: string;
  role: 'أب' | 'أم' | 'طفل' | 'توأم' | 'البيت';
  shortName: BeneficiaryKey;
  subtitle: string;
  statusLabel: string;
  statusHighlight?: boolean;
  icon: string;
  accentColor: 'primary' | 'secondary' | 'tertiary';
  bloodType?: string;
  ageText?: string;
  ageMonths?: number;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
  allergies?: string;
  fileNumber?: string;
  metric1Label: string;
  metric1Value: string;
  metric2Label: string;
  metric2Value: string;
  metric3Label?: string;
  metric3Value?: string;
  isPrimaryCaregiver?: boolean;
  avatarUrl?: string;
}

export interface CareLog {
  id: string;
  child: 'آدم' | 'ليلى' | 'التوأم معاً';
  type: 'feeding' | 'sleep' | 'diaper' | 'growth' | 'medicine';
  title: string;
  details: string;
  timestamp: string;
  diaperKind?: 'مبللة' | 'متسخة' | 'مختلطة';
  amountMl?: number;
  durationMinutes?: number;
  feedingSide?: 'يمين' | 'يسار' | 'صناعي';
}

export interface GrowthMilestone {
  id: string;
  title: string;
  subtitle: string;
  child: 'آدم' | 'ليلى';
  category: string;
  achieved: boolean;
  icon: string;
}

export interface GeneratedGrowthItem {
  title: string;
  category: string;
  tip: string;
}

export interface MedicalAppointment {
  id: string;
  beneficiary: BeneficiaryKey;
  visitCategory: 'doctor' | 'labs' | 'other';
  visitSubType: string;
  title: string;
  location: string;
  date: string;
  time: string;
  status: 'حجز قادم' | 'تم' | 'مؤجل' | 'ملغي';
  notes: string;
}

export interface LabRecord {
  id: string;
  docType: 'lab' | 'report';
  beneficiary: string;
  title: string;
  date: string;
  doctor: string;
  result: string;
  prescription: string;
  status: 'normal' | 'followup' | 'urgent';
  fileName?: string;
  imageUrl?: string;
  valueDisplay?: string;
  normalRange?: string;
}

export interface VaccinationItem {
  id: string;
  child: 'آدم' | 'ليلى';
  title: string;
  details: string;
  status: 'مكتمل' | 'قادم';
  dueText: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  categories: ('urgent' | 'medical' | 'inventory' | 'budget')[];
  badgeLabels: string[];
  timeLabel: string;
  icon: string;
  tone: 'error' | 'primary' | 'tertiary' | 'secondary';
  primaryActionLabel: string;
  primaryActionToast: string;
  secondaryActionLabel: string;
  read: boolean;
  dismissed: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  beneficiary: string;
  unit: 'عبوة' | 'كيس' | 'قطعة' | 'علبة' | 'لتر';
  quantity: number;
  lowThreshold: number;
}

export interface ExpenseItem {
  id: string;
  title: string;
  beneficiary: BeneficiaryKey | 'الأطفال';
  category: string;
  store: string;
  amount: number;
  paymentMethod: 'نقد' | 'تحويل إنستا' | 'تحويل محفظة';
  classification: 'تصنيف تلقائي' | 'تصنيف يدوي';
  date: string;
  notes?: string;
}

export interface IncomeItem {
  id: string;
  type: 'راتب شهري' | 'سلفة من شخص';
  amount: number;
  source: string;
  date: string;
  notes?: string;
}

export interface GiftItem {
  id: string;
  beneficiary: string;
  personName: string;
  relation: string;
  amount: number;
  status: 'تم الاستلام' | 'قيد الانتظار';
}

export interface MemoryItem {
  id: string;
  tag: string;
  dateLabel: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface TodoItem {
  id: string;
  title: string;
  assignee: string;
  priorityOrTime: string;
  dueTag: string;
  completed: boolean;
}

export interface CalendarEventItem {
  id: string;
  day: number;
  title: string;
  dateLabel: string;
  tag: '#تطعيمات' | '#إنجازات' | '#مواعيد_طبية' | '#مناسبات';
  icon: string;
  tone: 'tertiary' | 'primary' | 'secondary';
}

export interface AppSettings {
  theme: ThemeChoice;
  feedingSleepAlerts: boolean;
  dualCalendar: boolean;
  biometricLock: boolean;
  browserNotifications: boolean;
  cloudSyncEnabled: boolean;
  lastSyncLabel: string;
  storageUsedMb: number;
}
