import React from 'react';
import { SalesOrderEntity, SalesOrderItemEntity } from '@shared/types';
import { useLanguageStore } from '../../renderer/stores/useLanguageStore';
import { useConfigStore } from '../../renderer/stores/useConfigStore';
import { Button } from '@components/ui/Button';
import { Printer } from 'lucide-react';
import { formatDateTime } from '@utils/date';
import { formatLBP } from '../../renderer/utils/currency';

interface ExtendedSalesOrder extends SalesOrderEntity {
  items?: SalesOrderItemEntity[];
  order_type?: string;
  table_number?: string;
  delivery_address?: string;
  exchange_rate?: number;
  paid_usd?: number;
  paid_lbp?: number;
  change_usd?: number;
  change_lbp?: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  sale: ExtendedSalesOrder | null;
  businessName?: string;
  businessAddress?: string;
  taxNumber?: string;
}

export const ThermalReceiptModal: React.FC<Props> = ({
  isOpen,
  onClose,
  sale,
  businessName,
  businessAddress,
  taxNumber: _taxNumber = 'VAT-300998811',
}) => {
  const { language } = useLanguageStore();
  const { config } = useConfigStore();

  if (!isOpen || !sale) return null;

  const defaultStoreName = config?.businessName || (language === 'ar' ? 'غاما كافيه ولاونج' : 'Gamma Café & Lounge');
  const defaultAddress = config?.address || '';
  const storePhone = config?.phone || '';

  const storeTitle = businessName || defaultStoreName;
  const storeAddr = businessAddress || defaultAddress;

  const rate = sale.exchange_rate || 89500;
  const grandTotalUsd = sale.grand_total || 0;
  const itemsLbp = sale.items && sale.items.length > 0
    ? sale.items.reduce((acc, it) => acc + Math.round((it.quantity || 1) * (it.unit_price || 0) * rate), 0)
    : 0;
  const grandTotalLbp = itemsLbp > 0 ? itemsLbp : Math.round(grandTotalUsd * rate);
  const totalQty = sale.items && sale.items.length > 0
    ? sale.items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0)
    : 0;

  const getOrderTypeLabel = () => {
    switch (sale.order_type) {
      case 'playstation':
        return language === 'ar'
          ? `🎮 بلايستيشن 5 • ${sale.table_number || 'Console'}`
          : `🎮 PS5 LOUNGE • ${sale.table_number || 'Console'}`;
      case 'dine_in': {
        const tbl = sale.table_number || '-';
        const cleanTblEn = /^table\s+/i.test(tbl) ? tbl : `Table ${tbl}`;
        const cleanTblAr = tbl.startsWith('طاولة') ? tbl : `طاولة ${tbl}`;
        return language === 'ar'
          ? `☕ صالة • ${cleanTblAr}`
          : `☕ DINE IN • ${cleanTblEn.toUpperCase()}`;
      }
      case 'takeaway':
        return language === 'ar' ? '🛍️ سفري (Takeaway)' : '🛍️ TAKEAWAY';
      case 'delivery':
        return language === 'ar' ? '🛵 توصيل (Delivery)' : '🛵 DELIVERY';
      default:
        return language === 'ar' ? '☕ صالة (Dine In)' : '☕ DINE IN';
    }
  };

  const escapeHtml = (str: string) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const handlePrint = async () => {
    const isAr = language === 'ar';
    if (window.api?.printThermalHtml) {
      const itemsHtml =
        sale.items && sale.items.length > 0
          ? sale.items
              .map((item: any) => {
                const itemName = isAr
                  ? item.name_ar || item.name_en || item.product_name || item.name || item.product_id
                  : item.name_en || item.name_ar || item.product_name || item.name || item.product_id;
                const unitPriceLbp = Math.round((item.unit_price || 0) * rate);
                const lineTotalLbp = Math.round((item.line_total || (item.unit_price || 0) * item.quantity) * rate);
                return `<tr>
                  <td>
                    <div class="item-name">${escapeHtml(itemName)}</div>
                    <div class="item-unit">@ ${escapeHtml(formatLBP(unitPriceLbp))}</div>
                  </td>
                  <td class="qty">×${item.quantity}</td>
                  <td class="amt">${escapeHtml(formatLBP(lineTotalLbp))}</td>
                </tr>`;
              })
              .join('')
          : `<tr><td colspan="3" style="text-align:center;">${isAr ? 'أصناف الطلب' : 'Order Items'}</td></tr>`;

      const html = `
        <div class="banner">${escapeHtml(storeTitle)}</div>
        ${config?.receiptHeader ? `<div class="sub-center">${escapeHtml(config.receiptHeader)}</div>` : ''}
        ${storeAddr ? `<div class="sub-center">${escapeHtml(storeAddr)}</div>` : ''}
        ${storePhone ? `<div class="sub-center">Tel: ${escapeHtml(storePhone)}</div>` : ''}

        <div class="order-badge">${escapeHtml(getOrderTypeLabel())}</div>

        <table class="meta">
          <tr><td>${isAr ? 'رقم الفاتورة:' : 'Receipt #:'}</td><td>${escapeHtml(sale.invoice_number)}</td></tr>
          <tr><td>${isAr ? 'التاريخ:' : 'Date:'}</td><td>${escapeHtml(formatDateTime(sale.created_at || new Date()))}</td></tr>
          <tr><td>${isAr ? 'الدفع:' : 'Payment:'}</td><td>${escapeHtml(sale.payment_method || 'Cash')}</td></tr>
          ${sale.customer_name ? `<tr><td>${isAr ? 'الزبون:' : 'Guest:'}</td><td>${escapeHtml(sale.customer_name)}</td></tr>` : ''}
          ${sale.order_type === 'delivery' && sale.delivery_address ? `<tr><td>${isAr ? 'العنوان:' : 'Address:'}</td><td>${escapeHtml(sale.delivery_address)}</td></tr>` : ''}
        </table>

        ${
          sale.payment_status && sale.payment_status !== 'Paid'
            ? `<div class="order-badge">${
                sale.payment_status === 'Unpaid'
                  ? isAr
                    ? '⚠ دين غير مسدد'
                    : '⚠ UNPAID DEBT'
                  : isAr
                  ? '⚠ مسدد جزئياً'
                  : '⚠ PARTIALLY PAID'
              }</div>`
            : ''
        }

        <table class="items">
          <thead>
            <tr>
              <th>${isAr ? 'الصنف' : 'ITEM'}</th>
              <th class="qty">${isAr ? 'الكمية' : 'QTY'}</th>
              <th class="amt">${isAr ? 'المجموع' : 'TOTAL'}</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div class="total-box">
          ${
            sale.order_discount && sale.order_discount > 0
              ? `<div class="row"><span>${isAr ? 'الخصم:' : 'Discount:'}</span><span>-${escapeHtml(formatLBP(Math.round(sale.order_discount * rate)))}</span></div>`
              : ''
          }
          <div class="row grand">
            <span>${isAr ? 'الإجمالي:' : 'TOTAL:'}</span>
            <span>${escapeHtml(formatLBP(grandTotalLbp))}</span>
          </div>
          ${totalQty > 0 ? `<div class="row"><span>${isAr ? 'عدد الأصناف:' : 'Items Count:'}</span><span>${totalQty}</span></div>` : ''}
          ${
            paidTotalLbp > 0
              ? `<div class="dashed-top">
                  <div class="row"><span>${isAr ? 'المدفوع:' : 'Paid:'}</span><span>${escapeHtml(formatLBP(paidTotalLbp))}</span></div>
                  ${changeTotalLbp > 0 ? `<div class="row"><span>${isAr ? 'الباقي للزبون:' : 'Change:'}</span><span>${escapeHtml(formatLBP(changeTotalLbp))}</span></div>` : ''}
                </div>`
              : ''
          }
          ${
            sale.paid_amount !== undefined && sale.paid_amount < sale.grand_total - 0.0001
              ? `<div class="row dashed-top"><span>${isAr ? 'المتبقي (دين):' : 'Remaining Debt:'}</span><span>${escapeHtml(formatLBP(Math.round(Math.max(0, sale.grand_total - (sale.paid_amount || 0)) * rate)))}</span></div>`
              : ''
          }
        </div>

        <div class="footer">
          <div class="stars">✦ ✦ ✦</div>
          <div>${escapeHtml(config?.receiptFooter || (isAr ? 'أهلاً وسهلاً بكم دائماً!' : 'Thank you! Welcome anytime!'))}</div>
          <div style="margin-top:2px;">${escapeHtml(storeTitle)}</div>
        </div>
      `;

      await window.api.printThermalHtml({
        html,
        widthMm: 80,
        dir: isAr ? 'rtl' : 'ltr',
      });
      return;
    }

    window.print();
  };

  const paidTotalLbp = (sale.paid_lbp || 0) + Math.round((sale.paid_usd || 0) * rate);
  const changeTotalLbp = (sale.change_lbp || 0) + Math.round((sale.change_usd || 0) * rate);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 max-h-[94vh] flex flex-col">
        <div className="flex justify-between items-center pb-2 border-b border-slate-200 shrink-0">
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'ar' ? 'معاينة الإيصال الحراري (80 مم)' : 'Thermal Receipt Preview (80mm)'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">
            ✕
          </button>
        </div>

        {/* Modern Café / Lounge 80mm Thermal Receipt */}
        <div className="overflow-y-auto flex-1 pr-0.5">
          <div
            id="thermal-receipt"
            className="p-4 bg-white text-black font-mono text-xs print:text-[13px] leading-snug border border-slate-300 shadow-inner rounded-xl space-y-3"
          >
            {/* 1. Inverted Black Header Banner */}
            <div className="text-center space-y-1.5">
              <div className="receipt-banner bg-black text-white py-2.5 px-3 rounded-lg print:rounded-none">
                <h3 className="font-black text-lg print:text-[20px] tracking-wide uppercase leading-tight">
                  {storeTitle}
                </h3>
              </div>
              {config?.receiptHeader && (
                <p className="text-xs print:text-[13px] font-bold text-black tracking-tight">
                  {config.receiptHeader}
                </p>
              )}
              {(storeAddr || storePhone) && (
                <div className="text-[11px] print:text-[12px] font-semibold text-black space-y-0.5">
                  {storeAddr && <p>{storeAddr}</p>}
                  {storePhone && <p>Tel: {storePhone}</p>}
                </div>
              )}
            </div>

            {/* 2. Framed Order Type Badge */}
            <div className="border-y-2 border-black py-1.5 text-center font-black text-xs print:text-[13px] tracking-wider">
              {getOrderTypeLabel()}
            </div>

            {/* 3. Receipt Meta Grid */}
            <div className="space-y-1 text-[11px] print:text-[12px] font-semibold">
              <div className="flex justify-between">
                <span>{language === 'ar' ? 'رقم الفاتورة:' : 'Receipt #:'}</span>
                <span className="font-black">{sale.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'ar' ? 'التاريخ:' : 'Date:'}</span>
                <span>{formatDateTime(sale.created_at || new Date())}</span>
              </div>
              <div className="flex justify-between">
                <span>{language === 'ar' ? 'الدفع:' : 'Payment:'}</span>
                <span className="font-bold">{sale.payment_method || 'Cash'}</span>
              </div>
              {sale.customer_name && (
                <div className="flex justify-between font-bold border-t border-dashed border-black pt-1">
                  <span>{language === 'ar' ? 'الزبون:' : 'Guest:'}</span>
                  <span>{sale.customer_name}</span>
                </div>
              )}
              {sale.order_type === 'delivery' && sale.delivery_address && (
                <div className="flex justify-between">
                  <span>{language === 'ar' ? 'العنوان:' : 'Address:'}</span>
                  <span className="truncate max-w-[160px]">{sale.delivery_address}</span>
                </div>
              )}
              {sale.payment_status && sale.payment_status !== 'Paid' && (
                <div className="text-center font-black border border-black py-0.5 mt-1">
                  {sale.payment_status === 'Unpaid'
                    ? language === 'ar'
                      ? '⚠ دين غير مسدد'
                      : '⚠ UNPAID DEBT'
                    : language === 'ar'
                    ? '⚠ مسدد جزئياً'
                    : '⚠ PARTIALLY PAID'}
                </div>
              )}
            </div>

            {/* 4. Clean 3-Column Itemized Table */}
            <div className="space-y-1">
              <div className="grid grid-cols-12 text-[11px] print:text-[12px] font-black uppercase py-1 border-y-2 border-black">
                <span className="col-span-6">{language === 'ar' ? 'الصنف' : 'Item'}</span>
                <span className="col-span-2 text-center">{language === 'ar' ? 'الكمية' : 'Qty'}</span>
                <span className="col-span-4 text-right rtl:text-left">{language === 'ar' ? 'المجموع' : 'Total'}</span>
              </div>

              {sale.items && sale.items.length > 0 ? (
                <div className="divide-y divide-dashed divide-black/40">
                  {sale.items.map((item: any, idx) => {
                    const itemName =
                      language === 'ar'
                        ? item.name_ar || item.name_en || item.product_name || item.name || item.product_id
                        : item.name_en || item.name_ar || item.product_name || item.name || item.product_id;
                    const unitPriceLbp = Math.round((item.unit_price || 0) * rate);
                    const lineTotalLbp = Math.round((item.line_total || (item.unit_price || 0) * item.quantity) * rate);

                    return (
                      <div key={idx} className="grid grid-cols-12 items-center py-1.5 text-xs print:text-[13px]">
                        <div className="col-span-6 pr-1 rtl:pr-0 rtl:pl-1">
                          <p className="font-bold leading-tight">{itemName}</p>
                          <span className="text-[10px] print:text-[11px] font-semibold">
                            @ {formatLBP(unitPriceLbp)}
                          </span>
                        </div>
                        <span className="col-span-2 text-center font-black">×{item.quantity}</span>
                        <span className="col-span-4 text-right rtl:text-left font-black whitespace-nowrap">
                          {formatLBP(lineTotalLbp)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-2 text-xs text-center font-semibold">
                  {language === 'ar' ? 'أصناف الطلب' : 'Order Items'}
                </div>
              )}
            </div>

            {/* 5. Bold Total Box */}
            <div className="border-y-2 border-black py-2 space-y-1">
              {sale.order_discount !== undefined && sale.order_discount > 0 && (
                <div className="flex justify-between text-xs print:text-[13px] font-bold">
                  <span>{language === 'ar' ? 'الخصم:' : 'Discount:'}</span>
                  <span>-{formatLBP(Math.round(sale.order_discount * rate))}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline font-black text-base print:text-[18px]">
                <span>{language === 'ar' ? 'الإجمالي:' : 'TOTAL:'}</span>
                <span>{formatLBP(grandTotalLbp)}</span>
              </div>

              {totalQty > 0 && (
                <div className="flex justify-between text-[11px] print:text-[12px] font-semibold">
                  <span>{language === 'ar' ? 'عدد الأصناف:' : 'Items Count:'}</span>
                  <span>{totalQty}</span>
                </div>
              )}

              {paidTotalLbp > 0 && (
                <div className="pt-1 mt-1 border-t border-dashed border-black text-xs print:text-[12px] font-bold space-y-0.5">
                  <div className="flex justify-between">
                    <span>{language === 'ar' ? 'المدفوع:' : 'Paid:'}</span>
                    <span>{formatLBP(paidTotalLbp)}</span>
                  </div>
                  {changeTotalLbp > 0 && (
                    <div className="flex justify-between font-black">
                      <span>{language === 'ar' ? 'الباقي للزبون:' : 'Change:'}</span>
                      <span>{formatLBP(changeTotalLbp)}</span>
                    </div>
                  )}
                </div>
              )}

              {sale.paid_amount !== undefined && sale.paid_amount < sale.grand_total - 0.0001 && (
                <div className="flex justify-between font-black text-xs print:text-[13px] pt-1 border-t border-dashed border-black">
                  <span>{language === 'ar' ? 'المتبقي (دين):' : 'Remaining Debt:'}</span>
                  <span>
                    {formatLBP(Math.round(Math.max(0, sale.grand_total - (sale.paid_amount || 0)) * rate))}
                  </span>
                </div>
              )}
            </div>

            {/* 6. Decorative Café Footer */}
            <div className="text-center text-xs print:text-[12px] pt-1 space-y-1 font-bold">
              <p className="tracking-[0.4em] text-[10px]">✦ ✦ ✦</p>
              <p>
                {config?.receiptFooter || (language === 'ar' ? 'أهلاً وسهلاً بكم دائماً!' : 'Thank you! Welcome anytime!')}
              </p>
              <p className="text-[10px] print:text-[11px] font-semibold">{storeTitle}</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-2 rtl:space-x-reverse pt-1 shrink-0">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            {language === 'ar' ? 'إغلاق' : 'Close'}
          </Button>
          <Button
            onClick={handlePrint}
            className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
          >
            <Printer className="h-4 w-4" />
            <span>{language === 'ar' ? 'طباعة الإيصال' : 'Print Receipt'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
export default ThermalReceiptModal;
