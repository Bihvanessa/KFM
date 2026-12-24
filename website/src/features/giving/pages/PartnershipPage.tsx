import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { Choices, Field, ThankYou, inputCls } from '@/components/ui/form';
import { SubmitButton, SwapContent, useSubmitStatus } from '@/components/ui/buttons';
import heroImg from '@/assets/r.jpeg';
import sideImg from '@/assets/ed.jpeg';

const PILLARS = [
  {
    title: 'Prayer partners',
    text: 'Stand with the ministry’s leadership in prayer. Partners receive a monthly prayer letter and pastoral covering for their households.',
  },
  {
    title: 'Charity and outreach',
    text: 'Support the charity arm as it helps vulnerable families, sponsors young people’s education and visits hospitals in the community.',
  },
  {
    title: 'Vision and stewardship',
    text: 'Voluntary gifts, overseen by the church’s Financial Committee with a report every quarter. No pressure — only joyful commitment.',
  },
];

const STEPS = [
  { title: 'Send the form', text: 'Tell us who you are and how you would like to stand with us.' },
  { title: 'The secretariat calls you', text: 'We confirm your details and welcome you into the partners’ network.' },
  { title: 'A pastoral welcome', text: 'A personal welcome with the pastors, and an introduction to our prayer altar.' },
  { title: 'Your partner certificate', text: 'You receive your partner number and the quarterly ministry briefing.' },
];

const FOCUS = [
  { value: 'Intercessory & Prayer Partner', label: 'Prayer' },
  { value: 'Charity & Community Outreach Partner', label: 'Charity and outreach' },
  { value: 'Strategic Vision & Stewardship Partner', label: 'Vision and stewardship' },
  { value: 'Youth Mentorship & Educational Discipleship', label: 'Youth and education' },
] as const;
type Focus = (typeof FOCUS)[number]['value'];

const EMPTY = { name: '', email: '', phone: '', city: '', pillar: FOCUS[0].value as Focus, commitmentNotes: '' };

