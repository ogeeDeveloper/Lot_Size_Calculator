export default function Card({ title, children, right }) {
  return (
    <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 shadow-xl">
      {(title || right) && (
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
          {right}
        </div>
      )}
      <div className="px-5 pb-5">{children}</div>
    </div>
  );
}