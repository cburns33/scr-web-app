# Project Name: PL-SCR-Sim (2026 Rules Edition)

## 1. Vision
A financial sandbox for Premier League fans to test squad sustainability. The app allows users to simulate compliance with the upcoming 2026 Squad Cost Ratio (SCR) rules by loading real club data and performing "What-If" transfer scenarios.

## 2. Data Sources
The application must parse and prioritize the following local files for its initial state:
- `ARS_NEW_player_salaries_2025-26.csv`: Contains player wages, transfer fees, and contract details for Arsenal and Newcastle.
- `club_financials_2023-24.csv`: Contains the baseline revenue and squad cost data for all Premier League teams.

## 3. Core Logic Constraints
- **UEFA Threshold (70%):** Applicable if the "In Europe" toggle is ON.
- **Standard Threshold (85%):** Applicable if toggle is OFF.
- **Amortization:** Must be calculated as `transfer_fee / contract_years`, with a hard cap of 5 years for any new signing.
- **Academy Sales:** Players with a `transfer_fee` of 0 in the CSV are treated as Academy/Homegrown. Selling them counts as 100% profit toward the revenue denominator.
- **Staff Costs:** The SCR officially includes the Head Coach's salary. The app should allow a placeholder value for this if not present in the CSV.

## 4. Transfer Sandbox Features
- **The "What-If" Box:** User enters a player name, fee, and wage.
- **The "Sell" Trigger:** User selects a player from the loaded CSV list to "realize" their market value and remove their wages from the SCR.