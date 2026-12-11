export default function AbixoLogo({ light = false, size = 'md' }) {
  const textColor = light ? 'text-white' : 'text-[#090909]';
  const strokeColor = light ? '#FFFFFF' : '#090909';
  const sizes = {
    sm: { box: 'w-6 h-6', text: 'text-lg tracking-[0.2em]' },
    md: { box: 'w-7 h-7', text: 'text-xl sm:text-2xl tracking-[0.22em]' },
    lg: { box: 'w-9 h-9', text: 'text-3xl tracking-[0.26em]' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${textColor}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cfg.box}
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="16.5" stroke={strokeColor} strokeWidth="2.2" />
        <path d="M11 25L18 9L25 25" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M13.5 20H22.5" stroke={strokeColor} strokeWidth="2.2" />
      </svg>
      <span className={`font-display font-extrabold uppercase leading-none ${cfg.text}`}>
        ABIXO
      </span>
    </span>
  );
}
