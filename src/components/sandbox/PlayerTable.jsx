import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';
import { calculateBookValue } from '../../lib/scrEngine';

export default function PlayerTable({ players, onSell, onOpenLineup, lineupDisabled, onUndoNew, theme }) {
  const [salePrices, setSalePrices] = useState({});

  const handlePriceChange = (id, price) => {
    setSalePrices(prev => ({ ...prev, [id]: price }));
  };

  return (
    <Card
      className={theme ? "overflow-hidden border-t-4" : "overflow-hidden"}
      style={theme ? { borderTopColor: theme.primary } : undefined}
    >
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Squad Roster</CardTitle>
          {onOpenLineup && (
            <Button
              variant="secondary"
              className="rounded-full px-4 hover:opacity-90"
              onClick={onOpenLineup}
              disabled={lineupDisabled}
              style={theme ? { backgroundColor: theme.secondary, color: theme.secondaryText } : undefined}
            >
              Lineup Builder
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="block md:hidden space-y-3 p-4">
          {players.map(player => {
            const isSold = player.sold;
            const bookVal = player.bookValue !== undefined 
              ? player.bookValue 
              : calculateBookValue(player.transferFee, player.contractYears, player.yearsServed || 2);
            const profit = (player.salePrice || 0) - bookVal;
            const profitLabel = profit >= 0 ? 'Profit' : 'Loss';
            const profitColor = profit >= 0 ? 'text-green-600' : 'text-red-600';

            const cardClassName = isSold
              ? "border-red-100 bg-red-50/60 opacity-75"
              : player.isNew
                ? "border-emerald-200 bg-emerald-50/60"
                : "border-slate-200 bg-white";

            return (
              <div key={player.id} className={`rounded-lg border p-4 shadow-sm ${cardClassName}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-slate-900">
                    {player.name}
                    {player.isNew && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">New</span>}
                    {isSold && <span className="ml-2 text-xs text-red-600 font-bold">(SOLD)</span>}
                  </div>
                  <div className="text-xs text-slate-500">Wages</div>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Weekly</span>
                  <span className="font-medium">{formatCurrency(player.weeklyWage)}</span>
                </div>
                <div className="mt-3">
                  {!isSold ? (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        placeholder="Sale Price (£)"
                        className="w-full px-2 py-2 text-xs border rounded text-right"
                        value={salePrices[player.id] || ''}
                        onChange={(e) => handlePriceChange(player.id, e.target.value)}
                      />
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => onSell(player.id, Number(salePrices[player.id] || 0))}
                      >
                        Sell
                      </Button>
                      {player.isNew && onUndoNew && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onUndoNew(player)}
                        >
                          Undo
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className={`text-sm font-medium ${profitColor}`}>
                      {formatCurrency(Math.abs(profit))} {profitLabel}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="hidden md:block overflow-x-auto">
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

                const rowClassName = isSold
                  ? "bg-red-50 opacity-60"
                  : player.isNew
                    ? "bg-emerald-50/60 hover:bg-emerald-50"
                    : "hover:bg-slate-50";

                return (
                  <tr key={player.id} className={rowClassName}>
                    <td className="px-4 py-3 font-medium">
                      {player.name}
                      {player.isNew && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">New</span>}
                      {isSold && <span className="ml-2 text-xs text-red-600 font-bold">(SOLD)</span>}
                    </td>
                    <td className="px-4 py-3">{formatCurrency(player.weeklyWage)}</td>
                    <td className="px-4 py-3 text-right">
                      {!isSold ? (
                        <div className="flex justify-end space-x-2">
                          <input 
                            type="number" 
                            placeholder="Sale Price (£)"
                            className="w-32 px-2 py-1 text-xs border rounded text-right"
                            value={salePrices[player.id] || ''}
                            onChange={(e) => handlePriceChange(player.id, e.target.value)}
                          />
                          <Button 
                            size="sm" 
                            variant="secondary"
                            onClick={() => onSell(player.id, Number(salePrices[player.id] || 0))}
                          >
                            Sell
                          </Button>
                          {player.isNew && onUndoNew && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onUndoNew(player)}
                            >
                              Undo
                            </Button>
                          )}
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
