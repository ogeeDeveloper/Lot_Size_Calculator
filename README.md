# Lot Size Calculator

A fast, mobile-friendly position sizing tool built for forex and indices traders. Designed specifically around **PU Prime** broker specs but works with any broker via manual spec overrides.

---

## Features

- **Accurate lot sizing** for Gold (XAUUSD), Silver (XAGUSD), Nasdaq 100 (NAS100), and S&P 500 (SP500)
- **Broker spec override** — enter the `$ per 1.00 move @ 1.0 lot` value directly from MT5 contract specs for exact calculations
- **Risk % quick-select** — one-tap buttons for 1%, 2%, 3%, 5% with custom input
- **SL amount** — see the exact dollar loss if stop loss is hit, based on the calculated lot
- **TP amount** — optional take profit pips input shows the exact dollar profit if TP is hit
- **Risk : Reward ratio** — auto-calculated when both SL and TP pips are entered
- **Persistent preferences** — balance, instrument, risk %, SL, TP, and broker overrides are saved to localStorage
- **Index quick toggle** — switch between NAS100 and SP500 instantly from the header

---

## Stack

| Layer | Tech |
|---|---|
| UI framework | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Bundler | Vite 7 |
| Architecture | Domain / Application / Infrastructure / UI |

---

## Project Structure

```
src/
├── domain/
│   ├── instruments.js        # Instrument definitions (pip size, lot step, defaults)
│   └── lotCalculator.js      # Core lot size & TP/SL dollar amount logic
├── application/
│   └── calculatePositionUseCase.js  # Use case wrapper
├── infrastructure/
│   └── storage.js            # localStorage persistence
└── ui/
    ├── components/
    │   ├── Alert.jsx
    │   ├── Card.jsx
    │   ├── Input.jsx
    │   ├── PillButton.jsx
    │   └── Segmented.jsx
    └── pages/
        └── CalculatorPage.jsx  # Main calculator page
```

---

## How the Calculation Works

1. **Risk amount** = `balance × (riskPercent / 100)`
2. **Price move** = `stopLossPips` converted to price units via instrument's `pipToPrice()`
3. **Loss per lot** = `priceMove × usdPer1MoveAt1Lot`
4. **Raw lot** = `riskAmount / lossPerLot`
5. **Rounded lot** = rounded down to the instrument's lot step, floored at minimum lot
6. **Actual SL $** = `finalLot × lossPerLot`
7. **TP $** = `finalLot × tpPriceMove × usdPer1MoveAt1Lot` (when TP pips entered)
8. **R:R** = `tpAmount / actualRisk`

---

## Broker Override Field

The `$ per 1.00 move @ 1.0 lot` field is what makes this calculator accurate across brokers.

**How to find it in MT5:**
1. Open MT5 → right-click the symbol in Market Watch → **Specification**
2. Look for **Contract Size** and **Tick Value**
3. For Gold on PU Prime: contract size = 100 → `$100 per $1 move @ 1.0 lot`
4. For indices, this value varies by broker — always override from specs

The field is saved per-instrument, so each symbol remembers its own value.

---

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Supported Instruments

| Symbol | Description | Default $/move/lot |
|---|---|---|
| XAUUSD | Gold | $100 |
| XAGUSD | Silver | $5000 (override recommended) |
| NAS100 | Nasdaq 100 | $1 (override required) |
| SP500 | S&P 500 | $1 (override required) |
