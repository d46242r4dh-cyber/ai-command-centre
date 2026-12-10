/** The logo: a small radar-style signal mark plus the app name. */
export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative grid h-8 w-8 place-items-center rounded-[10px] bg-accent text-accent-ink">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="2.6" fill="currentColor" />
          <path d="M5.5 12a6.5 6.5 0 0 1 6.5-6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18.5 12a6.5 6.5 0 0 1-6.5 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="font-display text-[17px] font-semibold leading-none tracking-tight text-ink">
        Command Centre
      </span>
    </div>
  );
}
