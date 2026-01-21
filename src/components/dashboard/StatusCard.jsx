import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatPercentage, formatCurrency } from '../../lib/utils';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export default function StatusCard({ analysis }) {
  const { ratio, status, numerator, denominator } = analysis;

  const StatusIcon = () => {
    if (status.label === "In Compliance") return <CheckCircle className="h-8 w-8 text-green-600" />;
    if (status.label === "At Risk") return <AlertCircle className="h-8 w-8 text-yellow-600" />;
    return <XCircle className="h-8 w-8 text-red-600" />;
  };

  return (
    <Card className={`border-l-8 ${status.border} shadow-md`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-slate-500 font-medium">Squad Cost Ratio</CardTitle>
          <StatusIcon />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-3">
          <span className={`text-4xl font-bold ${status.color}`}>
            {formatPercentage(ratio)}
          </span>
          <span className={`px-2 py-1 rounded-full text-sm font-semibold ${status.bg} ${status.color}`}>
            {status.label}
          </span>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-100 text-sm text-slate-600 space-y-1">
          <div className="flex justify-between">
            <span>Squad Costs:</span>
            <span className="font-medium">{formatCurrency(numerator)}</span>
          </div>
          <div className="flex justify-between">
            <span>Revenue Base:</span>
            <span className="font-medium">{formatCurrency(denominator)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
