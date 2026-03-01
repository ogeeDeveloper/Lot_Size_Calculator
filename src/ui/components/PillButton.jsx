export default function PillButton({ active, children, ...props }) {
  return (
    <button
      {...props}
      className={[
        "px-3 py-1.5 rounded-full text-sm font-medium transition",
        active
          ? "bg-emerald-500 text-zinc-950"
          : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700",
      ].join(" ")}
    >
      {children}
    </button>
  );
}