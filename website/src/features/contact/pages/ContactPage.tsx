import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT, SERVICE_TIMES, SOCIAL_LINKS, contactMessageSchema, fieldErrors } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { PageHero } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { SocialIcon } from '@/components/ui/SocialIcon';
import heroImg from '@/assets/im4.jpeg';

/** Prayer requests go to pastoral care; everything else to the Secretary's inbox. */
const SUBJECTS = [
  { value: 'General Inquiry', label: 'General question' },
  { value: 'Prayer Request', label: 'Prayer request', pastoral: true },
  { value: 'Testimony', label: 'Share a testimony' },
  { value: 'Partnership', label: 'Partnership & giving' },
];

const EMPTY = { name: '', email: '', phone: '', subject: SUBJECTS[0].value, message: '' };
const inputCls =
  'w-full h-12 px-4 rounded-md border border-slate-300 bg-white text-[15px] text-kfm-navy-ink outline-none transition-all duration-200 focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10';

const Field = ({ label, htmlFor, required, error, children }: { label: string; htmlFor: string; required?: boolean; error?: string; children: ReactNode }) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-2 text-[15px] font-semibold text-kfm-navy-ink">
      {label} {required && <span className="font-normal text-slate-500">(required)</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-sm text-kfm-rose font-medium">{error}</p>}
  </div>
);

