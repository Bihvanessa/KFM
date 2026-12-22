import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { BRAND, CONTACT, SERVICE_TIMES, SOCIAL_LINKS } from '@kfm/shared';
import { Reveal } from '@/components/ui/Reveal';
import { SocialIcon } from '@/components/ui/SocialIcon';
import logoImg from '@/assets/logo.jpeg';

const BIG_LINKS = [
  { name: 'Watch', to: '/sermons' },
  { name: 'About', to: '/about' },
  { name: 'Events', to: '/events' },
  { name: 'Giving', to: '/give' },
  { name: 'Contact', to: '/contact' },
];

const COLUMNS = [
  {
    title: 'Get involved',
    links: [
      { name: 'Discipleship track', to: '/discipleship' },
      { name: 'Upcoming events', to: '/events' },
      { name: 'Ministry gallery', to: '/gallery' },
      { name: 'Covenant partnership', to: '/partnership' },
    ],
  },
  {
    title: 'Get care',
    links: [
      { name: 'Book an appointment', to: '/#appointment' },
      { name: 'Prayer request', to: '/contact' },
      { name: 'Sermons & teachings', to: '/sermons' },
      { name: 'Contact the office', to: '/contact' },
    ],
  },
];

const socialHref = (url: string) => url || '#';

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white text-kfm-navy-ink">
      {/* Stay connected */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <Reveal className="flex flex-col md:flex-row md:items-center gap-8 md:gap-14">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight shrink-0">Stay connected</h2>
          <ul className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-5">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.key}>
                <a
                  href={socialHref(s.url)}
                  target={s.url ? '_blank' : undefined}
                  rel="noreferrer"
                  className="group flex items-center gap-3 font-semibold text-[15px]"
                >
                  <span className="w-11 h-11 rounded-full bg-kfm-navy-ink text-white flex items-center justify-center transition-all duration-300 group-hover:bg-kfm-blue group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-kfm-blue/30">
                    <SocialIcon name={s.key} className="w-[18px] h-[18px]" />
                  </span>
                  <span className="link-underline">{s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      {/* Brand gradient line */}
      <div className="h-[5px] bg-gradient-to-r from-kfm-blue via-[#2E8FD0] to-[#7FC8F0]" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-28 lg:pb-10">
        {/* Brand row */}
        <div className="flex items-center justify-between gap-4 pb-8 border-b border-slate-200">
          <Link to="/" className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full ring-1 ring-black/5 overflow-hidden bg-white">
              <img src={logoImg} alt="" className="w-full h-full object-contain" />
            </span>
            <span className="font-display font-semibold text-base sm:text-lg uppercase tracking-[0.12em]">
              {BRAND.name}
            </span>
          </Link>
          <Link
            to="/login"
            className="hidden sm:inline-flex px-6 py-3 rounded-full border-2 border-kfm-blue text-kfm-navy-ink font-bold text-sm hover:bg-kfm-blue hover:text-white transition-colors duration-300"
          >
            Workers' Dashboard
          </Link>
        </div>

        {/* Link grid */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-12 pt-12">
          <ul className="col-span-2 sm:col-span-1 lg:col-span-3 space-y-1">
            {BIG_LINKS.map((l) => (
              <li key={l.name}>
                <Link
                  to={l.to}
                  className="group inline-flex items-center gap-2 font-display text-[2rem] leading-[1.25] font-medium tracking-tight hover:text-kfm-blue transition-colors"
                >
                  {l.name}
                  <ArrowRight className="w-5 h-5 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>

          {COLUMNS.map((col) => (
            <div key={col.title} className="lg:col-span-3">
              <h3 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#4AA5DF] mb-4">{col.title}</h3>
              <ul className="space-y-1">
                {col.links.map((l) => (
                  <li key={l.name}>
                    <Link to={l.to} className="inline-block py-1.5 link-underline text-[15px] text-slate-700 hover:text-kfm-navy-ink">
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <h3 className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#4AA5DF] mb-4">Visit us</h3>
            <ul className="space-y-2.5 text-[15px] text-slate-700">
              {SERVICE_TIMES.map((s) => (
                <li key={s.day} className="flex justify-between gap-4">
                  <span>{s.day}</span>
                  <span className="font-semibold text-kfm-navy-ink tabular-nums">{s.time}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
              <li className="flex gap-2.5"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-kfm-blue" />{CONTACT.address}</li>
              <li className="flex gap-2.5"><Phone className="w-4 h-4 mt-0.5 shrink-0 text-kfm-blue" /><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="link-underline py-1.5 -my-1.5">{CONTACT.phone}</a><span className="text-slate-300">/</span><a href={`tel:${CONTACT.phoneAlt.replace(/\s/g, '')}`} className="link-underline py-1.5 -my-1.5">{CONTACT.phoneAlt}</a></li>
              <li className="flex gap-2.5"><Mail className="w-4 h-4 mt-0.5 shrink-0 text-kfm-blue" /><a href={`mailto:${CONTACT.email}`} className="link-underline py-1.5 -my-1.5">{CONTACT.email}</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-1 -ml-2.5">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.key}
                href={socialHref(s.url)}
                target={s.url ? '_blank' : undefined}
                rel="noreferrer"
                aria-label={s.label}
                className="w-11 h-11 flex items-center justify-center text-kfm-navy-ink hover:text-kfm-blue transition-colors"
              >
                <SocialIcon name={s.key} className="w-[22px] h-[22px]" />
              </a>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-slate-600">
            <span>© {year} {BRAND.name}</span>
            <Link to="/about" className="py-2 link-underline hover:text-kfm-navy-ink">Constitution & By-Laws</Link>
            <Link to="/login" className="py-2 link-underline hover:text-kfm-navy-ink sm:hidden">Workers' Dashboard</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