export const PartnershipPage = () => {
  const { registerPartner } = useApp() as { registerPartner: (p: typeof EMPTY & { country: string }) => Promise<{ id?: string }> };
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, run] = useSubmitStatus();
  const [sent, setSent] = useState<{ name: string; ref?: string } | null>(null);

  const set = (k: 'name' | 'email' | 'phone' | 'city' | 'commitmentNotes') => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (form.name.trim().length < 2) er.name = 'Please write your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Please give a valid email address.';
    if (Object.keys(er).length) return setErrors(er);
    const city = form.city.trim();
    const data = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city,
      // "Douala, Cameroon" → country Cameroon; a city alone is taken to be in Cameroon
      country: city.includes(',') ? city.split(',').pop()!.trim() || 'Cameroon' : 'Cameroon',
      commitmentNotes: form.commitmentNotes.trim(),
    };
    let ref: string | undefined;
    run(
      async () => {
        ref = (await registerPartner(data)).id;
      },
      () => {
        setSent({ name: data.name.split(' ')[0] ?? data.name, ref });
        setForm(EMPTY);
      },
    ).catch(() => {}); // the reason is shown as a message; the form stays filled in
  };

  return (
    <>
      <PageHero
        eyebrow="Partnership"
        title="Standing together for the Kingdom."
        accentWords={['together']}
        image={heroImg}
        imagePosition="center 35%"
        intro="Partnership is a fellowship of vision, prayer and shared purpose — never pressure to give. If the vision of building disciples is on your heart, stand with us."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#apply" className="btn-sweep btn-main-light btn-shine-idle h-14 px-7 rounded-full font-semibold inline-flex items-center gap-2">
            Become a partner <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#how" className="btn-swap btn-swap--light h-14 px-7 rounded-full font-semibold">
            <SwapContent>How it works</SwapContent>
          </a>
        </div>
      </PageHero>

      {/* Pillars */}
      <section className="py-24 sm:py-28 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={70}>
            <SectionHeading eyebrow="Three ways to stand with us" title="How we stand together">
              Partners share the work and the reward, covered in prayer by Prophet Joseph Munary and the elders.
            </SectionHeading>
          </Assemble>
          <div className="mt-14 grid md:grid-cols-3 gap-8">
            {PILLARS.map((p, i) => (
              <Assemble key={p.title} y={110 + i * 20} delay={i * 0.05}>
                <article className="h-full border-t-2 border-kfm-navy-ink pt-6">
                  <p className="font-display text-6xl font-medium text-kfm-navy-ink tabular-nums">0{i + 1}</p>
                  <h3 className="mt-4 text-2xl font-semibold text-kfm-navy-ink">{p.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-slate-600">{p.text}</p>
                </article>
              </Assemble>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section id="how" className="py-24 sm:py-28 bg-kfm-ice/60 scroll-mt-20 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={70}>
            <SectionHeading eyebrow="Four simple steps" title="How partnership begins" />
          </Assemble>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((s, i) => (
              <Assemble key={s.title} y={120} rotate={i % 2 ? 4 : -4} scale={0.9} delay={i * 0.05}>
                <li className="h-full rounded-[22px] bg-white p-7">
                  <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">Step {i + 1}</p>
                  <h3 className="mt-4 text-xl font-semibold text-kfm-navy-ink leading-snug">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{s.text}</p>
                </li>
              </Assemble>
            ))}
          </ol>
        </div>
      </section>

      {/* Form */}
      <section id="apply" className="py-24 sm:py-28 scroll-mt-20 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14 lg:gap-16">
          <Assemble x={-220} className="lg:col-span-5">
            <SectionHeading eyebrow="Partner form" title="Become a partner">
              Fill in your details and the secretariat will contact you by WhatsApp or email to welcome you.
            </SectionHeading>
            <div className="mt-10 hidden lg:block rounded-[26px] overflow-hidden aspect-[4/3]">
              <img src={sideImg} alt="Worship during a KFM service" loading="lazy" className="w-full h-full object-cover" />
            </div>
          </Assemble>

          <Assemble x={220} rotate={3} delay={0.06} className="lg:col-span-7">
            {sent ? (
              <ThankYou title={`Thank you, ${sent.name}.`} again="Send another form" onAgain={() => setSent(null)}>
                Your form is with the secretariat
                {sent.ref ? (
                  <>
                    {' '}under reference <strong className="font-semibold text-kfm-navy-ink tabular-nums">{sent.ref}</strong>
                  </>
                ) : null}
                . We will contact you soon.
              </ThankYou>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Your name" required error={errors.name} htmlFor="p-name">
                    <input id="p-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                  <Field label="Email" required error={errors.email} htmlFor="p-email">
                    <input id="p-email" type="email" className={inputCls} value={form.email} onChange={set('email')} autoComplete="email" />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Phone / WhatsApp" hint="optional" htmlFor="p-phone">
                    <input id="p-phone" type="tel" className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+237 6XX XXX XXX" autoComplete="tel" />
                  </Field>
                  <Field label="City and country" hint="optional" htmlFor="p-city">
                    <input id="p-city" className={inputCls} value={form.city} onChange={set('city')} placeholder="Yaoundé, Cameroon" autoComplete="address-level2" />
                  </Field>
                </div>
                <Choices legend="How would you like to stand with us?" options={FOCUS} value={form.pillar} onChange={(v) => setForm((f) => ({ ...f, pillar: v }))} />
                <Field label="A word from you" hint="optional" htmlFor="p-note">
                  <textarea
                    id="p-note"
                    rows={4}
                    className={`${inputCls} h-auto py-3 resize-y`}
                    value={form.commitmentNotes}
                    onChange={set('commitmentNotes')}
                    placeholder="What has God placed on your heart for this ministry?"
                  />
                </Field>
                <SubmitButton status={status}>Send partner form</SubmitButton>
              </form>
            )}
          </Assemble>
        </div>
      </section>
    </>
  );
};
