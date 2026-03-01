export const INSTRUMENTS = {
  XAUUSD: {
    key: "XAUUSD",
    label: "Gold (XAUUSD)",
    decimals: 2,
    pipToPrice: (pips) => pips / 100, // 50 pips => 0.50
    minLot: 0.01,
    lotStep: 0.01,
    defaultUsdPer1MoveAt1Lot: 100, // contract size 100 => $100 per $1 move @ 1.0 lot
  },
  XAGUSD: {
    key: "XAGUSD",
    label: "Silver (XAGUSD)",
    decimals: 3, // often 3, broker dependent
    pipToPrice: (pips) => pips / 1000,
    minLot: 0.01,
    lotStep: 0.01,
    defaultUsdPer1MoveAt1Lot: 5000, // placeholder; user can override
  },
  NAS100: {
    key: "NAS100",
    label: "Nasdaq 100 (NAS100)",
    decimals: 1, // broker dependent
    pipToPrice: (pips) => pips / 10, // if 1 pip = 0.1
    minLot: 0.01,
    lotStep: 0.01,
    defaultUsdPer1MoveAt1Lot: 1, // placeholder; user can override
  },
  SP500: {
    key: "SP500",
    label: "S&P 500 (SP500)",
    decimals: 1,
    pipToPrice: (pips) => pips / 10,
    minLot: 0.01,
    lotStep: 0.01,
    defaultUsdPer1MoveAt1Lot: 1, // placeholder; user can override
  },
};

export const instrumentList = Object.values(INSTRUMENTS);