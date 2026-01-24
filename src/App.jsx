import { useState, useEffect, useMemo } from 'react';
import { loadPlayersData, loadFinancialsData } from './lib/csvParser';
import { calculateSCR } from './lib/scrEngine';
import StatusCard from './components/dashboard/StatusCard';
import RevenueAdjuster from './components/dashboard/RevenueAdjuster';
import PlayerTable from './components/sandbox/PlayerTable';
import AddPlayerForm from './components/sandbox/AddPlayerForm';
import { Button } from './components/ui/Button';
import { RefreshCw } from 'lucide-react';

const FORMATIONS = {
  '4-2-3-1': {
    label: '4-2-3-1',
    rows: [
      { slots: ['ST'] },
      { slots: ['LW', 'CAM', 'RW'] },
      { slots: ['LCM', 'RCM'] },
      { slots: ['LB', 'LCB', 'RCB', 'RB'] },
      { slots: ['GK'] }
    ]
  },
  '3-4-2-1': {
    label: '3-4-2-1',
    rows: [
      { slots: ['ST'] },
      { slots: ['LAM', 'RAM'] },
      { slots: ['LWB', 'LCM', 'RCM', 'RWB'] },
      { slots: ['LCB', 'CB', 'RCB'] },
      { slots: ['GK'] }
    ]
  },
  '4-3-3': {
    label: '4-3-3',
    rows: [
      { slots: ['LW', 'ST', 'RW'] },
      { slots: ['LCM', 'CM', 'RCM'] },
      { slots: ['LB', 'LCB', 'RCB', 'RB'] },
      { slots: ['GK'] }
    ]
  }
};

const getLastName = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length === 0 ? '' : parts[parts.length - 1];
};

const PL_COLORS = {
  primary: '#3D195B',
  secondary: '#E90052'
};

const CLUB_COLORS = {
  ARS: { primary: '#EF0107', secondary: '#063672' },
  AVL: { primary: '#670E36', secondary: '#95BFE5' },
  CHE: { primary: '#034694', secondary: '#EE242C' },
  CRY: { primary: '#1B458F', secondary: '#C4122E' },
  EVE: { primary: '#003399', secondary: '#FFFFFF' },
  LEE: { primary: '#1D428A', secondary: '#FFCD00' },
  LIV: { primary: '#C8102E', secondary: '#00B2A9' },
  MCI: { primary: '#98C5E9', secondary: '#00285E' },
  MUN: { primary: '#DA291C', secondary: '#FBE122' },
  NEW: { primary: '#000000', secondary: '#FFFFFF' },
  TOT: { primary: '#001C58', secondary: '#FFFFFF' },
  WHU: { primary: '#7A263A', secondary: '#1BB1E7' },
  WOL: { primary: '#FDB913', secondary: '#231F20' }
};

