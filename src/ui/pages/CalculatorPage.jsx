import { useEffect, useMemo, useState } from "react";
import Card from "../components/Card";
import Input from "../components/Input";
import PillButton from "../components/PillButton";
import Segmented from "../components/Segmented";
import Alert from "../components/Alert";

import { INSTRUMENTS, instrumentList } from "../../domain/instruments";
import { calculatePositionUseCase } from "../../application/calculatePositionUseCase";
import { loadPrefs, savePrefs } from "../../infrastructure/storage";

export default function CalculatorPage() {
  const saved = loadPrefs();

  const [instrumentKey, setInstrumentKey] = useState(saved?.instrumentKey ?? "XAUUSD");

  // Quick toggle for indices
  const [indexToggle, setIndexToggle] = useState(saved?.indexToggle ?? "NAS100");

  const instrument = useMemo(() => INSTRUMENTS[instrumentKey], [instrumentKey]);

  const [balance, setBalance] = useState(saved?.balance ?? 80);
  const [riskPercent, setRiskPercent] = useState(saved?.riskPercent ?? 2);
  const [stopLossPips, setStopLossPips] = useState(saved?.stopLossPips ?? 100);
  const [takeProfitPips, setTakeProfitPips] = useState(saved?.takeProfitPips ?? "");

  // Broker-dependent value: $ loss for a 1.00 price move @ 1.0 lot
  const [usdPer1MoveAt1Lot, setUsdPer1MoveAt1Lot] = useState(
    saved?.usdPer1MoveAt1Lot?.[instrumentKey] ??
      instrument.defaultUsdPer1MoveAt1Lot
  );

  // persist
  useEffect(() => {
    const prefs = {
      instrumentKey,
      indexToggle,
      balance,
      riskPercent,
      stopLossPips,
      takeProfitPips,
      usdPer1MoveAt1Lot: {
        ...(saved?.usdPer1MoveAt1Lot ?? {}),
        [instrumentKey]: usdPer1MoveAt1Lot,
      },
    };
    savePrefs(prefs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instrumentKey, indexToggle, balance, riskPercent, stopLossPips, takeProfitPips, usdPer1MoveAt1Lot]);

  // If switching instruments, load last usdPer1MoveAt1Lot for it
  useEffect(() => {
    const prefs = loadPrefs();
    const next = prefs?.usdPer1MoveAt1Lot?.[instrumentKey];
    setUsdPer1MoveAt1Lot(next ?? INSTRUMENTS[instrumentKey].defaultUsdPer1MoveAt1Lot);
  }, [instrumentKey]);

  const computed = useMemo(() => {
    return calculatePositionUseCase({
      balance: Number(balance),
      riskPercent: Number(riskPercent),
      stopLossPips: Number(stopLossPips),
      takeProfitPips: Number(takeProfitPips) || 0,
      instrument,
      usdPer1MoveAt1Lot: Number(usdPer1MoveAt1Lot),
    });
  }, [balance, riskPercent, stopLossPips, takeProfitPips, instrument, usdPer1MoveAt1Lot]);

  // Instrument toggle for indices
  const handleIndexToggle = (val) => {
    setIndexToggle(val);
    setInstrumentKey(val);
  };

  const riskButtons = [1, 2, 3, 5];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Lot Size Calculator
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              PU Prime-friendly sizing with broker spec override (accurate for Gold + Indices).
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Segmented
              value={indexToggle}
              onChange={handleIndexToggle}
              options={[
                { label: "NAS100", value: "NAS100" },
                { label: "SP500", value: "SP500" },
              ]}
            />
          </div>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-4">
          <Card
            title="Inputs"
            right={
              <select
                value={instrumentKey}
                onChange={(e) => setInstrumentKey(e.target.value)}
                className="rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              >
                {instrumentList.map((i) => (
                  <option key={i.key} value={i.key}>
                    {i.label}
                  </option>
                ))}
              </select>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Account Balance ($)"
                type="number"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                min="1"
              />

              <div>
                <div className="flex items-end justify-between">
                  <span className="text-sm font-medium text-zinc-200">Risk %</span>
                  {computed?.riskWarning && (
                    <span className="text-xs text-amber-300">High risk</span>
                  )}
                </div>

                <div className="mt-2 flex gap-2 flex-wrap">
                  {riskButtons.map((p) => (
                    <PillButton
                      key={p}
                      active={Number(riskPercent) === p}
                      onClick={() => setRiskPercent(p)}
                      type="button"
                    >
                      {p}%
                    </PillButton>
                  ))}
                  <input
                    className="w-24 rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                    type="number"
                    value={riskPercent}
                    onChange={(e) => setRiskPercent(e.target.value)}
                    min="0.1"
                    step="0.1"
                  />
                </div>
              </div>

              <Input
                label="Stop Loss (pips)"
                hint="Minimum 20"
                type="number"
                value={stopLossPips}
                onChange={(e) => setStopLossPips(e.target.value)}
                min="20"
                error={
                  Number(stopLossPips) > 0 && Number(stopLossPips) < 20
                    ? "Minimum stop loss is 20 pips."
                    : null
                }
              />

              <Input
                label="Take Profit (pips)"
                hint="Optional — shows TP amount & R:R"
                type="number"
                value={takeProfitPips}
                onChange={(e) => setTakeProfitPips(e.target.value)}
                min="1"
              />

              <Input
                label="$ per 1.00 move @ 1.0 lot"
                hint="Override from MT5 specs"
                type="number"
                value={usdPer1MoveAt1Lot}
                onChange={(e) => setUsdPer1MoveAt1Lot(e.target.value)}
                min="0.0001"
                step="0.01"
              />
            </div>

            <div className="mt-4 text-xs text-zinc-400">
              Tip: In MT5 specs, look for contract size/tick value. This field makes the calculator correct
              for NAS100/SP500 across any broker.
            </div>
          </Card>

          <Card title="Results">
            {computed.errors.length > 0 ? (
              <Alert type="error" title="Fix inputs">
                <ul className="list-disc ml-5">
                  {computed.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4">
                  <div className="text-xs text-zinc-400">Recommended Lot</div>
                  <div className="text-2xl font-semibold mt-1">
                    {computed.roundedLot.toFixed(2)}
                  </div>

                  <div className="mt-3 text-xs text-zinc-400">SL Price Move</div>
                  <div className="text-lg font-medium mt-1">
                    {computed.priceMove.toFixed(instrument.decimals)}{" "}
                    <span className="text-zinc-400 text-sm">(price units)</span>
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4">
                  <div className="text-xs text-zinc-400">SL Amount (loss if hit)</div>
                  <div className="text-2xl font-semibold mt-1 text-red-400">
                    -${computed.actualRisk.toFixed(2)}
                  </div>

                  <div className="mt-3 text-xs text-zinc-400">Risk %</div>
                  <div className="text-lg font-medium mt-1">
                    {computed.actualRiskPercent.toFixed(2)}%{" "}
                    <span className="text-zinc-400 text-sm">of balance</span>
                  </div>
                </div>

                {computed.tpAmount != null && (
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4">
                    <div className="text-xs text-zinc-400">TP Amount (profit if hit)</div>
                    <div className="text-2xl font-semibold mt-1 text-emerald-400">
                      +${computed.tpAmount.toFixed(2)}
                    </div>

                    <div className="mt-3 text-xs text-zinc-400">TP Price Move</div>
                    <div className="text-lg font-medium mt-1">
                      {computed.tpPriceMove.toFixed(instrument.decimals)}{" "}
                      <span className="text-zinc-400 text-sm">(price units)</span>
                    </div>
                  </div>
                )}

                {computed.rrRatio != null && (
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4">
                    <div className="text-xs text-zinc-400">Risk : Reward</div>
                    <div className="text-2xl font-semibold mt-1">
                      1 : {computed.rrRatio.toFixed(2)}
                    </div>

                    <div className="mt-3 text-xs text-zinc-400">Risk Amount (target)</div>
                    <div className="text-lg font-medium mt-1">
                      ${computed.riskAmount.toFixed(2)}{" "}
                      <span className="text-zinc-400 text-sm">to risk</span>
                    </div>
                  </div>
                )}

                {computed.riskWarning && (
                  <div className="sm:col-span-2">
                    <Alert type="warn" title="Risk Warning">
                      You’re risking <b>{Number(riskPercent).toFixed(2)}%</b> per trade. Many traders cap
                      risk at 1–2% to avoid drawdowns.
                    </Alert>
                  </div>
                )}

                {computed.minLotApplied && (
                  <div className="sm:col-span-2">
                    <Alert title="Minimum Lot Applied">
                      Your calculated lot was below the broker minimum. We used the minimum lot (
                      {instrument.minLot.toFixed(2)}) which may change your true risk.
                    </Alert>
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card title="Instrument Profile (PU Prime defaults)">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
                <div className="text-xs text-zinc-400">Min Lot</div>
                <div className="font-semibold mt-1">{instrument.minLot}</div>
              </div>
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
                <div className="text-xs text-zinc-400">Lot Step</div>
                <div className="font-semibold mt-1">{instrument.lotStep}</div>
              </div>
              <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
                <div className="text-xs text-zinc-400">Decimals</div>
                <div className="font-semibold mt-1">{instrument.decimals}</div>
              </div>
            </div>
          </Card>

          <footer className="text-center text-xs text-zinc-500 mt-2">
            Saves balance + instrument automatically. Built for fast sizing on mobile.
          </footer>
        </div>
      </div>
    </div>
  );
}