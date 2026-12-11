// Marca do calendário: um cartão de calendário com dois círculos que se encontram.
export function LogoMark({ className = 'size-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Logo Te vejo quando">
      <rect x="2" y="2" width="60" height="60" rx="18" fill="#2B1E3D" />
      <rect x="14" y="12" width="36" height="8" rx="4" fill="#F3EEFB" opacity=".35" />
      <circle cx="26" cy="37" r="13" fill="#7B3FE4" />
      <circle cx="38" cy="37" r="13" fill="#D63B7A" style={{ mixBlendMode: 'screen' }} />
      <circle cx="38" cy="37" r="13" fill="none" stroke="#F3EEFB" strokeWidth="3" />
      <path d="M50 10l1.6 3.4L55 15l-3.4 1.6L50 20l-1.6-3.4L45 15l3.4-1.6z" fill="#FFE27A" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <div className="flex items-center gap-3">
      <LogoMark className="size-11 shrink-0" />
      <div className="leading-none">
        <p className="font-display text-3xl italic font-semibold text-[#2B1E3D]">Te vejo quando?</p>
        <p className="mt-1 font-body text-xs font-bold tracking-[0.18em] text-[#6E6080] uppercase">Nosso calendário</p>
      </div>
    </div>
  )
}