const toRgba = (hex, alpha) => {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map(ch => ch + ch).join('')
    : normalized;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const getTextColor = (hex) => {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map(ch => ch + ch).join('')
    : normalized;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72 ? '#111827' : '#FFFFFF';
};

function App() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [initialPlayers, setInitialPlayers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [selectedClub, setSelectedClub] = useState('');
  const [players, setPlayers] = useState([]);
  const [revenueAdjustment, setRevenueAdjustment] = useState(0);
  const [isLineupOpen, setIsLineupOpen] = useState(false);
  const [selectedFormation, setSelectedFormation] = useState('4-2-3-1');
  const [slotAssignments, setSlotAssignments] = useState({});
  const [activeSlotId, setActiveSlotId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [undoDraft, setUndoDraft] = useState(null);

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

  const outsidePlayers = useMemo(() => {
    if (!selectedClub) return [];
    return players.filter(player => player.clubShort !== selectedClub);
  }, [players, selectedClub]);

  const nameOptions = useMemo(() => {
    return Array.from(new Set(outsidePlayers.map(player => player.name))).sort();
  }, [outsidePlayers]);

  const analysis = useMemo(() => {
    return calculateSCR(
      { 
        baselineRevenue: selectedClubData ? selectedClubData.revenue : 0, 
        revenueAdjustment 
      }, 
      filteredPlayers
    );
  }, [selectedClubData, revenueAdjustment, filteredPlayers]);

  const clubTheme = useMemo(() => {
    const colors = CLUB_COLORS[selectedClub] || PL_COLORS;
    return {
      ...colors,
      primaryMuted: toRgba(colors.primary, 0.12),
      secondaryMuted: toRgba(colors.secondary, 0.12),
      primaryBorder: toRgba(colors.primary, 0.3),
      secondaryText: getTextColor(colors.secondary)
    };
  }, [selectedClub]);

  const formationRows = useMemo(() => {
    return FORMATIONS[selectedFormation]?.rows || [];
  }, [selectedFormation]);

  const slotRows = useMemo(() => {
    return formationRows.map((row, rowIndex) => ({
      slots: row.slots.map((label, slotIndex) => ({
        id: `${selectedFormation}-${rowIndex}-${slotIndex}`,
        label
      }))
    }));
  }, [formationRows, selectedFormation]);

  const slotIds = useMemo(() => {
    return slotRows.flatMap(row => row.slots.map(slot => slot.id));
  }, [slotRows]);

  const assignedIds = useMemo(() => {
    return new Set(Object.values(slotAssignments));
  }, [slotAssignments]);

  const playersById = useMemo(() => {
    return new Map(filteredPlayers.map(player => [player.id, player]));
  }, [filteredPlayers]);

  const selectedSlotPlayerId = activeSlotId ? slotAssignments[activeSlotId] : null;
  const activeSlotLabel = useMemo(() => {
    if (!activeSlotId) return '';
    const slot = slotRows.flatMap(row => row.slots).find(entry => entry.id === activeSlotId);
    return slot ? slot.label : '';
  }, [activeSlotId, slotRows]);

  const filteredRoster = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return filteredPlayers
      .filter(player => !player.sold)
      .filter(player => player.name.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredPlayers, searchQuery]);

  useEffect(() => {
    if (!selectedClub) {
      setIsLineupOpen(false);
      setSlotAssignments({});
      setActiveSlotId(null);
      setSearchQuery('');
      return;
    }
    setSlotAssignments(prev => {
      const rosterIds = new Set(filteredPlayers.map(player => player.id));
      const next = {};
      Object.entries(prev).forEach(([slotId, playerId]) => {
        if (rosterIds.has(playerId)) {
          next[slotId] = playerId;
        }
      });
      return next;
    });
  }, [filteredPlayers, selectedClub]);

  useEffect(() => {
    setSlotAssignments({});
    setActiveSlotId(null);
    setSearchQuery('');
  }, [selectedFormation]);

  const handleAddPlayer = (newPlayer) => {
    if (!selectedClub) return;
    const playerWithId = { ...newPlayer, id: `new-${Date.now()}`, isNew: true };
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

        <div className="space-y-4">
          <AddPlayerForm
            onAdd={handleAddPlayer}
            nameOptions={nameOptions}
            players={players}
            disabled={!selectedClub}
            undoDraft={undoDraft}
            onUndoConsumed={() => setUndoDraft(null)}
            theme={clubTheme}
          />
          <details className="rounded-lg border border-slate-200 bg-white">
            <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-slate-700">
              Math Engine Rules
            </summary>
            <div className="border-t border-slate-200 px-4 pb-4 pt-3 text-sm text-slate-600">
              <ul className="list-disc pl-4 space-y-1">
                <li>SCR = Squad Costs / (Revenue + Profit)</li>
                <li>Green Threshold: 85%</li>
                <li>Red Threshold: 115%</li>
                <li>Amortization capped at 5 years</li>
              </ul>
            </div>
          </details>
        </div>
        <div>
          {selectedClub ? (
            <PlayerTable
              players={filteredPlayers}
              onSell={handleSellPlayer}
              onOpenLineup={() => setIsLineupOpen(true)}
              lineupDisabled={!selectedClub}
              theme={clubTheme}
              onUndoNew={(player) => {
                setPlayers(prev => prev.filter(p => p.id !== player.id));
                setUndoDraft({
                  name: player.name,
                  weeklyWage: player.weeklyWage,
                  transferFee: player.transferFee,
                  contractYears: player.contractYears
                });
              }}
            />
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Select a club to view its roster.
            </div>
          )}
        </div>

        {isLineupOpen && selectedClub && (
          <div className="fixed inset-0 z-50">
            <div
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setIsLineupOpen(false)}
            />
            <div
              className="absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-xl sm:w-[420px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="flex items-center justify-between border-b border-slate-200 px-5 py-4"
                style={{ backgroundColor: clubTheme.secondaryMuted }}
              >
                <div>
                  <div className="text-lg font-semibold text-slate-900">Lineup Builder</div>
                  <div className="text-xs text-slate-500">{selectedClub}</div>
                </div>
                <Button
                  variant="ghost"
                  className="h-8 w-8 px-0"
                  onClick={() => setIsLineupOpen(false)}
                >
                  ×
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Formation</label>
                  <select
                    value={selectedFormation}
                    onChange={(e) => setSelectedFormation(e.target.value)}
                    className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
                  >
                    {Object.values(FORMATIONS).map((formation) => (
                      <option key={formation.label} value={formation.label}>
                        {formation.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-xs text-slate-500">
                  Assigned {Object.values(slotAssignments).length} / {slotIds.length}
                </div>

                {activeSlotId ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setActiveSlotId(null);
                          setSearchQuery('');
                        }}
                      >
                        Back
                      </Button>
                      {selectedSlotPlayerId && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSlotAssignments(prev => {
                              const next = { ...prev };
                              delete next[activeSlotId];
                              return next;
                            });
                          }}
                        >
                          Clear slot
                        </Button>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">Slot: {activeSlotLabel}</div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
                      placeholder="Search player"
                    />
                    <div className="max-h-[420px] overflow-y-auto rounded-md border border-slate-200 bg-white">
                      {filteredRoster.length === 0 ? (
                        <div className="px-3 py-4 text-sm text-slate-500">No matching players</div>
                      ) : (
                        filteredRoster.map(player => {
                          const isAssigned = assignedIds.has(player.id) && selectedSlotPlayerId !== player.id;
                          return (
                            <button
                              key={player.id}
                              type="button"
                              className={`w-full px-3 py-2 text-left text-sm hover:bg-slate-100 ${isAssigned ? 'opacity-50 cursor-not-allowed' : ''}`}
                              onClick={() => {
                                if (isAssigned) return;
                                setSlotAssignments(prev => ({ ...prev, [activeSlotId]: player.id }));
                                setActiveSlotId(null);
                                setSearchQuery('');
                              }}
                              disabled={isAssigned}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-slate-900">{player.name}</span>
                                {isAssigned && <span className="text-xs text-slate-400">Assigned</span>}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-sm text-slate-600">Tap a slot to assign a player</div>
                    <div
                      className="relative space-y-3 rounded-xl border border-slate-200 p-4 overflow-hidden"
                      style={{
                        backgroundImage: "url('/lineup-builder-pitch.png'), repeating-linear-gradient(180deg, #9ed39e 0, #9ed39e 36px, #8cc78c 36px, #8cc78c 72px)",
                        backgroundRepeat: 'no-repeat, repeat',
                        backgroundPosition: 'center, top',
                        backgroundSize: '100% 100%, auto'
                      }}
                    >
                      <div className="relative z-10 space-y-3">
                        {slotRows.map((row, rowIndex) => (
                          <div key={`${selectedFormation}-${rowIndex}`} className="flex justify-center gap-3">
                            {row.slots.map((slot) => {
                              const playerId = slotAssignments[slot.id];
                              const player = playerId ? playersById.get(playerId) : null;
                              const positionLabel = slot.label;
                              const lastName = player ? getLastName(player.name) : 'Empty';
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  className="flex flex-col items-center gap-1"
                                  onClick={() => {
                                    setActiveSlotId(slot.id);
                                    setSearchQuery('');
                                  }}
                                >
                                  <div
                                    className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold"
                                    style={{
                                      backgroundColor: player ? toRgba(clubTheme.secondary, 0.75) : toRgba(clubTheme.secondary, 0.4),
                                      color: clubTheme.secondaryText
                                    }}
                                  >
                                    {positionLabel}
                                  </div>
                                  <div className="w-16 truncate text-[11px] font-medium text-slate-700">
                                    <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-800">
                                      {lastName}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
