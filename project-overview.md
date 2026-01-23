# Project Name: PL-SCR-Sim (Premier League Squad Cost Ratio)

## 1. Vision
A financial sandbox for Premier League fans to analyze and simulate compliance with the 2026-27 Squad Cost Ratio (SCR) rules. This tool focuses strictly on the Premier League's implementation of SCR as the replacement for PSR.

## 2. Core SCR Calculation Logic
Following the official Premier League 2026-27 framework:
**SCR % = (Squad Costs) / (Football-Related Revenue + Net Profit from Player Sales)**

### A. Squad Costs (The Numerator)
- Player Wages (All contracted players).
- Head Coach Wages.
- Agents' Fees.
- Amortization & Impairment of transfer fees.

### B. Revenue Base (The Denominator)
- **Football-Related Revenue:** Commercial, Matchday, and Broadcasting income.
- **Net Player Trading:** - Player sales are recognized in full as immediate income.
  - New player purchases must be amortized over the contract length (Max 5 years).
  - Note: Academy players have a £0 book value, making their sale "pure profit."

## 3. The Two-Tier Threshold System
The app must toggle between these two "Green Thresholds":
- **85% Threshold:** The standard limit for most Premier League clubs.
- **70% Threshold:** The lower limit for clubs participating in European competitions (as defined by the Premier League's alignment for those specific clubs).

## 4. Sanction Logic (The 30% Buffer)
- **The Green Threshold (70% or 85%):** Exceeding this triggers a financial "Levy."
- **The Red Threshold (Green + 30%):** Exceeding this triggers a **Sporting Sanction** (Fixed 6-point deduction + 1 point for every additional £6.5m overspend).