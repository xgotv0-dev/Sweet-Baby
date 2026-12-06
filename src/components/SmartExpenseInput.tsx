import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BeneficiaryKey } from '../types';
import { parseSmartExpense } from '../utils/smartExpenseParser';

interface SmartExpenseInputProps {
  beneficiaryOverride?: BeneficiaryKey;
  compact?: boolean;
}

const EXAMPLE_PROMPTS = [
  'غداء كشري 95 جنيه',
  'أوبر مشوار 120 جنيه',
  'فاتورة كهرباء 380 جنيه',
  'تسوق ملابس للأطفال 450 جنيه',
];

export const SmartExpenseInput: React.FC<SmartExpenseInputProps> = ({
  beneficiaryOverride,
  compact = false,
}) => {
  const { addSmartExpense } = useApp();
  const [text, setText] = useState('');

  const livePreview = useMemo(() => parseSmartExpense(text), [text]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSmartExpense(text, beneficiaryOverride);
    if (res) {
      setText('');
    }
  };

  return (
    <div className="space-y-2.5">
      <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-primary text-[19px] pointer-events-none">
            auto_awesome
          </span>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="أدخل مصروفاً يومياً (مثال: غداء كشري 95 جنيه)..."
            aria-label="إدخال مصروف يومي ذكي"
            className={`w-full pr-10 pl-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/65 focus:outline-none focus:border-primary transition-colors ${
              compact ? 'h-10 font-body-sm' : 'h-12 font-body-md'
            }`}
          />
        </div>
        <button
          type="submit"
          className={`px-4 rounded-xl bg-primary-container hover:bg-primary text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer ${
            compact ? 'h-10' : 'h-12'
          }`}
        >
          <span>إرسال</span>
          <span className="material-symbols-outlined text-[18px]">send</span>
        </button>
      </form>

      {/* Live Preview of Extracted Amount & Smart Classification */}
      {livePreview ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-container-high border border-primary/30 text-on-surface font-body-sm">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-tertiary font-semibold">تصنيف تلقائي: {livePreview.category}</span>
            <span className="text-on-surface-variant">·</span>
            <span className="text-on-surface">{livePreview.description}</span>
          </div>
          <span className="font-label-lg text-primary tabular-nums">
            -{livePreview.amount.toLocaleString('en-US')} ج.م
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="font-label-sm text-on-surface-variant shrink-0">جرّب:</span>
          {EXAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setText(sample)}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/30 hover:border-primary/50 font-label-sm text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
