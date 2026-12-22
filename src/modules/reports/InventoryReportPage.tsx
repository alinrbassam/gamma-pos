import React, { useEffect } from 'react';
import { useReportsStore } from '@stores/useReportsStore';
import { useAuthStore } from '@stores/useAuthStore';
import { Card } from '@components/ui/Card';
import { Table, Column } from '@components/ui/Table';
import { Boxes } from 'lucide-react';
import { formatLBP } from '@renderer/utils/currency';
import { useExchangeRateStore } from '@stores/useExchangeRateStore';

export const InventoryReportPage: React.FC = () => {
  const { inventoryData, loadInventoryReport } = useReportsStore();
  const { role } = useAuthStore();
  const { usdToLbpRate } = useExchangeRateStore();
  const fmtLbp = (usd: number) => formatLBP(Math.round((usd || 0) * (usdToLbpRate || 89500)));
  const isOwner = role?.name === 'Owner' || !role;

  useEffect(() => {
    loadInventoryReport(role?.name);
  }, [role, loadInventoryReport]);

  const columns: Column<Record<string, unknown>>[] = [
    {
      key: 'name_en',
      header: 'Product Name',
      render: (r) => (
        <div>
          <span className="font-bold block">{String(r.name_en)}</span>
          <span className="text-[10px] text-slate-400">SKU: {String(r.sku)}</span>
        </div>
      ),
    },
    {
      key: 'stock_qty',
      header: 'Current Stock Qty',
      render: (r) => <span className="font-bold">{Number(r.stock_qty)}</span>,
    },
    {
      key: 'selling_price',
      header: 'Retail Price (L.L)',
      render: (r) => <span className="font-mono">{fmtLbp(Number(r.selling_price))}</span>,
    },
    {
      key: 'total_retail_value',
      header: 'Total Retail Value (L.L)',
      render: (r) => <span className="font-bold font-mono">{fmtLbp(Number(r.total_retail_value))}</span>,
    },
    ...(isOwner
      ? [
          {
            key: 'avg_cost',
            header: 'Avg Cost (L.L)',
            render: (r: Record<string, unknown>) => (
              <span className="font-mono">{fmtLbp(Number(r.avg_cost || 0))}</span>
            ),
          },
          {
            key: 'total_cost_value',
            header: 'Total Cost Valuation (L.L)',
            render: (r: Record<string, unknown>) => (
              <span className="font-black text-emerald-600 dark:text-emerald-400 font-mono">
                {fmtLbp(Number(r.total_cost_value || 0))}
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Boxes className="h-6 w-6 text-sky-600" />
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Inventory Valuation Report
          </h1>
          <p className="text-xs text-slate-500">
            Stock quantities on hand, cost valuation, and total retail value.
          </p>
        </div>
      </div>

      <Card>
        <Table columns={columns} data={inventoryData} keyExtractor={(r) => String(r.id)} />
      </Card>
    </div>
  );
};
