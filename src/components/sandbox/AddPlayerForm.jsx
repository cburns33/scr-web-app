import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { calculateAmortization } from '../../lib/scrEngine';

export default function AddPlayerForm({ onAdd, nameOptions = [], disabled = false }) {
  const [name, setName] = useState('');
  const [wage, setWage] = useState('');
  const [fee, setFee] = useState('');
  const [years, setYears] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (disabled) return;
    if (!name || !wage || !fee) return;

    onAdd({
      name,
      weeklyWage: Number(wage),
      transferFee: Number(fee),
      contractYears: Number(years),
      sold: false
    });

    setName('');
    setWage('');
    setFee('');
    setYears(5);
  };

  const annualAmortization = calculateAmortization(Number(fee), Number(years));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulate New Signing</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Player Name</label>
              <select
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                disabled={disabled}
                required
              >
                <option value="" disabled>Select a player</option>
                {nameOptions.map((playerName) => (
                  <option key={playerName} value={playerName}>
                    {playerName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Weekly Wage (£)</label>
              <input
                type="number"
                value={wage}
                onChange={(e) => setWage(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="350000"
                disabled={disabled}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Transfer Fee (£)</label>
              <input
                type="number"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="50000000"
                disabled={disabled}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Contract Length (Years)</label>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="flex h-10 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                min="1"
                max="8"
                disabled={disabled}
                required
              />
              {Number(years) > 5 && (
                <p className="text-xs text-yellow-600 mt-1 flex items-center">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Amortization capped at 5 years.
                </p>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-md text-sm text-slate-600 flex justify-between items-center">
            <span>Impact:</span>
            <div className="text-right">
              <div className="font-semibold">{formatCurrency(annualAmortization)} / yr (Amort.)</div>
              <div className="text-xs">+ {formatCurrency(Number(wage) * 52)} / yr (Wages)</div>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={disabled}>Sign Player</Button>
        </form>
      </CardContent>
    </Card>
  );
}
