import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Users, X } from 'lucide-react';
import { CONTACT, SOCIAL_LINKS } from '@kfm/shared';
import { SocialIcon } from '@/components/ui/SocialIcon';

const GROUP_URL = SOCIAL_LINKS.find((s) => s.key === 'whatsapp')?.url ?? '';
/** The church numbers people can message privately (no duplicates). */
const NUMBERS = [...new Set([CONTACT.whatsapp, CONTACT.phone, CONTACT.phoneAlt].filter(Boolean))];
const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

/**
 * "Join the challenge" choices: the church WhatsApp group, or a private chat with one of the
 * church numbers, with a ready-written first message.
 */
export const JoinOnWhatsApp = ({ open, onClose, programme }: { open: boolean; onClose: () => void; programme: string }) => {
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      back?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  const message = `Hello KFM Global, I would like to join the ${programme}.`;
  const option =
    'group flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:ring-kfm-navy-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-kfm-blue';

  // Rendered on <body>: the homepage band animates (transform) and clips its content
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-kfm-navy-ink/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-labelledby="join-title" className="relative w-full max-w-md rounded-[26px] bg-kfm-ice p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200 hover:text-kfm-navy-ink"
        >
          <X className="h-4 w-4" />
        </button>
        <h2 id="join-title" className="pr-12 font-display text-[1.7rem] leading-tight text-kfm-navy-ink">
          Join the {programme}
        </h2>
        <p className="mt-2 text-[15px] text-slate-600">Choose how you would like to join us on WhatsApp.</p>

        <div className="mt-6 space-y-3">
          {GROUP_URL && (
            <a ref={firstLink} href={GROUP_URL} target="_blank" rel="noreferrer" className={option}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-kfm-navy-ink text-white">
                <Users className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-kfm-navy-ink">Join the WhatsApp group</span>
                <span className="block text-[13px] text-slate-500">Pray along with everyone and get the daily updates</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          )}

          <p className="pt-2 text-[12px] font-bold uppercase tracking-[0.2em] text-slate-400">Or talk to us privately</p>
          {NUMBERS.map((n, i) => (
            <a key={n} ref={!GROUP_URL && i === 0 ? firstLink : undefined} href={waLink(n, message)} target="_blank" rel="noreferrer" className={option}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-kfm-navy-ink ring-1 ring-slate-200">
                <SocialIcon name="whatsapp" className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-kfm-navy-ink tabular-nums">{n}</span>
                <span className="block text-[13px] text-slate-500">Message on WhatsApp</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
};
