# Project Handoff — SCR Web App

## Project Summary
- React + Vite + Tailwind app for Premier League Squad Cost Ratio (SCR) simulator.
- Loads player roster CSV and club financials CSV from `/public`.
- Lets user select a club, see SCR status, and simulate transfers (signings + sales).
- UI includes search-based player selection, revenue adjustment input, and roster table.
- SCR thresholds: Green 85% (In Compliance), Yellow 85–115% (At Risk), Red >115% (Sanction Risk).

## How to Run
```bash
npm install
npm run dev
```
Open http://localhost:5173/

Lint:
```bash
npm run lint
```

## Data Files
- `public/ARS_NEW_player_salaries_2025-26.csv`: player roster with `club_short`, `player_name`, `weekly_wage`, `transfer_fee`, `contract_years`, etc.
- `public/club_financials_2023-24.csv`: club financials with `short`, `revenue`, `squad_costs`, `net_player_profit`.

## Core Logic
- SCR math engine: `src/lib/scrEngine.js`
  - Numerator = wages + amortization
  - Denominator = revenue + revenue adjustment + net trading profit
  - Amortization capped at 5 years
- CSV parsing: `src/lib/csvParser.js`
  - Parses player file with `club_short`
  - Parses financials and exposes `clubs` array

## Key UI Components
- `src/App.jsx`
  - Loads data, selects club, filters roster
  - Calculates SCR and passes data to UI
  - Handles signings and sales
- `src/components/dashboard/StatusCard.jsx`
  - SCR %, status badge, numerator/denominator display
- `src/components/dashboard/RevenueAdjuster.jsx`
  - Open field for extra revenue simulation
- `src/components/sandbox/AddPlayerForm.jsx`
  - Search field with suggestions for players not on selected club
  - Shows current weekly wage badge when a player is selected
  - Amortization cap notice if contract length > 5
- `src/components/sandbox/PlayerTable.jsx`
  - Roster list with sale input and Sell button
  - New signings show subtle highlight + “New” tag
  - Sold players show profit/loss display
- `src/components/ui/Button.jsx`
  - Shared button styles (includes drop shadow)

## UX Rules Implemented
- Player name search shows only players NOT on selected club.
- Sale input expects full £ values (no multiplier).
- New signings highlighted in roster.
- “Current Weekly Wage” badge appears beside Weekly Wage label when a player is selected.

## Open Items / Notes
- UI Skills tool installation failed in PowerShell (requires `sh`); works in WSL or Git Bash.
- If needed: add more clubs, extra visualizations (amortization graph), or refine roster UX.

