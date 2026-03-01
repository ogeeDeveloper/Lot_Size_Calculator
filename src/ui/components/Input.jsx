export default function Input({ label, hint, error, ...props }) {
  return (
    <label className="block">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-zinc-200">{label}</span>
        {hint && <span className="text-xs text-zinc-400">{hint}</span>}
      </div>
      <input
        {...props}
        className={[
          "mt-2 w-full rounded-xl bg-zinc-950 border px-3 py-2 text-zinc-100",
          "border-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/60",
          error ? "border-red-500/70 focus:ring-red-500/40" : "",
        ].join(" ")}
      />
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </label>
  );
}