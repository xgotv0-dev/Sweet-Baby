import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const AuthScreen: React.FC = () => {
  const { settings, updateSettings, loginUser, goBack } = useApp();
  const [email, setEmail] = useState('');

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    loginUser('البريد الإلكتروني', email.trim());
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden bg-background text-on-background">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-primary-container/10 blur-3xl" />
        <div className="absolute top-1/2 -left-24 w-72 h-72 rounded-full bg-secondary-container/10 blur-3xl" />
      </div>

      {/* Back Bar */}
      <div className="relative z-10 w-full max-w-md mx-auto px-5 pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          className="h-10 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface cursor-pointer font-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          <span>العودة للتطبيق</span>
        </button>
      </div>

      {/* Main Content Container */}
      <main className="relative z-10 w-full max-w-md mx-auto px-5 py-6 flex-1 flex flex-col justify-center gap-6">
        {/* Brand Header */}
        <section className="flex flex-col items-center text-center gap-4">
          <div className="relative flex items-center justify-center w-20 h-20 rounded-xl bg-surface-container-low border border-outline-variant/50 shadow-lg">
            <div className="absolute inset-0 rounded-xl bg-primary-container/10 blur-md" />
            <span
              className="material-symbols-outlined material-symbols-filled text-primary relative z-10"
              style={{ fontSize: '40px' }}
            >
              child_care
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-headline-lg text-primary tracking-tight">رفيق الطفل</h1>
            <p className="font-body-md text-on-surface-variant max-w-xs mx-auto">
              رفيقك الهادئ لإدارة شؤون طفلك وعائلتك؛ من تتبع النمو والتغذية إلى السجل الطبي والذكريات، في مكان واحد آمن.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 font-label-sm text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-primary text-[15px]">bedtime</span>
              متابعة النوم والرضاعة
            </span>
            <span className="text-outline-variant">·</span>
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-secondary text-[15px]">
                medical_services
              </span>
              السجل الطبي
            </span>
            <span className="text-outline-variant">·</span>
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-tertiary text-[15px]">
                photo_library
              </span>
              ألبوم العائلة
            </span>
          </div>
        </section>

        {/* Login & Authentication Card */}
        <section className="bg-surface-container-low border border-outline-variant/50 rounded-2xl p-6 shadow-lg flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-sm text-on-surface">تسجيل الدخول</h2>
            <span className="font-label-sm text-primary font-semibold">حساب العائلة</span>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => loginUser('Apple')}
              className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/50 flex items-center justify-center gap-3 font-label-lg text-on-surface transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <svg aria-hidden="true" className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              <span>المتابعة باستخدام Apple</span>
            </button>

            <button
              type="button"
              onClick={() => loginUser('Google')}
              className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/50 flex items-center justify-center gap-3 font-label-lg text-on-surface transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.25 2.69 1.28 6.61l3.66 2.84C5.8 6.86 8.65 5 12 5z"
                  fill="#EA4335"
                />
                <path
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.51-1.14 2.79-2.4 3.65l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.79z"
                  fill="#4285F4"
                />
                <path
                  d="M4.94 14.55c-.22-.66-.35-1.36-.35-2.05s.13-1.39.35-2.05L1.28 7.61C.47 9.23 0 11.06 0 13s.47 3.77 1.28 5.39l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.73-2.9c-1.08.72-2.45 1.16-4.2 1.16-3.35 0-6.2-1.86-7.06-4.45l-3.66 2.84C3.25 21.31 7.31 24 12 24z"
                  fill="#34A853"
                />
              </svg>
              <span>المتابعة باستخدام Google</span>
            </button>
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-outline-variant/40" />
            <span className="flex-shrink mx-3 font-label-sm text-on-surface-variant">
              أو عبر البريد الإلكتروني
            </span>
            <div className="flex-grow border-t border-outline-variant/40" />
          </div>

          <form onSubmit={handleEmailLogin} className="flex flex-col gap-3">
            <div className="relative">
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                mail
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="البريد الإلكتروني"
                placeholder="البريد الإلكتروني"
                className="w-full h-12 pr-11 pl-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-on-surface placeholder:text-on-surface-variant/60 font-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed font-label-lg font-bold flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 shadow-md cursor-pointer"
            >
              <span>متابعة بالبريد الإلكتروني</span>
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
          </form>
        </section>

        {/* Secure Cloud Sync Option Card */}
        <section className="bg-surface-container border border-outline-variant/50 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-tertiary/15 flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined material-symbols-filled text-tertiary text-[22px]">
                cloud_done
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <h3 className="font-title-md text-on-surface">المزامنة السحابية الآمنة</h3>
                <span
                  className={`font-label-sm font-semibold ${
                    settings.cloudSyncEnabled ? 'text-tertiary' : 'text-on-surface-variant'
                  }`}
                >
                  · {settings.cloudSyncEnabled ? 'مفعّلة' : 'غير مفعّلة'}
                </span>
              </div>
              <p className="font-body-sm text-on-surface-variant">
                حفظ مشفر لسجلات الطفل ومشاركتها بأمان بين أجهزة الوالدين.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.cloudSyncEnabled}
            aria-label="تفعيل المزامنة السحابية الآمنة"
            onClick={() => updateSettings({ cloudSyncEnabled: !settings.cloudSyncEnabled })}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
              settings.cloudSyncEnabled ? 'bg-primary-container' : 'bg-surface-container-highest'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-on-primary-fixed shadow ring-0 transition duration-200 ease-in-out ${
                settings.cloudSyncEnabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>
      </main>

      {/* Privacy Footer */}
      <footer className="relative z-10 w-full max-w-md mx-auto px-5 pb-6 text-center">
        <p className="inline-flex items-center justify-center gap-1.5 font-body-sm text-on-surface-variant/80">
          <span className="material-symbols-outlined text-primary text-[16px]">lock</span>
          <span>بيانات عائلتك محمية بتشفير متقدم وفق أعلى معايير الخصوصية</span>
        </p>
      </footer>
    </div>
  );
};
