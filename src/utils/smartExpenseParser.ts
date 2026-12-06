import { BeneficiaryKey } from '../types';

export const EXPENSE_CATEGORIES = [
  'مطاعم ومقاهي',
  'مواصلات',
  'فواتير',
  'تسوق',
  'حفاضات وعناية',
  'حليب وتغذية',
  'رعاية طبية وأدوية',
  'ملابس ومستلزمات',
  'مقاضي البيت',
] as const;

export interface ParsedSmartExpense {
  amount: number;
  description: string;
  category: string;
  beneficiary: BeneficiaryKey | 'الأطفال';
  store: string;
}

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٫': '.',
};

export function normalizeDigits(text: string): string {
  return text.replace(/[٠-٩۰-۹٫]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch);
}

const CATEGORY_RULES: { category: string; keywords: string[] }[] = [
  {
    category: 'مطاعم ومقاهي',
    keywords: [
      'كشري',
      'غداء',
      'غدا',
      'عشاء',
      'عشا',
      'فطار',
      'إفطار',
      'افطار',
      'مطعم',
      'مقهى',
      'كافيه',
      'قهوة',
      'نسكافيه',
      'شاي',
      'عصير',
      'بيتزا',
      'برجر',
      'شاورما',
      'ساندوتش',
      'سندوتش',
      'فول',
      'طعمية',
      'كباب',
      'مشويات',
      'أكل',
      'اكل',
      'وجبة',
      'حلويات',
      'آيس كريم',
      'ايس كريم',
      'دليفري',
      'طلبات',
    ],
  },
  {
    category: 'مواصلات',
    keywords: [
      'أوبر',
      'اوبر',
      'كريم',
      'ديدي',
      'اندرايف',
      'مواصلات',
      'تاكسي',
      'مترو',
      'ميكروباص',
      'أتوبيس',
      'اتوبيس',
      'باص',
      'بنزين',
      'سولار',
      'تفويل',
      'توصيل',
      'توصيلة',
      'مشوار',
      'قطار',
      'سفر',
      'ركنة',
      'جراج',
      'كارته',
      'كارتة',
    ],
  },
  {
    category: 'فواتير',
    keywords: [
      'فاتورة',
      'فواتير',
      'كهرباء',
      'نور',
      'مياه',
      'مية',
      'غاز',
      'إنترنت',
      'انترنت',
      'نت',
      'واي فاي',
      'باقة',
      'شحن',
      'رصيد',
      'موبايل',
      'تليفون',
      'هاتف',
      'إيجار',
      'ايجار',
      'صيانة',
      'اشتراك',
      'قسط',
      'ضريبة',
    ],
  },
  {
    category: 'حفاضات وعناية',
    keywords: ['حفاض', 'حفاضات', 'بامبرز', 'مناديل', 'شامبو', 'لوشن', 'كريم أطفال'],
  },
  {
    category: 'حليب وتغذية',
    keywords: ['حليب أطفال', 'لبن أطفال', 'سيريلاك', 'ببرونة', 'رضاعة', 'تركيبة'],
  },
  {
    category: 'رعاية طبية وأدوية',
    keywords: [
      'صيدلية',
      'دواء',
      'علاج',
      'فيتامين',
      'طبيب',
      'دكتور',
      'عيادة',
      'كشف',
      'تحليل',
      'أشعة',
      'تطعيم',
      'مستشفى',
    ],
  },
  {
    category: 'تسوق',
    keywords: [
      'تسوق',
      'شوبنج',
      'مول',
      'سوبرماركت',
      'سوبر ماركت',
      'كارفور',
      'هايبر',
      'شراء',
      'مشتريات',
      'ملابس',
      'بنطلون',
      'تيشيرت',
      'فستان',
      'حذاء',
      'جزمة',
      'شنطة',
      'لعبة',
      'ألعاب',
      'العاب',
      'هدية',
      'مقاضي',
      'خضار',
      'فاكهة',
      'لحمة',
      'فراخ',
      'خبز',
      'عيش',
      'بقالة',
      'أمازون',
      'امازون',
      'نون',
    ],
  },
];

export function classifyExpenseCategory(text: string): string {
  const normalized = normalizeDigits(text).toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
      return rule.category;
    }
  }
  return 'تسوق';
}

export function detectBeneficiary(text: string, category: string): BeneficiaryKey | 'الأطفال' {
  const normalized = text.trim();
  if (normalized.includes('آدم') || normalized.includes('ادم')) return 'آدم';
  if (normalized.includes('ليلى') || normalized.includes('ليلي')) return 'ليلى';
  if (normalized.includes('الأطفال') || normalized.includes('اطفال') || normalized.includes('التوأم')) {
    return 'الأطفال';
  }
  if (normalized.includes('الأم') || normalized.includes('ماما') || normalized.includes('سارة')) {
    return 'الأم';
  }
  if (normalized.includes('الأب') || normalized.includes('بابا') || normalized.includes('خالد')) {
    return 'الأب';
  }
  if (
    category === 'فواتير' ||
    category === 'مقاضي البيت' ||
    normalized.includes('البيت') ||
    normalized.includes('المنزل')
  ) {
    return 'البيت';
  }
  if (category === 'حفاضات وعناية' || category === 'حليب وتغذية') {
    return 'الأطفال';
  }
  if (category === 'مطاعم ومقاهي' || category === 'مواصلات') {
    return 'الأب';
  }
  return 'البيت';
}

export function parseSmartExpense(rawInput: string): ParsedSmartExpense | null {
  const normalized = normalizeDigits(rawInput).trim();
  if (!normalized) return null;

  const numberMatches = normalized.match(/\d+(?:[.,]\d+)?/g);
  if (!numberMatches || numberMatches.length === 0) {
    return null;
  }

  // Pick the last or largest number that looks like the price
  const rawNumber = numberMatches[numberMatches.length - 1].replace(',', '.');
  const amount = Number.parseFloat(rawNumber);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  // Remove the extracted amount and currency words to produce clean description
  const lastIndex = normalized.lastIndexOf(numberMatches[numberMatches.length - 1]);
  const withoutAmount =
    lastIndex >= 0
      ? (
          normalized.slice(0, lastIndex) +
          ' ' +
          normalized.slice(lastIndex + numberMatches[numberMatches.length - 1].length)
        ).trim()
      : normalized;

  const cleanedDescription = withoutAmount
    .replace(/(?:ج\.?\s*م|جنيهات|جنيه|جنية|جم|ريال|ر\.س|egp|sar)/gi, ' ')
    .replace(/\bبـ\b|\bب\s+(?=\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[-–—:،\s]+|[-–—:،\s]+$/g, '')
    .trim();

  const category = classifyExpenseCategory(cleanedDescription || normalized);
  const description = cleanedDescription || category;
  const beneficiary = detectBeneficiary(normalized, category);

  return {
    amount,
    description,
    category,
    beneficiary,
    store: description,
  };
}
