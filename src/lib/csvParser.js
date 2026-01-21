import Papa from 'papaparse';

export async function loadPlayersData(filePath) {
  return new Promise((resolve, reject) => {
    Papa.parse(filePath, {
      download: true,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        const players = results.data.map((row, index) => ({
          id: `p-${index}`,
          clubShort: row['club_short'] || row['short'] || 'N/A',
          name: row['player_name'] || row['Player'] || 'Unknown',
          position: row['position'] || 'N/A',
          weeklyWage: row['weekly_wage'] || 0,
          transferFee: row['transfer_fee'] || 0,
          contractYears: row['contract_years'] || 5,
          sold: false,
          salePrice: 0,
        }));
        resolve(players);
      },
      error: (error) => reject(error),
    });
  });
}

export async function loadFinancialsData(filePath) {
  return new Promise((resolve, reject) => {
    Papa.parse(filePath, {
      download: true,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        const clubs = results.data
          .filter(row => row.short)
          .map(row => ({
            short: row.short,
            revenue: row.revenue || 0,
            squadCosts: row.squad_costs || 0,
            netPlayerProfit: row.net_player_profit || 0,
          }));

        resolve({
          clubs
        });
      },
      error: (error) => reject(error),
    });
  });
}
