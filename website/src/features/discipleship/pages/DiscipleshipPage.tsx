import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { Choices, Eyebrow, Field, ThankYou, inputCls } from '@/components/ui/form';
import { SubmitButton, SwapContent, useSubmitStatus } from '@/components/ui/buttons';
import heroImg from '@/assets/j.jpeg';
import prayerImg from '@/assets/m.jpeg';
import fastingImg from '@/assets/l.jpeg';
import wordImg from '@/assets/plk.jpeg';
import charityImg from '@/assets/e.jpeg';

/** The four arms of the ministry (from the Constitution & By-Laws). */
const ARMS = [
  {
    title: 'Prayer',
    subtitle: 'Intercession and communion with God',
    scripture: '1 Thessalonians 5:17 · James 5:16',
    text: 'A deep, daily relationship with God. We pray for one another, for our city and for the nations, alone and together.',
    when: 'Morning watch every day at 5:00 AM',
    image: prayerImg,
    alt: 'A member praying during service',
  },
  {
    title: 'Fasting',
    subtitle: 'Consecration and spiritual discipline',
    scripture: 'Matthew 6:16–18 · Ezra 8:21',
    text: 'Fasting humbles the flesh and sharpens our hearing. We fast together regularly to seek God’s face and align with heaven.',
    when: 'Wednesday consecration fast · a three-day fast each month',
    image: fastingImg,
    alt: 'A member kneeling at the altar',
  },
  {
    title: 'Study of the Word',
    subtitle: 'Truth, doctrine and a changed life',
    scripture: '2 Timothy 2:15 · Romans 10:17',
    text: 'Sound teaching that builds faith. We learn to rightly divide the Word of God and to live it out every day.',
    when: 'Wednesday School of the Spirit (discipleship), 4:00 – 7:00 PM · Friday online Bible study, 9:00 – 10:00 PM',
    image: wordImg,
    alt: 'Teaching from the Word during service',
  },
  {
    title: 'Charity',
    subtitle: 'Compassion that reaches people',
    scripture: '1 Peter 4:10 · James 1:27 · Matthew 25:35–40',
    text: 'Love in action: meeting the physical, emotional and spiritual needs of the vulnerable and the forgotten around us.',
    when: 'Monthly outreach, hospital visits and orphanage support',
    image: charityImg,
    alt: 'Members caring for a child',
  },
];

/** The growth pathway (By-Laws, Romans 10:9 → 1 Peter 4:10). */
const STAGES = [
  { title: 'Confession and salvation', ref: 'Romans 10:9', text: 'Confessing Jesus Christ as Lord and Saviour, and being settled in grace and the assurance of eternal life.' },
  { title: 'Spiritual growth', ref: 'Ephesians 4:11–12', text: 'Taking part in the four arms of the ministry to build spiritual strength and personal fellowship with God.' },
  { title: 'Character and fellowship', ref: 'Galatians 5:22–23', text: 'Growing in integrity, humility and forgiveness, and walking closely with the church family.' },
  { title: 'Leadership and service', ref: '1 Peter 4:10', text: 'Using your gifts to serve in the ministry (intercession, worship, ushering, social) and to bring change around you.' },
];

const INTERESTS = [
  { value: 'All 4 Arms', label: 'All four arms' },
  { value: 'Prayer', label: 'Prayer' },
  { value: 'Fasting', label: 'Fasting' },
  { value: 'Study of the Word', label: 'Study of the Word' },
  { value: 'Charity', label: 'Charity' },
] as const;
type Interest = (typeof INTERESTS)[number]['value'];

const EMPTY = { name: '', phone: '', email: '', armInterest: 'All 4 Arms' as Interest, background: '' };

