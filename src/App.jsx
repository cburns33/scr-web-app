import { useState, useEffect, useMemo } from 'react';
import { loadPlayersData, loadFinancialsData } from './lib/csvParser';
import { calculateSCR } from './lib/scrEngine';
import StatusCard from './components/dashboard/StatusCard';
import RevenueAdjuster from './components/dashboard/RevenueAdjuster';
import PlayerTable from './components/sandbox/PlayerTable';
import AddPlayerForm from './components/sandbox/AddPlayerForm';
import { Button } from './components/ui/Button';
import { RefreshCw } from 'lucide-react';

function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [initialPlayers, setInitialPlayers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedClub, setSelectedClub] = useState('');
  const [players, setPlayers] = useState([]);
  const [revenueAdjustment, setRevenueAdjustment] = useState(0);

  useEffect(() => {
    async function initData() {
      try {
        const [loadedPlayers, loadedFinancials] = await Promise.all([
          loadPlayersData('/ARS_NEW_player_salaries_2025-26.csv'),
          loadFinancialsData('/club_financials_2023-24.csv')
        ]);

        setInitialPlayers(loadedPlayers);
        setPlayers(loadedPlayers);
        setClubs(loadedFinancials.clubs || []);

        const defaultClub = (loadedFinancials.clubs || []).find(c => c.short === 'ARS') || (loadedFinancials.clubs || [])[0];
        setSelectedClub(defaultClub ? defaultClub.short : '');

        setLoading(false);
      } catch (err) {
        console.error('Failed to load data', err);
        setError('Failed to load CSV data. Please ensure files are in the public folder.');
        setLoading(false);
      }
    }
    initData();
  }, []);

  const selectedClubData = useMemo(() => {
    return clubs.find(club => club.short === selectedClub);
  }, [clubs, selectedClub]);

  const filteredPlayers = useMemo(() => {
    if (!selectedClub) return [];
    return players.filter(player => player.clubShort === selectedClub);
  }, [players, selectedClub]);

  const nameOptions = useMemo(() => {
    return Array.from(new Set(players.map(player => player.name))).sort();
  }, [players]);

  const analysis = useMemo(() => {
    return calculateSCR(
      { 
        baselineRevenue: selectedClubData ? selectedClubData.revenue : 0, 
        revenueAdjustment 
      }, 
      filteredPlayers
    );
  }, [selectedClubData, revenueAdjustment, filteredPlayers]);

  const handleAddPlayer = (newPlayer) => {
    if (!selectedClub) return;
    const playerWithId = { ...newPlayer, id: `new-${Date.now()}` };
    setPlayers(prev => [{ ...playerWithId, clubShort: selectedClub }, ...prev]);
  };

  const handleSellPlayer = (id, price) => {
    setPlayers(prev => prev.map(p => 
      p.id === id ? { ...p, sold: true, salePrice: price } : p
    ));
  };

  const handleReset = () => {
    setPlayers(initialPlayers);
    setRevenueAdjustment(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 animate-pulse">Loading SCR Engine...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">SCR Simulator</h1>
            <p className="text-slate-500">Premier League 2026-27 Financial Framework</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedClub}
              onChange={(e) => setSelectedClub(e.target.value)}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
              disabled={clubs.length === 0}
            >
              {clubs.length === 0 && <option value="">No clubs loaded</option>}
              {clubs.map(club => (
                <option key={club.short} value={club.short}>
                  {club.short}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Reset Simulation
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <StatusCard analysis={analysis} />
          </div>
          <div>
            <RevenueAdjuster 
              value={revenueAdjustment} 
              onChange={setRevenueAdjustment} 
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            <AddPlayerForm onAdd={handleAddPlayer} nameOptions={nameOptions} disabled={!selectedClub} />
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 border border-blue-100">
              <h4 className="font-semibold mb-2">Math Engine Rules</h4>
              <ul className="list-disc pl-4 space-y-1">
                <li>SCR = Squad Costs / (Revenue + Profit)</li>
                <li>Green Threshold: 85%</li>
                <li>Red Threshold: 115%</li>
                <li>Amortization capped at 5 years</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedClub ? (
              <PlayerTable players={filteredPlayers} onSell={handleSellPlayer} />
            ) : (
              <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
                Select a club to view its roster.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
