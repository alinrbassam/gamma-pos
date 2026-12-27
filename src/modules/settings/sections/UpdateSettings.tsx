import React, { useState, useEffect } from 'react';
import { useCommercialStore } from '@stores/useCommercialStore';
import { useLanguageStore } from '@stores/useLanguageStore';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { RefreshCw, CheckCircle2, Download, Sparkles, ShieldCheck } from 'lucide-react';

const VERSION_CHANGELOG: Record<string, { en: string[]; ar: string[] }> = {
  '1.0.22': {
    en: [
      'Split Table Payment (Dine-In): Guests can now pay only their selected items and quantities from a table — prints a receipt for their portion, records exact COGS/P&L, and keeps the remaining unpaid items active on the table for their friends.',
      'Quick Price Edit on Table Orders: Inline editable L.L. price box on every item inside the Add Items to Table modal with 1-click Reset.',
      'Exact L.L. Price Entry: Removed 1,000-L.L. price snapping so any exact LBP price (e.g. 1,100, 1,200, 1,250 L.L.) is preserved everywhere in POS, Product Form, and startup checks.',
    ],
    ar: [
      'تقسيم حساب الطاولة (دفع جزئي): يمكن للزبون الآن دفع الأصناف والكميات الخاصة به فقط من الطاولة — مع طباعة فاتورة لطلبه فقط، تسجيل التكلفة والأرباح بدقة، وإبقاء باقي الأصناف مفتوحة على الطاولة لأصدقائه.',
      'تعديل سريع للأسعار داخل الطاولات: خانة سعر بالليرة اللبنانية قابلة للتعديل مباشرة لكل صنف عند الإضافة إلى الطاولة مع زر إعادة السعر الافتراضي.',
      'إدخال دقيق للأسعار بالليرة: إزالة تقريب الـ 1,000 ليرة ليتم حفظ أي مبلغ دقيق (مثل 1,100 أو 1,200 ل.ل) بدقة تامة في نقطة البيع والمنتجات.',
    ],
  },
  '1.0.21': {
    en: [
      'Visual Financial P&L Dashboard: Added 3 interactive Donut/Pie Charts (Revenue Split, Revenue by Department, and Operating Expenses Breakdown).',
      'Percentages Everywhere: Added COGS %, Gross Margin %, Operating Expenses %, and Net Profit Margin % badges and visual progress bars on every KPI card and P&L line.',
      'Quick Date Range Filters: 1-click presets for Today, 7 Days, This Month, and 30 Days on the Financial P&L page.',
    ],
    ar: [
      'لوحة أرباح وخسائر مرئية (P&L): إضافة 3 مخططات دائرية تفاعلية (توزيع الإيرادات والأرباح، الإيرادات حسب القسم، وتوزيع المصاريف التشغيلية).',
      'نسب مئوية تفصيلية: عرض نسب تكلفة البضاعة، مجمل الربح، المصاريف، وهامش صافي الربح مع أشرطة تقدم مرئية في كل بطاقة وبند.',
      'فلاتر تواريخ سريعة: أزرار بضغطة واحدة لليوم، آخر 7 أيام، هذا الشهر، وآخر 30 يوماً.',
    ],
  },
  '1.0.20': {
    en: [
      'Full-Width 80mm Native Thermal Printing: Dedicated Electron thermal print window with zero margins and exact 80mm roll sizing — fixes tiny scaled receipts and blank top space.',
      'Crisp High-Contrast Thermal Layout: Edge-to-edge bold black text, solid black store banner, and exact receipt height for Receipts, Z-Reports, and Printer Test.',
    ],
    ar: [
      'طباعة حرارية 80 مم بعرض كامل: محرك طباعة مخصص بدون هوامش وبمقاس رول 80 مم دقيق لمنع تصغير الفاتورة أو ترك فراغ أعلى الورقة.',
      'وضوح فائق للطباعة: خطوط سوداء داكنة وعريضة وترويسة سوداء واضحة لفواتير المبيعات وتقرير Z-Report واختبار الطابعة.',
    ],
  },
  '1.0.19': {
    en: [
      'Lebanese Pound (L.L.) Only System: Removed all USD ($) displays, inputs, and exchange rate prompts across POS, Tables, PlayStation, Inventory, Purchasing, Expenses, Debts, Closeout, and Reports.',
      'Exact L.L. Precision & Auto-Healing: Upgraded internal math to 6-decimal precision and added automatic startup healing so products, old sales, and P&L never lose 100-500 L.L. to rounding.',
      'Accurate Dine-In & PlayStation COGS: Dine-In tables and PlayStation checkouts now record exact product cost for Profit & Loss statements, with automatic backfill for existing sales.',
      'Hookah Cost Tracking: Added Full Shisha Cost (L.L.) and Head Refill Cost (L.L.) in Hookah Settings for accurate shisha profit margins.',
      'Modern Café 80mm Thermal Receipt: Full-width crisp black receipt template with inverted store header banner, framed order badge, 3-column item table, and zero-margin 80mm print layout.',
    ],
    ar: [
      'نظام بالليرة اللبنانية (ل.ل) بالكامل: إزالة الدولار وسعر الصرف من جميع شاشات نقطة البيع والطاولات والبلايستيشن والمخزون والمشتريات والمصاريف والديون وتقفيل اليومية والتقارير.',
      'دقة تامة بالليرة وتصحيح تلقائي: ترقية الحسابات الداخلية إلى 6 خانات عشرية مع تصحيح تلقائي عند التشغيل لمنع أي فارق تقريب (مثل 999,900 بدلاً من 1,000,000 ل.ل).',
      'حساب دقيق لتكلفة البضاعة (COGS): تسجيل تكلفة الأصناف بدقة في فواتير الطاولات وصالة البلايستيشن مع تصحيح تلقائي للفواتير السابقة في تقرير الأرباح والخسائر.',
      'تكلفة الأراكيل (الشيشة): إضافة حقول تكلفة الأركيلة الكاملة وتكلفة تغيير الراس بالليرة اللبنانية لحساب صافي أرباح الأراكيل بدقة.',
      'تصميم فاتورة حرارية 80 مم عصري (Modern Café): ترويسة سوداء واضحة، شارة نوع الطلب، جدول أصناف من 3 أعمدة، وطباعة عريضة داكنة بدون هوامش زائدة.',
    ],
  },
  '1.0.18': {
    en: [
      'Daily Closeout & Z-Report (تقفيل اليومية والكاش): Comprehensive end-of-day register closing and 80mm thermal Z-report with cashier reconciliation.',
      'Department Revenue Breakdown: Separate totals for Takeaway POS, Dine-In Tables (☕), and PlayStation Lounge (🎮).',
      'Database Backup Import & Disaster Recovery: 1-click database restore with automatic pre-restore safety snapshot.',
      'Clean POS Numpad: Removed fast cash clutter to provide immediate full-size quantity keypad.',
      'Advanced Inventory Movement Filters: Fast date presets (Today, Yesterday, 7 Days, Month) and movement type filtering.',
    ],
    ar: [
      'تقفيل اليومية والكاش (تقرير Z): إقفال مالي شامل لنهاية الوردية وطباعة تقرير Z حراري 80 مم مع مطابقة نقدية الدرج.',
      'تفصيل المبيعات حسب الأقسام: إيرادات مستقلة للطلبات المباشرة، طاولات الصالة (☕)، وصالة البلايستيشن (🎮).',
      'استيراد واستعادة النسخ الاحتياطية: استرجاع مباشر لقاعدة البيانات مع أخذ نسخة أمان احتياطية تلقائياً قبل الاستعادة.',
      'لوحة أرقام نقطة بيع مريحة: إزالة أزرار الكاش السريع لتوفير مساحة كاملة للوحة التحكم بالكميات.',
      'فلاتر متقدمة لحركة المخزون: فلاتر سريعة للتواريخ (اليوم، أمس، 7 أيام، الشهر) وفلترة دقيقة حسب نوع الحركة.',
    ],
  },
  '1.0.17': {
    en: [
      'Barcode Scanner Support: Plug-and-play USB & wireless barcode scanner integration for instant product checkout.',
      'Scan Anywhere in POS: Point & pull the trigger anywhere on the POS screen to immediately add items to cart.',
      'Audio & Visual Scan Feedback: Crisp POS confirmation beep sound and instant on-screen notification.',
      'Barcode Inventory Field: Easily scan or enter barcodes when creating or editing cafeteria products.',
    ],
    ar: [
      'دعم ماسح الباركود: ربط فوري لماسحات الباركود السلكية واللاسلكية (USB) للبيع السريع.',
      'مسح تلقائي من أي مكان: وجّه الماسح واضغط في شاشة نقطة البيع لإضافة الصنف فوراً إلى السلة دون الحاجة لتحديد خانة البحث.',
      'تنبيه صوتي وبصري عند المسح: صوت تأكيد فوري ورسالة عائمة توضح اسم المنتج وسعره المضاف.',
      'حقل الباركود في إدارة المنتجات: إمكانية مسح أو كتابة الباركود بسهولة عند إضافة أو تعديل أي صنف.',
    ],
  },
  '1.0.16': {
    en: [
      'Exact Product LBP Pricing: Fixed cent-truncation so entered LBP prices (e.g. 30,000 L.L) never lose 300 L.L ($0.33 vs $0.333333).',
      'Automatic Price Healing: Existing catalog items with fractional truncation are automatically corrected on startup and in POS.',
      'POS & Cart Perfect Match: Menu cards, cart items, and line subtotals display and charge exact round LBP amounts.',
    ],
    ar: [
      'دقة تامة لأسعار المنتجات بالليرة: معالجة تقريب السنتات لضمان عدم ضياع أي ليرة (مثل 30,000 ل.ل تظهر 30,000 ل.ل بدقة تامة دون نقص 300 ليرة).',
      'تصحيح تلقائي للمنتجات الحالية: معالجة تلقائية لأي منتج تم حفظه مسبقاً بفارق تقريب السنتات عند بدء التشغيل وشاشة البيع.',
      'تطابق تام في نقطة البيع والسلة: بطاقات الأصناف والسلة ومجاميع الفواتير متطابقة بالليرة دون أي كسور.',
    ],
  },
  '1.0.15': {
    en: [
      'Live Version Synchronization: Sidebar top header badge now always displays the exact active version installed.',
      'Config Persistence Fix: Runtime app version is decoupled from static store configuration.',
    ],
    ar: [
      'مزامنة شارة الإصدار: يعرض الشعار في أعلى القائمة الجانبية رقم الإصدار المثبت الفعلي بدقة.',
      'فصل إعدادات المتجر عن رقم الإصدار: منع ثبات رقم الإصدار على قيم سابقة في ملف الإعدادات.',
    ],
  },
  '1.0.14': {
    en: [
      'PS5 1-Hour Round Up: Automatic full hour billing with a 5-minute grace period buffer.',
      'Editable PS5 Gaming Price: Override and adjust gaming time cost directly at checkout with 1-click hour presets.',
      'Table Transfers: Customize gaming charges before transferring active console sessions to dine-in tables.',
    ],
    ar: [
      'احتساب ساعة كاملة للبلايستيشن: احتساب الساعة كاملة تلقائياً مع مهلة سماح 5 دقائق.',
      'تعديل سعر وقت اللعب: إمكانية تعديل سعر الجلسة مباشرة عند الدفع أو بضغطة زر لساعة أو ساعتين.',
      'تحويل مرن للطاولات: إمكانية تعديل سعر وقت اللعب قبل تحويل الحساب لطاولة الصالة.',
    ],
  },
  '1.0.13': {
    en: [
      'Zero Input Latency: Fixed keyboard typing delay and click freezing on modal dialogs.',
      'Smooth Background Updates: Throttled download event stream to eliminate Chromium thread starvation.',
      'Real-time Counter Optimization: Stopwatch ticks pause cleanly during active modals to protect focus.',
    ],
    ar: [
      'سرعة واستجابة فورية للكتابة: معالجة التأخير والتعليق عند إدخال البيانات في النوافذ المنبثقة.',
      'تحديثات خلفية انسيابية: ضبط تحميل التحديثات دون أي استهلاك زائد لمعالج الواجهة.',
      'تحسين العدادات الحية: إيقاف تحديثات المؤقت مؤقتاً أثناء فتح النوافذ لمنع إعادة تحميل الصفحة.',
    ],
  },
  '1.0.12': {
    en: [
      'Exact LBP Precision: Fixed rounding discrepancy so typed LBP amounts (e.g. 100,000 L.L) match Grand Total exactly.',
      'Synchronized Payment Modal: Exact integer LBP due amount and payment validation.',
    ],
    ar: [
      'دقة احتساب الليرة اللبنانية: إصلاح تقريب المجموع ليطابق سعر الصنف بالليرة بدقة تامة (مثل 100,000 ل.ل دون أي نقص).',
      'مزامنة شاشة الدفع: تطابق دقيق للمبلغ المطلوب والدفع بالليرة اللبنانية.',
    ],
  },
  '1.0.11': {
    en: [
      'LBP Cart Price Editing: Edit cart item prices directly in Lebanese Pounds (e.g. 135,000 L.L) with automatic USD calculation ($1.50).',
      'Clean Release Notes: Human-readable changelog display with private OTA channel.',
      'Discount LBP Conversion: Real-time Lebanese Pound equivalent for order discounts.',
    ],
    ar: [
      'تعديل سعر الصنف بالسلة بالليرة اللبنانية: إمكانية كتابة السعر مباشرة بالليرة (مثل 135,000 ل.ل) مع التحويل التلقائي للدولار ($1.50).',
      'ملاحظات إصدار نظيفة ومبوبة: عرض المزايا والتحسينات بنقاط واضحة دون إظهار أي روابط خارجية.',
      'معادل الخصم بالليرة: إظهار قيمة الخصم بالليرة اللبنانية فوراً إلى جانب الدولار.',
    ],
  },
  '1.0.10': {
    en: [
      'Editable Business Branding: Change your store name in Settings to update Sidebar, Login, and Receipts in real time.',
      'LBP Cart Price Editing: Change cart item prices directly in Lebanese Pounds (L.L) with automatic USD conversion.',
      'Thermal Receipt Printer: Full Windows print spooler integration with instant 1-click Test Print tool.',
      'Arabic Product Name: Dedicated Arabic naming field with full RTL support in inventory master records.',
      'Terminology Updates: Localized customer labels to "زبون" and generalized shipping/transport expenses.',
      'Safe Table Management: Soft-deletion prevents Foreign Key errors on tables with order history.',
    ],
    ar: [
      'اسم وهوية المتجر: إمكانية تعديل اسم المنشأة بالكامل من الإعدادات ليظهر فوراً في القائمة والشاشات والإيصالات.',
      'التركيز على الليرة بالسلة: إمكانية تعديل سعر الصنف في السلة مباشرة بالليرة اللبنانية مع التحويل التلقائي للدولار.',
      'طابعة الإيصالات الحرارية: توافق فوري مع طابعات ويندوز مع زر طباعة إيصال تجريبي بضغطة واحدة.',
      'اسم الصنف بالعربية: حقل مخصص لاسم المنتج باللغة العربية في شاشة المخزون وبطاقة الصنف.',
      'تعميم المصطلحات: اعتماد مسمى "زبون" و"زبون صالة"، وتعديل المصاريف إلى "نقل وشحن".',
      'حذف الطاولات الآمن: معالجة حذف الطاولات دون التأثير على الطلبات والفواتير السابقة.',
    ],
  },
  '1.0.9': {
    en: [
      'LBP Currency Formatting: Formatted Lebanese Pound with thousand separators (e.g. 2,025,000 L.L).',
      'Customer Debts: Added support for down payments in Lebanese Pounds (L.L).',
      'Enhanced cashier receipt previews and dual currency payment breakdown.',
    ],
    ar: [
      'تنسيق أرقام الليرة اللبنانية بفواصل الآلاف لسهولة القراءة (مثل: 2,025,000 ل.ل).',
      'ديون الزبائن: إمكانية تسجيل دفعة أولى بالليرة اللبنانية عند تسجيل الدين.',
      'تحسين معاينة إيصالات الكاشير وتفصيل الدفع بالعملتين.',
    ],
  },
  '1.0.8': {
    en: [
      'Security: Restricted dollar exchange rate and PlayStation rate modifications to Manager PIN mode.',
      'Enhanced cashier permissions and access safeguards.',
    ],
    ar: [
      'أمان النظام: قصر تعديل سعر صرف الدولار وأسعار البلايستيشن على وضع المدير بكلمة مرور.',
      'حماية صلاحيات الكاشير ومنع التعديلات غير المصرح بها.',
    ],
  },
  '1.0.7': {
    en: [
      'Hookah lounge catalog cleanup and expanded POS shopping cart layout.',
    ],
    ar: [
      'تنظيم وإصلاح قائمة الأراكيل وتوسيع مساحة سلة المشتريات لشاشات الكاشير.',
    ],
  },
};

