export default function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex rounded-xl bg-zinc-800 p-1 border border-zinc-700">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={[
            "px-3 py-1.5 rounded-lg text-sm font-medium transition",
            value === o.value
              ? "bg-zinc-950 text-zinc-100"
              : "text-zinc-200 hover:text-zinc-100",
          ].join(" ")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}