const tel = CONTACT.phone.replace(/\s/g, '');
const whatsapp = SOCIAL_LINKS.find((s) => s.key === 'whatsapp')?.url || `https://wa.me/${tel.replace('+', '')}`;
const MAP_EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(CONTACT.address)}&z=13&output=embed`;

export const ContactPage = () => {
  const { submitPrayerRequest, submitContactMessage } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactMessageSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setSending(true);
    setTimeout(() => {
      if (SUBJECTS.find((s) => s.value === parsed.data.subject)?.pastoral) submitPrayerRequest(parsed.data);
      else submitContactMessage(parsed.data);
      setSent(parsed.data.name.split(' ')[0]);
      setSending(false);
      setForm(EMPTY);
    }, 600);
  };

  const channels = [
    { icon: <Phone className="w-5 h-5" />, label: 'Call the office', value: CONTACT.phone, href: `tel:${tel}` },
    { icon: <Phone className="w-5 h-5" />, label: 'Second line', value: CONTACT.phoneAlt, href: `tel:${CONTACT.phoneAlt.replace(/\s/g, '')}` },
    { icon: <SocialIcon name="whatsapp" className="w-5 h-5" />, label: 'WhatsApp group', value: 'Join our community', href: whatsapp, external: true },
    { icon: <Mail className="w-5 h-5" />, label: 'Email', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: <MapPin className="w-5 h-5" />, label: 'Visit', value: 'Get directions', href: CONTACT.mapsUrl, external: true },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We'd love to hear from you."
        accentWords={['hear', 'from', 'you.']}
        image={heroImg}
        intro="A question, a prayer request or a testimony — write to us, call, or come by the church office."
      />

      {/* Quick channels */}
      <section className="pt-6 sm:pt-8 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {channels.map((c, i) => (
            <Assemble key={c.label} y={150 + (i % 5) * 25} rotate={i % 2 ? 9 : -9} scale={0.8} delay={(i % 5) * 0.05}>
              <a
                href={c.href}
                {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="group relative flex flex-col h-full rounded-[22px] bg-kfm-ice/70 p-5 sm:p-6 transition-all duration-500 hover:bg-kfm-navy-ink hover:text-white hover:-translate-y-1"
              >
                <span className="w-11 h-11 rounded-full bg-white text-kfm-blue flex items-center justify-center transition-colors group-hover:bg-white/10 group-hover:text-white">
                  {c.icon}
                </span>
                <span className="mt-8 text-sm text-slate-500 transition-colors group-hover:text-white/60">{c.label}</span>
                <span className="mt-1 text-[15px] sm:text-base font-semibold text-kfm-navy-ink [overflow-wrap:anywhere] transition-colors group-hover:text-white">{c.value}</span>
                <ArrowUpRight className="absolute right-5 top-5 w-5 h-5 text-slate-400 transition-all duration-300 group-hover:text-white group-hover:rotate-45" />
              </a>
            </Assemble>
          ))}
        </div>
      </section>

      {/* Form */}
      <section className="py-24 sm:py-28 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14 lg:gap-16">
          <Assemble x={-240} className="lg:col-span-5">
            <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">
              <span className="w-10 h-px bg-kfm-blue" /> Send a message
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] font-semibold tracking-tight text-kfm-navy-ink">Get in touch</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-slate-600">
              Our secretariat reads every message and replies within two working days. Prayer requests go straight to our
              pastoral team and are kept confidential.
            </p>

            <div className="mt-10 space-y-8">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">Church office</p>
                <p className="mt-2 text-[16px] text-kfm-navy-ink">{CONTACT.address}</p>
                <p className="mt-1 text-slate-500">{CONTACT.officeHours}</p>
              </div>
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">Service times</p>
                <ul className="mt-3 space-y-2">
                  {SERVICE_TIMES.map((s) => (
                    <li key={s.day} className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                      <span className="text-slate-600">{s.day} · {s.label}</span>
                      <span className="font-semibold text-kfm-navy-ink tabular-nums">{s.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Assemble>

          <Assemble x={240} rotate={3} delay={0.06} className="lg:col-span-7">
            {sent ? (
              <div className="rounded-[24px] bg-kfm-ice/70 p-10 text-center">
                <span className="mx-auto w-16 h-16 rounded-full bg-kfm-blue text-white flex items-center justify-center animate-pop-in">
                  <Check className="w-8 h-8" strokeWidth={3} />
                </span>
                <h3 className="mt-6 text-3xl font-semibold text-kfm-navy-ink">Thank you, {sent}.</h3>
                <p className="mt-3 text-slate-600">Your message is with us — we will get back to you soon.</p>
                <button onClick={() => setSent(null)} className="mt-7 font-semibold text-kfm-blue link-underline">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-6">
                <fieldset>
                  <legend className="mb-3 text-[15px] font-semibold text-kfm-navy-ink">What is it about?</legend>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map((s) => (
                      <button
                        type="button"
                        key={s.value}
                        aria-pressed={form.subject === s.value}
                        onClick={() => setForm((f) => ({ ...f, subject: s.value }))}
                        className={`h-11 px-5 rounded-full text-sm font-semibold transition-all duration-300 ${
                          form.subject === s.value ? 'bg-kfm-navy-ink text-white' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-slate-200'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Your name" required error={errors.name} htmlFor="c-name">
                    <input id="c-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                  <Field label="Email" required error={errors.email} htmlFor="c-email">
                    <input id="c-email" type="email" className={inputCls} value={form.email} onChange={set('email')} autoComplete="email" />
                  </Field>
                </div>
                <Field label="Phone / WhatsApp" error={errors.phone} htmlFor="c-phone">
                  <input id="c-phone" type="tel" className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+237 6XX XXX XXX" autoComplete="tel" />
                </Field>
                <Field label="Message" required error={errors.message} htmlFor="c-msg">
                  <textarea id="c-msg" rows={6} className={`${inputCls} h-auto py-3 resize-y`} value={form.message} onChange={set('message')} />
                </Field>
                <button
                  type="submit"
                  disabled={sending}
                  className="group inline-flex items-center gap-3 px-8 py-4 bg-kfm-navy-mid hover:bg-kfm-blue text-white font-semibold rounded-md transition-colors duration-300 disabled:opacity-60"
                >
                  {sending ? 'Sending…' : 'Send message'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </form>
            )}
          </Assemble>
        </div>
      </section>

      {/* Map + appointment */}
      <section className="pb-24 sm:pb-28 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-4">
          <Assemble x={-260} rotate={-4} scale={0.9} className="lg:col-span-8"><div className="relative h-full rounded-[26px] overflow-hidden bg-kfm-ice min-h-[380px]">
            <iframe
              title="Map to KFM Global"
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full border-0 grayscale-[35%]"
            />
            <a
              href={CONTACT.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute left-4 bottom-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white text-kfm-navy-ink text-sm font-semibold shadow-lg hover:bg-kfm-navy-ink hover:text-white transition-colors"
            >
              <MapPin className="w-4 h-4" /> Open in Google Maps
            </a>
          </div></Assemble>
          <Assemble x={260} rotate={6} scale={0.9} delay={0.08} className="lg:col-span-4"><div className="h-full rounded-[26px] bg-kfm-navy text-white p-8 sm:p-10 flex flex-col">
            <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">Pastoral care</p>
            <h3 className="mt-4 text-3xl font-semibold leading-tight tracking-tight">Need to talk with a pastor?</h3>
            <p className="mt-4 text-white/70 leading-relaxed">
              Counselling, prayer, marriage preparation or baby dedication — book a time that suits you.
            </p>
            <Link
              to="/#appointment"
              className="group mt-auto pt-10 inline-flex items-center justify-between"
            >
              <span className="h-14 px-7 rounded-full bg-kfm-rose group-hover:bg-kfm-rose-hover font-semibold inline-flex items-center gap-2 transition-colors">
                Book an appointment <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </div></Assemble>
        </div>
      </section>
    </>
  );
};
