import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { calculateAmortization } from '../../lib/scrEngine';

export default function AddPlayerForm({ onAdd, nameOptions = [], players = [], disabled = false, undoDraft, onUndoConsumed, theme }) {
  const [name, setName] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [wage, setWage] = useState('');
  const [fee, setFee] = useState('');
  const [years, setYears] = useState(5);

  useEffect(() => {
    if (!undoDraft) return;
    setName(undoDraft.name || '');
    setWage(undoDraft.weeklyWage ? String(undoDraft.weeklyWage) : '');
    setFee(undoDraft.transferFee ? String(undoDraft.transferFee) : '');
    setYears(undoDraft.contractYears || 5);
  }, [undoDraft]);

  const normalizedQuery = name.trim().toLowerCase();
  const filteredOptions = normalizedQuery.length === 0
    ? []
    : nameOptions
        .filter((playerName) => playerName.toLowerCase().includes(normalizedQuery))
        .slice(0, 8);

  const selectedPlayer = players.find((player) => player.name === name);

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
    if (onUndoConsumed) {
      onUndoConsumed();
    }
  };

  const annualAmortization = calculateAmortization(Number(fee), Number(years));

  return (
    <Card className={theme ? "border-t-4" : undefined} style={theme ? { borderTopColor: theme.primary } : undefined}>
      <CardHeader>
        <CardTitle>Simulate New Signing</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Player Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setIsOpen(true);
                  }}
                  onFocus={() => setIsOpen(true)}
                  onBlur={() => setTimeout(() => setIsOpen(false), 100)}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                  placeholder="Search player"
                  disabled={disabled}
                  required
                />
                {isOpen && filteredOptions.length > 0 && !disabled && (
                  <div className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-sm">
                    {filteredOptions.map((playerName) => (
                      <button
                        key={playerName}
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm hover:bg-slate-100"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setName(playerName);
                          setIsOpen(false);
                        }}
                      >
                        {playerName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Weekly Wage (£)</label>
                {selectedPlayer && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    Current: {formatCurrency(selectedPlayer.weeklyWage)}
                  </span>
                )}
              </div>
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

          <Button
            type="submit"
            className="w-full text-white hover:opacity-90"
            disabled={disabled}
            style={theme ? { backgroundColor: theme.primary } : undefined}
          >
            Sign Player
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
