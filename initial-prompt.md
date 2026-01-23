# AI Agent Prompt: SCR Calculator Initialization

## Context
Act as a Senior Software Engineer. Build a React-based Squad Cost Ratio (SCR) calculator. The logic must strictly follow the Premier League's 2026-27 financial system. I will also rely on you to provide me with suggestions as what the overall project structure should look like, as well as additional UI features that I should include. If you detect any potential bugs or issues with the logic, please let me know.

## 1. Data Requirements
Do not hardcode data. Implement a parser to load the following sample files from the project folder:
- `ARS_NEW_player_salaries_2025-26.csv`: Use this for player names, weekly wages, and transfer fees.
- `club_financials_2023-24.csv`: Use this for baseline team revenue figures.

## 2. Mandatory Math Engine (`scrEngine.js`)
1. **Numerator:** Sum of (Annualized Wages + Annual Amortization). 
   - Annual Amortization = `Transfer Fee / Contract Years` (Cap years at 5).
2. **Denominator:** `Baseline Revenue` + `Net Player Trading Profit`.
   - Trading Profit = `Sale Price - Remaining Book Value`.
3. **The Ratio:** `Numerator / Denominator`.

## 3. UI Features
- **Threshold Toggle:** A switch for "European Competition Status."
  - ON = 70% Green Threshold.
  - OFF = 85% Green Threshold.
- **The Sandbox Tool:**
  - A "Simulate New Signing" form: Input Player Name, Fee, and Wage.
  - A "Simulate Sale" button on each player row: Input Sale Price.
- **Status Indicator:**
  - **Green:** Under the threshold.
  - **Yellow:** Between Green and Red (85% to 115%). Display "Financial Levy Pending."
  - **Red:** Above Red Threshold (>115%). Display "Estimated 6+ Point Deduction."

## 4. Technical Constraints
- Use **PapaParse** for CSV reading.
- Use **Tailwind CSS** for the dashboard layout.
- Use **Lucide-React** for visual icons.
- All currency must be in GBP (£).