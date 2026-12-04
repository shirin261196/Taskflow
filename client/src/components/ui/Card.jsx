export default function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,.03),0_8px_24px_rgba(15,23,42,.025)] ${className}`}>
      {children}
    </div>
  );
}
