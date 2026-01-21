import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';
import { calculateBookValue } from '../../lib/scrEngine';

export default function PlayerTable({ players, onSell }) {
  const [salePrices, setSalePrices] = useState({});

  const handlePriceChange = (id, price) => {
    setSalePrices(prev => ({ ...prev, [id]: price }));
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Squad Roster</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Wages (Wk)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {players.map(player => {
                const isSold = player.sold;
                const bookVal = player.bookValue !== undefined 
                  ? player.bookValue 
                  : calculateBookValue(player.transferFee, player.contractYears, player.yearsServed || 2);
                const profit = (player.salePrice || 0) - bookVal;
                const profitLabel = profit >= 0 ? 'Profit' : 'Loss';
                const profitColor = profit >= 0 ? 'text-green-600' : 'text-red-600';

                return (
                  <tr key={player.id} className={isSold ? "bg-red-50 opacity-60" : "hover:bg-slate-50"}>
                    <td className="px-4 py-3 font-medium">
                      {player.name}
                      {isSold && <span className="ml-2 text-xs text-red-600 font-bold">(SOLD)</span>}
                    </td>
                    <td className="px-4 py-3">{formatCurrency(player.weeklyWage)}</td>
                    <td className="px-4 py-3 text-right">
                      {!isSold ? (
                        <div className="flex justify-end space-x-2">
                          <input 
                            type="number" 
                            placeholder="£m"
                            className="w-20 px-2 py-1 text-xs border rounded text-right"
                            value={salePrices[player.id] || ''}
                            onChange={(e) => handlePriceChange(player.id, e.target.value)}
                          />
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => onSell(player.id, Number(salePrices[player.id] || 0) * 1_000_000)}
                          >
                            Sell
                          </Button>
                        </div>
                      ) : (
                        <span className={`${profitColor} font-medium`}>
                          {formatCurrency(Math.abs(profit))} {profitLabel}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
