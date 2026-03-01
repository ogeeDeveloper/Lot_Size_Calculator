export default function Alert({ type = "info", title, children }) {
  const styles =
    type === "warn"
      ? "border-amber-500/40 bg-amber-500/10 text-amber-100"
      : type === "error"
      ? "border-red-500/40 bg-red-500/10 text-red-100"
      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-100";

  return (
    <div className={`rounded-xl border px-4 py-3 ${styles}`}>
      {title && <div className="font-semibold">{title}</div>}
      <div className="text-sm mt-1">{children}</div>
    </div>
  );
}