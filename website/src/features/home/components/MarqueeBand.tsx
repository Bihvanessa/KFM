const WORDS = ['Prayer', 'Fasting', 'The Word', 'Charity'];

/** Slow-moving band of the four arms of ministry. */
export const MarqueeBand = () => {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="relative overflow-hidden border-b border-slate-100 bg-white py-7 sm:py-9" aria-label="Prayer, Fasting, The Word, Charity">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]" aria-hidden="true">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span
                  className={`font-display text-5xl sm:text-7xl font-medium tracking-tight px-8 sm:px-10 ${
                    i % 2 === 0 ? 'text-kfm-navy-ink' : 'text-outline italic'
                  }`}
                >
                  {w}
                </span>
                <span className="text-kfm-rose text-2xl sm:text-3xl">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
