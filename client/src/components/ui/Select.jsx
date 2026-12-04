export default function Select({ label, id, name, error, children, className = '', ...props }) {
  const selectId = id || name;
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={selectId} className="block text-sm font-medium text-slate-700">{label}</label>}
      <select
        id={selectId}
        name={name}
        aria-invalid={Boolean(error)}
        className={`block min-h-[42px] w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,.03)] transition-[border-color,box-shadow,background-color] focus:outline-none focus:ring-2 ${error ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