export const DiscipleshipPage = () => {
  const { registerDisciple } = useApp() as { registerDisciple: (d: typeof EMPTY) => Promise<unknown> };
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, run] = useSubmitStatus();
  const [sent, setSent] = useState<string | null>(null);

  const set = (k: 'name' | 'phone' | 'email' | 'background') => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = 'Please write your name.';
    if (!form.phone.trim() && !form.email.trim()) er.phone = 'Give a phone number or an email so we can reach you.';
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'That email address does not look right.';
    if (Object.keys(er).length) return setErrors(er);
    const data = { ...form, name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), background: form.background.trim() };
    run(
      () => registerDisciple(data),
      () => {
        setSent(data.name.split(' ')[0] ?? data.name);
        setForm(EMPTY);
      },
    ).catch(() => {}); // the reason is shown as a message; the form stays filled in
  };

  return (
    <>
      <PageHero
        size="lg"
        eyebrow="Discipleship"
        title="Building effective disciples for Christ."
        accentWords={['disciples']}
        image={heroImg}
        intro="Knowing Jesus by experience. Our heart is to help ordinary believers grow into consecrated, fruitful followers of Jesus — through prayer, fasting, the Word and love in action."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#join" className="btn-sweep btn-main-light btn-shine-idle h-14 px-7 rounded-full font-semibold inline-flex items-center gap-2">
            Join the School of Spiritual Foundation <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#arms" className="btn-swap btn-swap--light h-14 px-7 rounded-full font-semibold">
            <SwapContent>The four arms</SwapContent>
          </a>
        </div>
      </PageHero>

      {/* The four arms */}
      <section id="arms" className="py-24 sm:py-28 scroll-mt-20 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={70}>
            <SectionHeading eyebrow="Our foundation" title="The four arms of the ministry">
              Our life together, our discipline and our outreach rest on four arms, set out in the church’s Constitution and By-Laws.
            </SectionHeading>
          </Assemble>

          <div className="mt-14 grid md:grid-cols-2 gap-x-8 gap-y-14">
            {ARMS.map((a, i) => (
              <Assemble key={a.title} x={i % 2 ? 180 : -180} y={80} rotate={i % 2 ? 3 : -3} delay={(i % 2) * 0.05}>
                <article className="group h-full">
                  <div className="relative aspect-[16/10] rounded-[24px] overflow-hidden bg-kfm-navy">
                    <img src={a.image} alt={a.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105" />
                    <span className="absolute left-5 top-5 font-display text-5xl text-white/90 drop-shadow tabular-nums">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 font-display text-[2rem] leading-tight font-medium text-kfm-navy-ink">{a.title}</h3>
                  <p className="mt-1 text-[15px] font-semibold text-kfm-blue">{a.subtitle}</p>
                  <p className="mt-3 text-[16px] leading-relaxed text-slate-600 max-w-xl">{a.text}</p>
                  <dl className="mt-5 grid gap-3 text-sm border-t border-slate-200 pt-5">
                    <div className="flex gap-3">
                      <dt className="w-24 shrink-0 font-semibold uppercase tracking-[0.14em] text-[11px] text-slate-500 pt-0.5">Scripture</dt>
                      <dd className="text-kfm-navy-ink">{a.scripture}</dd>
                    </div>
                    <div className="flex gap-3">
                      <dt className="w-24 shrink-0 font-semibold uppercase tracking-[0.14em] text-[11px] text-slate-500 pt-0.5">When</dt>
                      <dd className="text-kfm-navy-ink">{a.when}</dd>
                    </div>
                  </dl>
                </article>
              </Assemble>
            ))}
          </div>
        </div>
      </section>

      {/* Growth pathway */}
      <section className="py-24 sm:py-28 bg-kfm-ice/60 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={70}>
            <SectionHeading eyebrow="Growing step by step" title="The discipleship pathway">
              From the day you give your life to Christ to serving others with your gifts, we walk the journey with you.
            </SectionHeading>
          </Assemble>
          <ol className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STAGES.map((s, i) => (
              <Assemble key={s.title} y={110 + i * 20} delay={i * 0.05}>
                <li className="h-full border-t-2 border-kfm-navy-ink pt-6">
                  <p className="font-display text-6xl font-medium text-kfm-navy-ink tabular-nums">0{i + 1}</p>
                  <h3 className="mt-4 text-xl font-semibold text-kfm-navy-ink leading-snug">{s.title}</h3>
                  <p className="mt-1 text-sm font-semibold text-kfm-blue">{s.ref}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{s.text}</p>
                </li>
              </Assemble>
            ))}
          </ol>
        </div>
      </section>

      {/* Standards */}
      <section className="py-24 sm:py-28 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12">
          <Assemble x={-200} className="lg:col-span-5">
            <SectionHeading eyebrow="By-Laws, Article II" title="Who can join, and what we commit to" />
          </Assemble>
          <Assemble x={200} delay={0.05} className="lg:col-span-7">
            <div className="space-y-10 text-[16px] leading-relaxed text-slate-600">
              <div>
                <h3 className="text-lg font-semibold text-kfm-navy-ink">Open to everyone who follows Christ</h3>
                <p className="mt-3">
                  Discipleship is open to everyone who holds to the teachings of our Lord and Saviour Jesus Christ. It begins with
                  confessing Christ as your personal Lord and Saviour (Romans 10:9). There are no fees.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-kfm-navy-ink">What every disciple commits to</h3>
                <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
                  {[
                    'Attend and take part in services, ceremonies and church gatherings.',
                    'Vote on the matters the By-Laws set out for a vote.',
                    'Live by the principles and teaching of the church.',
                    'Take part in the four arms: prayer, fasting, study of the Word and charity.',
                  ].map((t) => (
                    <li key={t} className="py-3.5 flex gap-4">
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-kfm-blue shrink-0" aria-hidden="true" />
                      <span className="text-kfm-navy-ink">{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Assemble>
        </div>
      </section>

      {/* Join */}
      <section id="join" className="pb-24 sm:pb-28 scroll-mt-20 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="rounded-[30px] bg-kfm-navy text-white p-7 sm:p-12 lg:p-14 grid lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <Eyebrow light>Join the class</Eyebrow>
              <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.25rem)] leading-[1.02] font-medium tracking-tight">Ready to grow in Christ?</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">
                Leave your details and a member of the pastoral team will call you to welcome you into the School of Spiritual Foundation. It is free,
                and open to everyone.
              </p>
            </div>
            <div className="lg:col-span-7">
              {sent ? (
                <ThankYou title={`Welcome, ${sent}.`} again="Enrol someone else" onAgain={() => setSent(null)}>
                  Your details are with the pastoral team. We will contact you soon to welcome you into the class.
                </ThankYou>
              ) : (
                <form onSubmit={submit} noValidate className="rounded-[24px] bg-white text-kfm-navy-ink p-6 sm:p-8 space-y-6">
                  <Field label="Your name" required error={errors.name} htmlFor="d-name">
                    <input id="d-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <Field label="Phone / WhatsApp" error={errors.phone} htmlFor="d-phone">
                      <input id="d-phone" type="tel" className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+237 6XX XXX XXX" autoComplete="tel" />
                    </Field>
                    <Field label="Email" hint="optional" error={errors.email} htmlFor="d-email">
                      <input id="d-email" type="email" className={inputCls} value={form.email} onChange={set('email')} autoComplete="email" />
                    </Field>
                  </div>
                  <Choices legend="Which arm draws you most?" options={INTERESTS} value={form.armInterest} onChange={(v) => setForm((f) => ({ ...f, armInterest: v }))} />
                  <Field label="Anything we should know?" hint="optional" htmlFor="d-bg">
                    <textarea id="d-bg" rows={3} className={`${inputCls} h-auto py-3 resize-y`} value={form.background} onChange={set('background')} placeholder="For example: I gave my life to Christ this year." />
                  </Field>
                  <SubmitButton status={status} doneLabel="Sent">Join the class</SubmitButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
