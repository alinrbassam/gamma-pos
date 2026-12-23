import React, { useEffect, useState } from 'react';
import { useReportsStore } from '@stores/useReportsStore';
import { useAuthStore } from '@stores/useAuthStore';
import { useLanguageStore } from '@stores/useLanguageStore';
import { Card } from '@components/ui/Card';
import { Input } from '@components/ui/Input';
import { Alert } from '@components/ui/Alert';
import { Button } from '@components/ui/Button';
import { Layers, Lock, PieChart as PieChartIcon, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { formatLBP } from '../../renderer/utils/currency';
import { useExchangeRateStore } from '../../renderer/stores/useExchangeRateStore';

interface PieSlice {
  id: string;
  label: string;
  value: number;
  color: string;
}

interface DonutPieChartProps {
  title: string;
  subtitle?: string;
  slices: PieSlice[];
  centerLabel: string;
  centerValue: string;
  emptyText: string;
  formatValue: (val: number) => string;
}

const DonutPieChart: React.FC<DonutPieChartProps> = ({
  title,
  subtitle,
  slices,
  centerLabel,
  centerValue,
  emptyText,
  formatValue,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const validSlices = slices.filter((s) => s.value > 0);
  const total = validSlices.reduce((sum, s) => sum + s.value, 0);

  const radius = 58;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const segments = validSlices.map((slice) => {
    const percent = total > 0 ? (slice.value / total) * 100 : 0;
    const dashLength = (percent / 100) * circumference;
    const dashOffset = -(cumulativePercent / 100) * circumference;
    cumulativePercent += percent;
    return {
      ...slice,
      percent,
      dashLength,
      dashOffset,
    };
  });

  const hoveredSeg = segments.find((s) => s.id === hoveredId) || null;

  return (
    <Card className="p-5 flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            <PieChartIcon className="h-4 w-4 text-[#C83818]" />
            <span>{title}</span>
          </h3>
        </div>
        {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {total <= 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 font-medium">{emptyText}</div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          {/* Interactive SVG Donut */}
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-100 dark:text-slate-800"
              />
              {segments.map((seg) => {
                const isHovered = hoveredId === seg.id;
                return (
                  <circle
                    key={seg.id}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredId(seg.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-slate-400 truncate max-w-[100px]">
                {hoveredSeg ? hoveredSeg.label : centerLabel}
              </span>
              <span className="text-lg font-black font-mono text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
                {hoveredSeg ? `${hoveredSeg.percent.toFixed(1)}%` : centerValue}
              </span>
            </div>
          </div>

          {/* Interactive Legend with Percentages & L.L */}
          <div className="w-full space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            {segments.map((seg) => (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                  hoveredId === seg.id
                    ? 'bg-slate-100 dark:bg-slate-800/80'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {formatValue(seg.value)}
                  </span>
                  <span
                    className="text-[11px] font-black px-1.5 py-0.5 rounded-md"
                    style={{
                      backgroundColor: `${seg.color}18`,
                      color: seg.color,
                    }}
                  >
                    {seg.percent.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};

export const FinancialReportPage: React.FC = () => {
  const { startDate, endDate, setDateRange, financialMetrics, loadFinancialReport, error } =
    useReportsStore();
  const { role, activeRoleMode, setManagerUnlockModalOpen } = useAuthStore();
  const { language } = useLanguageStore();
  const { usdToLbpRate } = useExchangeRateStore();
  const isAr = language === 'ar';
  const rate = usdToLbpRate || 89500;
  const fmtLbp = (usd: number) => formatLBP(Math.round((usd || 0) * rate));

  const isManagerOrOwner =
    activeRoleMode === 'manager' ||
    role?.name === 'Owner' ||
    role?.name === 'Manager' ||
    role?.name === 'admin' ||
    role?.name === 'super_admin' ||
    !role;

  useEffect(() => {
    if (isManagerOrOwner) {
      loadFinancialReport('Owner');
    }
  }, [startDate, endDate, role, activeRoleMode, isManagerOrOwner, loadFinancialReport]);

  const applyDatePreset = (preset: 'today' | '7d' | 'month' | '30d') => {
    const now = new Date();
    const toIso = (d: Date) => d.toISOString().slice(0, 10);
    const todayStr = toIso(now);

    if (preset === 'today') {
      setDateRange(todayStr, todayStr);
    } else if (preset === '7d') {
      const start = new Date(now.getTime() - 6 * 86400000);
      setDateRange(toIso(start), todayStr);
    } else if (preset === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      setDateRange(toIso(start), todayStr);
    } else {
      const start = new Date(now.getTime() - 29 * 86400000);
      setDateRange(toIso(start), todayStr);
    }
  };

  if (!isManagerOrOwner) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4">
        <div className="w-16 h-16 mx-auto bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {isAr ? 'يلزم تفعيل وضع المدير' : 'Manager Mode Required'}
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          {isAr
            ? 'تقارير الأرباح والخسائر المالية مخصصة للمدير وصاحب العمل. يرجى تفعيل وضع المدير لعرض الإيرادات والتكاليف والأرباح.'
            : 'Financial Profit & Loss statements are restricted to Managers & Business Owners. Please unlock Manager Mode to view revenue, COGS, and profit metrics.'}
        </p>
        <div className="pt-2">
          <Button
            onClick={() => setManagerUnlockModalOpen(true)}
            className="bg-[#C83818] hover:bg-[#A72B11] text-white font-bold px-6 py-2.5 rounded-xl shadow-md"
          >
            {isAr ? 'تفعيل وضع المدير (الرمز: 1234)' : 'Unlock Manager Mode (PIN: 1234)'}
          </Button>
        </div>
      </div>
    );
  }

  const revenue = financialMetrics?.revenue || 0;
  const cogs = financialMetrics?.cogs || 0;
  const grossProfit = financialMetrics?.grossProfit || 0;
  const expenses = financialMetrics?.expenses || 0;
  const netProfit = financialMetrics?.netProfit || 0;

  const pctOfRev = (val: number) => (revenue > 0 ? Math.round((val / revenue) * 1000) / 10 : 0);
  const cogsPct = pctOfRev(cogs);
  const grossMarginPct = pctOfRev(grossProfit);
  const expensesPct = pctOfRev(expenses);
  const netMarginPct = financialMetrics?.profitMarginPercent || 0;

  // Pie Chart 1: Revenue Split (Net Profit vs COGS vs Operating Expenses)
  const revenueSplitSlices: PieSlice[] = [
    {
      id: 'netProfit',
      label: isAr ? 'صافي الربح' : 'Net Profit',
      value: Math.max(0, netProfit),
      color: '#10b981', // emerald-500
    },
    {
      id: 'cogs',
      label: isAr ? 'تكلفة البضاعة (COGS)' : 'Cost of Goods (COGS)',
      value: Math.max(0, cogs),
      color: '#f59e0b', // amber-500
    },
    {
      id: 'expenses',
      label: isAr ? 'المصاريف التشغيلية' : 'Operating Expenses',
      value: Math.max(0, expenses),
      color: '#f43f5e', // rose-500
    },
  ];

  // Pie Chart 2: Revenue by Department
  const dept = financialMetrics?.revenueByDepartment || { takeaway: 0, dineIn: 0, playstation: 0 };
  const departmentSlices: PieSlice[] = [
    {
      id: 'takeaway',
      label: isAr ? 'نقطة البيع المباشرة' : 'Direct POS',
      value: dept.takeaway,
      color: '#0ea5e9', // sky-500
    },
    {
      id: 'dineIn',
      label: isAr ? 'طاولات الصالة ☕' : 'Dine-In Tables ☕',
      value: dept.dineIn,
      color: '#C83818', // brand flame
    },
    {
      id: 'playstation',
      label: isAr ? 'صالة البلايستيشن 🎮' : 'PlayStation 🎮',
      value: dept.playstation,
      color: '#6366f1', // indigo-500
    },
  ];

  // Pie Chart 3: Operating Expenses by Category
  const expensePalette = ['#f43f5e', '#f97316', '#eab308', '#06b6d4', '#8b5cf6', '#ec4899', '#64748b'];
  const expenseSlices: PieSlice[] = (financialMetrics?.expensesByCategory || []).map((e, i) => ({
    id: e.category || `cat-${i}`,
    label: e.category || (isAr ? 'أخرى' : 'Other'),
    value: e.amount,
    color: expensePalette[i % expensePalette.length],
  }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header & Date Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">
              {isAr ? 'تقرير الأرباح والخسائر المالية (P&L)' : 'Financial Profit & Loss (P&L)'}
            </h1>
            <p className="text-xs text-slate-500">
              {isAr
                ? 'إجمالي الإيرادات، تكلفة البضاعة المباعة (COGS)، المصاريف التشغيلية، والنسب المئوية للأرباح.'
                : 'Gross revenue, Cost of Goods Sold (COGS), operating expenses, margins, and visual breakdown.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Date Presets */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => applyDatePreset('today')}
              className="px-2.5 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isAr ? 'اليوم' : 'Today'}
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('7d')}
              className="px-2.5 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isAr ? '7 أيام' : '7 Days'}
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('month')}
              className="px-2.5 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isAr ? 'هذا الشهر' : 'This Month'}
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('30d')}
              className="px-2.5 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {isAr ? '30 يوم' : '30 Days'}
            </button>
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-white dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Input
              type="date"
              lang="en-US"
              value={startDate}
              onChange={(e) => setDateRange(e.target.value, endDate)}
              className="text-xs border-none p-1"
            />
            <span className="text-slate-400 text-xs">{isAr ? 'إلى' : 'to'}</span>
            <Input
              type="date"
              lang="en-US"
              value={endDate}
              onChange={(e) => setDateRange(startDate, e.target.value)}
              className="text-xs border-none p-1"
            />
          </div>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* 4 KPI Cards with Percentages */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 rtl:border-l-0 rtl:border-r-4 border-l-sky-500 rtl:border-r-sky-500 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              {isAr ? 'إجمالي الإيرادات' : 'Total Revenue'}
            </span>
            <span className="text-[11px] font-black font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
              100%
            </span>
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 font-mono">
            {fmtLbp(revenue)}
          </h3>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <Wallet className="h-3 w-3 text-sky-500" />
            {isAr ? 'إجمالي المبيعات المدفوعة' : 'Paid gross sales'}
          </span>
        </Card>

        <Card className="border-l-4 rtl:border-l-0 rtl:border-r-4 border-l-amber-500 rtl:border-r-amber-500 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              {isAr ? 'تكلفة البضاعة (COGS)' : 'Cost of Goods (COGS)'}
            </span>
            <span className="text-[11px] font-black font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
              {cogsPct}%
            </span>
          </div>
          <h3 className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {fmtLbp(cogs)}
          </h3>
          <span className="text-[10px] text-slate-500">
            {isAr ? `مجمل الربح: ${grossMarginPct}%` : `Gross Margin: ${grossMarginPct}%`}
          </span>
        </Card>

        <Card className="border-l-4 rtl:border-l-0 rtl:border-r-4 border-l-rose-500 rtl:border-r-rose-500 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              {isAr ? 'المصاريف التشغيلية' : 'Operating Expenses'}
            </span>
            <span className="text-[11px] font-black font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400">
              {expensesPct}%
            </span>
          </div>
          <h3 className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {fmtLbp(expenses)}
          </h3>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <TrendingDown className="h-3 w-3 text-rose-500" />
            {isAr ? 'نسبة المصاريف من الإيراد' : 'Share of revenue'}
          </span>
        </Card>

        <Card className="border-l-4 rtl:border-l-0 rtl:border-r-4 border-l-emerald-500 rtl:border-r-emerald-500 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              {isAr ? 'صافي الربح' : 'Net Profit'}
            </span>
            <span
              className={`text-[11px] font-black font-mono px-1.5 py-0.5 rounded ${
                netProfit >= 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              {netMarginPct}%
            </span>
          </div>
          <h3
            className={`text-xl font-black font-mono ${
              netProfit >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {fmtLbp(netProfit)}
          </h3>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            {isAr ? `هامش الربح الصافي: ${netMarginPct}%` : `Net Margin: ${netMarginPct}%`}
          </span>
        </Card>
      </div>

      {/* 3 Visual Pie Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DonutPieChart
          title={isAr ? 'توزيع الإيرادات والأرباح' : 'Revenue Split (P&L)'}
          subtitle={isAr ? 'كيف يتوزع كل 100% من المبيعات' : 'How every 100% of revenue is split'}
          slices={revenueSplitSlices}
          centerLabel={isAr ? 'صافي الهامش' : 'Net Margin'}
          centerValue={`${netMarginPct}%`}
          emptyText={isAr ? 'لا توجد بيانات مبيعات لهذه الفترة' : 'No revenue data in this period'}
          formatValue={fmtLbp}
        />

        <DonutPieChart
          title={isAr ? 'الإيرادات حسب القسم' : 'Revenue by Department'}
          subtitle={isAr ? 'نسبة الكاشير، الطاولات، والبلايستيشن' : 'Direct POS, Dine-In Tables & PlayStation'}
          slices={departmentSlices}
          centerLabel={isAr ? 'الإجمالي' : 'Total'}
          centerValue="100%"
          emptyText={isAr ? 'لا توجد مبيعات أقسام مسجلة' : 'No department sales recorded'}
          formatValue={fmtLbp}
        />

        <DonutPieChart
          title={isAr ? 'توزيع المصاريف التشغيلية' : 'Expenses Breakdown'}
          subtitle={isAr ? 'نسبة كل بند من إجمالي المصاريف' : 'Share of each expense category'}
          slices={expenseSlices}
          centerLabel={isAr ? 'المصاريف' : 'Expenses'}
          centerValue={`${expensesPct}%`}
          emptyText={isAr ? 'لا توجد مصاريف مسجلة في هذه الفترة' : 'No operating expenses in this period'}
          formatValue={fmtLbp}
        />
      </div>

      {/* P&L Breakdown Statement with Percentages & Visual Bars */}
      <Card title={isAr ? 'كشف تفاصيل الأرباح والخسائر والنسب المئوية' : 'P&L Breakdown Statement & Percentages'}>
        <div className="space-y-3 text-xs">
          {/* Gross Sales Revenue */}
          <div className="py-2 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isAr ? 'إجمالي إيرادات المبيعات:' : 'Gross Sales Revenue:'}
              </span>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  100%
                </span>
                <span className="font-bold min-w-[110px] text-right rtl:text-left">
                  {fmtLbp(revenue)}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 rounded-full" style={{ width: revenue > 0 ? '100%' : '0%' }} />
            </div>
          </div>

          {/* COGS */}
          <div className="py-2 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isAr ? 'يطرح: تكلفة البضاعة المباعة (COGS):' : 'Less: Cost of Goods Sold (COGS):'}
              </span>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  {cogsPct}%
                </span>
                <span className="font-bold text-rose-500 min-w-[110px] text-right rtl:text-left">
                  -{fmtLbp(cogs)}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, cogsPct))}%` }}
              />
            </div>
          </div>

          {/* Gross Profit */}
          <div className="py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-3 rounded-xl space-y-1.5">
            <div className="flex justify-between items-center font-bold text-emerald-600 dark:text-emerald-400">
              <span>{isAr ? 'إجمالي الربح (مجمل الربح):' : 'Gross Profit:'}</span>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-[11px] font-black px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  {grossMarginPct}%
                </span>
                <span className="min-w-[110px] text-right rtl:text-left">{fmtLbp(grossProfit)}</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, grossMarginPct))}%` }}
              />
            </div>
          </div>

          {/* Operating Expenses */}
          <div className="py-2 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isAr
                  ? 'يطرح: المصاريف التشغيلية (كهرباء، ماء، ثلج، صيانة...):'
                  : 'Less: Operating Expenses (Electricity, Water, Ice, etc.):'}
              </span>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  {expensesPct}%
                </span>
                <span className="font-bold text-rose-500 min-w-[110px] text-right rtl:text-left">
                  -{fmtLbp(expenses)}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, expensesPct))}%` }}
              />
            </div>
          </div>

          {/* Net Operating Profit */}
          <div className="flex justify-between items-center py-3 border-t-2 border-slate-900 dark:border-slate-100 text-base font-black text-emerald-600 dark:text-emerald-400">
            <span>{isAr ? 'صافي الربح التشغيلي:' : 'Net Operating Profit:'}</span>
            <div className="flex items-center gap-3 font-mono">
              <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                {netMarginPct}%
              </span>
              <span className="min-w-[110px] text-right rtl:text-left">{fmtLbp(netProfit)}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