const getCleanReleaseNotes = (
  version: string,
  rawNotes: string | undefined | null,
  isAr: boolean,
): string[] => {
  const normalizedVer = version.replace(/^v/, '');
  if (VERSION_CHANGELOG[normalizedVer]) {
    return isAr ? VERSION_CHANGELOG[normalizedVer].ar : VERSION_CHANGELOG[normalizedVer].en;
  }

  if (rawNotes) {
    const sanitized = rawNotes
      .replace(/<[^>]*>/g, ' ')
      .replace(/https?:\/\/[^\s]+/gi, '')
      .replace(/github[^\s]*/gi, '')
      .replace(/compare\/[^\s]*/gi, '')
      .replace(/Full Changelog:?/gi, '')
      .trim();

    const lines = sanitized
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 3 && !l.toLowerCase().includes('commit') && !l.toLowerCase().includes('github'));

    if (lines.length > 0) return lines;
  }

  return isAr ? VERSION_CHANGELOG['1.0.10'].ar : VERSION_CHANGELOG['1.0.10'].en;
};

export const UpdateSettings: React.FC = () => {
  const { language } = useLanguageStore();
  const {
    updateStatus,
    updateEvent,
    isInstallingUpdate,
    checkForUpdates,
    downloadUpdate,
    installUpdate,
    initUpdateListeners,
    isLoading,
  } = useCommercialStore();

  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const unsub = initUpdateListeners();
    checkForUpdates()
      .then(() => setChecked(true))
      .catch(() => {});
    return () => unsub();
  }, [initUpdateListeners, checkForUpdates]);

  const handleCheck = async () => {
    await checkForUpdates();
    setChecked(true);
  };

  const handleInstall = async () => {
    await installUpdate();
  };

  const isDownloaded = updateEvent?.status === 'downloaded';
  const isDownloading = updateEvent?.status === 'downloading';
  const hasUpdate = Boolean(updateStatus?.hasUpdate || updateEvent?.status === 'available' || isDownloaded);
  const activeVersion = updateStatus?.currentVersion || '1.0.10';
  const targetVersion = updateEvent?.version || updateStatus?.latestVersion || activeVersion;
  const progressPercent = updateEvent?.progress?.percent ?? 0;

  useEffect(() => {
    if (updateStatus?.hasUpdate && !isDownloaded && !isDownloading && !isLoading) {
      downloadUpdate().catch(() => {});
    }
  }, [updateStatus?.hasUpdate, isDownloaded, isDownloading, isLoading, downloadUpdate]);

  const isAr = language === 'ar';
  const releaseNotesList = getCleanReleaseNotes(
    hasUpdate ? targetVersion : activeVersion,
    updateEvent?.releaseNotes || updateStatus?.releaseNotes,
    isAr,
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {isAr ? 'تحديثات البرنامج' : 'Application Updates'}
        </h2>
        <p className="text-xs text-slate-500">
          {isAr
            ? 'تحديث البرنامج تلقائياً بضغطة زر واحدة دون انقطاع العمل أو إغلاق المبيعات.'
            : 'Update the application directly in 1 click without interrupting operations or closing sales.'}
        </p>
      </div>

      <Card title={isAr ? 'مدير التحديثات التلقائية' : 'Integrated Update Manager'}>
        <div className="space-y-5">
          {/* Version status card */}
          <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 block">
                {isAr ? 'الإصدار المثبت حالياً:' : 'Currently Installed Version:'}
              </span>
              <span className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                {updateStatus?.currentVersion ? (
                  `v${updateStatus.currentVersion}`
                ) : isLoading ? (
                  <span className="inline-flex items-center text-xs text-slate-400 font-normal">
                    <RefreshCw className="h-3 w-3 animate-spin mr-1.5" />
                    {isAr ? 'جاري التحقق...' : 'Checking...'}
                  </span>
                ) : (
                  `v${activeVersion}`
                )}
              </span>
            </div>

            <div>
              {isDownloaded ? (
                <Badge variant="success" className="px-3 py-1 text-xs">
                  {isAr ? `جاهز للتثبيت: v${targetVersion}` : `Ready to install: v${targetVersion}`}
                </Badge>
              ) : isDownloading ? (
                <Badge variant="info" className="px-3 py-1 text-xs animate-pulse">
                  {isAr ? `جاري التحميل (${progressPercent}%)` : `Downloading (${progressPercent}%)`}
                </Badge>
              ) : hasUpdate ? (
                <Badge variant="warning" className="px-3 py-1 text-xs">
                  {isAr ? `تحديث متوفر: v${targetVersion}` : `Update available: v${targetVersion}`}
                </Badge>
              ) : checked ? (
                <Badge variant="success" className="px-3 py-1 text-xs">
                  {isAr ? 'البرنامج محدث لآخر إصدار ✓' : 'Software is up to date ✓'}
                </Badge>
              ) : null}
            </div>
          </div>

          {/* Downloaded and Ready banner */}
          {isDownloaded && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                    {isAr
                      ? `تم تحميل التحديث v${targetVersion} بنجاح!`
                      : `Update v${targetVersion} downloaded successfully!`}
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {isAr
                      ? 'انقر على الزر لإعادة تشغيل البرنامج وتثبيت التحديث الآن. جميع بياناتك ومبيعاتك محفوظة بالكامل.'
                      : 'Click restart to apply the update immediately. All your data, sales history, and tables are preserved.'}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleInstall}
                isLoading={isInstallingUpdate}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 shrink-0 flex items-center space-x-2 rtl:space-x-reverse shadow-sm"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{isAr ? 'إعادة التشغيل والتثبيت' : 'Restart & Install'}</span>
              </Button>
            </div>
          )}

          {/* Downloading Progress Bar */}
          {isDownloading && (
            <div className="p-4 bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-xl space-y-2">
              <div className="flex justify-between text-xs font-semibold text-sky-900 dark:text-sky-200">
                <span>{isAr ? 'جاري تحميل الإصدار الجديد...' : 'Downloading new version in background...'}</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full bg-sky-200 dark:bg-sky-900 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-sky-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-sky-700 dark:text-sky-400">
                {isAr
                  ? 'يتم التحميل في الخلفية. يمكنك متابعة عمليات البيع كالمعتاد.'
                  : 'Download runs in the background. You can continue taking orders normally.'}
              </p>
            </div>
          )}

          {/* Clean User-Friendly Release Notes */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>
                  {isAr
                    ? `ملاحظات ومميزات الإصدار (v${hasUpdate ? targetVersion : activeVersion}):`
                    : `Release Notes (v${hasUpdate ? targetVersion : activeVersion}):`}
                </span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {isAr ? 'أحدث المزايا والتحسينات' : 'Latest Features & Improvements'}
              </span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl">
              <ul className="space-y-2">
                {releaseNotesList.map((note, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <span className="text-emerald-500 font-bold shrink-0 mt-0.5">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions footer */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>{isAr ? 'القناة:' : 'Channel:'}</span>
              <strong className="text-slate-700 dark:text-slate-300 font-semibold">
                {isAr ? 'تحديث سحابي فوري وآمن (Cloud OTA)' : 'Secure Cloud OTA'}
              </strong>
            </span>
            <div className="flex gap-2">
              {hasUpdate && !isDownloaded && !isDownloading && (
                <Button
                  onClick={downloadUpdate}
                  isLoading={isLoading}
                  className="bg-primary-600 hover:bg-primary-700 text-white flex items-center space-x-2 rtl:space-x-reverse"
                >
                  <Download className="h-4 w-4" />
                  <span>{isAr ? 'تحميل التحديث' : 'Download Update'}</span>
                </Button>
              )}

              <Button
                onClick={handleCheck}
                isLoading={isLoading}
                variant="outline"
                className="flex items-center space-x-2 rtl:space-x-reverse"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{isAr ? 'التحقق من وجود تحديثات' : 'Check for Updates'}</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
