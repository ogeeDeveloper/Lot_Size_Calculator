export function roundDownToStep(value, step) {
  if (step <= 0) return value;
  return Math.floor(value / step) * step;
}

export function calculateLot({
  balance,
  riskPercent,
  stopLossPips,
  takeProfitPips,
  instrument,
  usdPer1MoveAt1Lot,
}) {
  const errors = [];

  if (!balance || balance <= 0) errors.push("Balance must be > 0.");
  if (!riskPercent || riskPercent <= 0) errors.push("Risk % must be > 0.");
  if (!stopLossPips || stopLossPips <= 0) errors.push("Stop loss must be > 0.");
  if (stopLossPips < 20) errors.push("Minimum stop loss is 20 pips.");

  const riskWarning = riskPercent > 5;

  const priceMove = instrument.pipToPrice(stopLossPips);
  if (priceMove <= 0) errors.push("Invalid stop loss conversion.");

  const riskAmount = balance * (riskPercent / 100);

  // $ loss per 1.00 price move at 1.0 lot is broker-dependent (user editable)
  const perLotLossForMove = priceMove * usdPer1MoveAt1Lot;

  // lot = riskAmount / lossPerLotForSLMove
  const rawLot = perLotLossForMove > 0 ? riskAmount / perLotLossForMove : 0;

  const roundedLot = roundDownToStep(rawLot, instrument.lotStep);

  const finalLot = Math.max(roundedLot, instrument.minLot);

  const actualRisk = finalLot * perLotLossForMove;
  const actualRiskPercent = balance > 0 ? (actualRisk / balance) * 100 : 0;

  const tpPriceMove = takeProfitPips > 0 ? instrument.pipToPrice(takeProfitPips) : 0;
  const tpAmount = tpPriceMove > 0 ? finalLot * tpPriceMove * usdPer1MoveAt1Lot : null;
  const rrRatio = tpAmount != null && actualRisk > 0 ? tpAmount / actualRisk : null;

  return {
    errors,
    riskWarning,
    priceMove,
    riskAmount,
    rawLot,
    roundedLot: finalLot,
    actualRisk,
    actualRiskPercent,
    minLotApplied: finalLot === instrument.minLot && rawLot < instrument.minLot,
    tpPriceMove,
    tpAmount,
    rrRatio,
  };
}