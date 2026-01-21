import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatCurrency } from '../../lib/utils';

export default function RevenueAdjuster({ value, onChange }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-slate-500">Revenue Adjustment</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-2">
          <p className="text-xs text-slate-500">
            Simulate extra income (e.g., UCL Qualification, New Sponsorships).
          </p>
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-bold">£</span>
            <input
              type="number"
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
              className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="0"
            />
          </div>
          <p className="text-xs text-right text-slate-400">
            Current Adjustment: {formatCurrency(value)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
