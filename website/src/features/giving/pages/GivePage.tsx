import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Phone } from 'lucide-react';
import { CONTACT, SERVICE_TIMES } from '@kfm/shared';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { Choices, Field, inputCls } from '@/components/ui/form';
import heroImg from '@/assets/as.jpeg';

const PURPOSES = [
  { value: 'Tithe', label: 'Tithe' },
  { value: 'Offering', label: 'Offering' },
  { value: 'Building Fund', label: 'Building fund' },
  { value: 'Missions & Outreach', label: 'Missions and outreach' },
] as const;
const METHODS = [
  { value: 'MTN Mobile Money', label: 'MTN Mobile Money' },
  { value: 'Orange Money', label: 'Orange Money' },
  { value: 'Card', label: 'Visa / Mastercard' },
] as const;
const AMOUNTS = [5000, 10000, 20000, 50000];

const xaf = (n: number) => `${n.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} XAF`;
const tel = (n: string) => `tel:${n.replace(/\s/g, '')}`;

/**
 * Online payment (Fapshi) is not connected yet. The form is ready; until the payment is switched on,
 * giving it a go explains plainly how to give in the meantime — nothing is charged or recorded.
 */
const ONLINE_GIVING_READY = false;

export const GivePage = () => {
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number]['value']>('Tithe');
  const [method, setMethod] = useState<(typeof METHODS)[number]['value']>('MTN Mobile Money');
  const [amount, setAmount] = useState(10000);
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notReady, setNotReady] = useState(false);
  const [error, setError] = useState('');

  const total = custom ? Math.round(Number(custom)) || 0 : amount;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (total < 100) return setError('Please choose or type an amount of at least 100 XAF.');
    setError('');
    if (!ONLINE_GIVING_READY) setNotReady(true);
  };

  const page = (
    <>
      <PageHero
        eyebrow="Support"
        title="Give with a cheerful heart."
        accentWords={['cheerful']}
        image={heroImg}
        imagePosition="center 12%"
        intro="“Each one must give as he has decided in his heart, not reluctantly or under compulsion, for God loves a cheerful giver.” — 2 Corinthians 9:7"
      />

      <section className="py-24 sm:py-28 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14 lg:gap-16">
          <Assemble x={-220} className="lg:col-span-5">
            <SectionHeading eyebrow="Your giving" title="Tithes and offerings">
              Your giving supports the work of the ministry: worship, discipleship, outreach to families in need and the building of our church home.
            </SectionHeading>

            <div className="mt-10 space-y-8">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">Give at a service</p>
                <ul className="mt-3 space-y-2">
                  {SERVICE_TIMES.map((s) => (
                    <li key={s.day} className="flex justify-between gap-4 border-b border-slate-200 pb-2">
                      <span className="text-slate-600">{s.day} · {s.label}</span>
                      <span className="font-semibold text-kfm-navy-ink tabular-nums">{s.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">Questions about giving</p>
                <p className="mt-2 text-slate-600">
                  Call the church office on{' '}
                  <a href={tel(CONTACT.givingPhone)} className="font-semibold text-kfm-navy-ink link-underline">{CONTACT.givingPhone}</a>
                  <span className="block text-sm text-slate-500 mt-1">{CONTACT.officeHours}</span>
                </p>
              </div>
            </div>
          </Assemble>

          <Assemble x={220} rotate={3} delay={0.06} className="lg:col-span-7">
            {notReady ? (
              <div className="rounded-[24px] bg-kfm-ice/70 p-8 sm:p-10" role="status">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">Online giving opens soon</p>
                <h3 className="mt-4 text-3xl font-semibold text-kfm-navy-ink leading-tight">Thank you for your heart to give.</h3>
                <p className="mt-4 text-slate-600 leading-relaxed">
                  Paying with Mobile Money and cards on the website is being set up, so nothing was charged. Until it opens, you can give your{' '}
                  {purpose.toLowerCase()} of <strong className="text-kfm-navy-ink">{xaf(total)}</strong> during any service, or call the church office and
                  we will help you.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={tel(CONTACT.givingPhone)} className="btn-sweep btn-main h-12 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2">
                    <Phone className="w-4 h-4" /> {CONTACT.givingPhone}
                  </a>
                </div>
                <button type="button" onClick={() => setNotReady(false)} className="mt-7 font-semibold text-kfm-blue link-underline">
                  Back to the form
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-7">
                <Choices legend="What is your gift for?" options={PURPOSES} value={purpose} onChange={setPurpose} />

                <fieldset>
                  <legend className="mb-3 text-[15px] font-semibold text-kfm-navy-ink">Amount</legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {AMOUNTS.map((a) => {
                      const on = !custom && amount === a;
                      return (
                        <button
                          type="button"
                          key={a}
                          aria-pressed={on}
                          onClick={() => {
                            setAmount(a);
                            setCustom('');
                            setError('');
                          }}
                          className={`h-14 rounded-2xl text-[15px] font-semibold tabular-nums transition-all duration-300 ${
                            on ? 'bg-kfm-navy-ink text-white' : 'bg-kfm-ice text-kfm-navy-ink hover:bg-slate-200'
                          }`}
                        >
                          {xaf(a)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 relative">
                    <label htmlFor="g-custom" className="sr-only">Another amount in XAF</label>
                    <input
                      id="g-custom"
                      inputMode="numeric"
                      className={`${inputCls} pr-16 tabular-nums`}
                      value={custom}
                      onChange={(e) => {
                        setCustom(e.target.value.replace(/[^\d]/g, '').slice(0, 9));
                        setError('');
                      }}
                      placeholder="Or type another amount"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">XAF</span>
                  </div>
                  {error && <p className="mt-1.5 text-sm text-kfm-rose font-medium">{error}</p>}
                </fieldset>

                <Choices legend="How would you like to pay?" options={METHODS} value={method} onChange={setMethod} />

                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Your name" hint="optional" htmlFor="g-name">
                    <input id="g-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                  </Field>
                  <Field label="Email for your receipt" hint="optional" htmlFor="g-email">
                    <input id="g-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </Field>
                </div>

                <div className="rounded-2xl bg-kfm-ice/70 px-5 py-4 flex items-center justify-between gap-4">
                  <span className="text-slate-600">{purpose} · {method}</span>
                  <span className="font-display text-2xl text-kfm-navy-ink tabular-nums whitespace-nowrap">{xaf(total)}</span>
                </div>

                <button type="submit" className="btn-sweep btn-main w-full h-14 rounded-full font-semibold inline-flex items-center justify-center gap-2">
                  <Heart className="w-5 h-5" /> Give {xaf(total)}
                </button>
                {!ONLINE_GIVING_READY && (
                  <p className="text-center text-sm text-slate-500">Online payment opens soon. Nothing is charged yet.</p>
                )}
              </form>
            )}
          </Assemble>
        </div>
      </section>

      <section className="pb-24 sm:pb-28 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <Assemble y={90}>
            <Link to="/partnership" className="group block rounded-[30px] bg-kfm-navy text-white p-8 sm:p-12 lg:p-14">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="max-w-2xl">
                  <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">Partnership</p>
                  <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-medium tracking-tight">Want to stand with the ministry over time?</h2>
                  <p className="mt-4 text-white/70 leading-relaxed">Prayer partners, charity and outreach, vision and stewardship — find out how partnership works.</p>
                </div>
                <span className="btn-sweep btn-main-light h-14 px-7 rounded-full font-semibold inline-flex items-center gap-2 self-start md:self-auto">
                  Become a partner <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </Assemble>
        </div>
      </section>
    </>
  );

  if (ONLINE_GIVING_READY) return page;

  // Payment gateway not connected yet: the page stays out of reach, softly blurred behind a notice
  return (
    <div className="relative">
      <div aria-hidden="true" inert className="blur-md pointer-events-none select-none">
        {page}
      </div>
      <div className="absolute inset-0 z-10 bg-white/40 px-5 pt-28 sm:pt-36">
        <div
          role="status"
          className="sticky top-28 mx-auto max-w-lg rounded-[28px] bg-white p-8 sm:p-10 text-center shadow-2xl ring-1 ring-slate-200"
        >
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-kfm-ice text-kfm-blue">
            <Heart className="h-6 w-6" />
          </span>
          <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">Support</p>
          <h1 className="mt-3 font-display text-[2rem] sm:text-[2.4rem] leading-tight text-kfm-navy-ink">Online giving is coming soon</h1>
          <p className="mt-4 text-slate-600 leading-relaxed">
            We are setting up Mobile Money and card payments on the website. Until then, you can give during any service, or call the
            church office and we will help you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={tel(CONTACT.givingPhone)} className="btn-sweep btn-main h-12 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2">
              <Phone className="w-4 h-4" /> {CONTACT.givingPhone}
            </a>
            <Link
              to="/"
              className="h-12 px-6 rounded-full border border-slate-300 text-kfm-navy-ink text-sm font-semibold inline-flex items-center gap-2 hover:bg-kfm-navy-ink hover:text-white transition-colors"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
