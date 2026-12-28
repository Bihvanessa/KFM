import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Check, Clock, Eye, Flame, HandHeart, HeartHandshake, Hourglass, Mail, MapPin, MicVocal, Shirt, Target, Users,
} from 'lucide-react';
import { CONTACT, SERVICE_TIMES } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { PageHero, SectionHeading } from '@/components/ui/PageHero';
import { Assemble } from '@/components/ui/Assemble';
import { SubmitButton, SwapContent, useSubmitStatus } from '@/components/ui/buttons';
import heroImg from '@/assets/im2.jpeg';
import photoA from '@/assets/im7.jpeg';
import photoB from '@/assets/im5.jpeg';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  email?: string;
  isVisible: boolean;
  displayOrder?: number;
}

const ARMS = [
  { icon: Flame, name: 'Prayer', text: 'Daily communion with God and intercession for our families, city and nation.' },
  { icon: Hourglass, name: 'Fasting', text: 'Seasons of consecration that align our hearts and sharpen our spiritual discipline.' },
  { icon: BookOpen, name: 'The Word', text: 'Deep, practical teaching of Scripture that builds faith you can live by.' },
  { icon: HeartHandshake, name: 'Charity', text: 'Serving the vulnerable — orphans, widows and the less privileged — with real love.' },
];

const EXPECT = [
  { icon: Users, title: 'A warm family welcome', text: 'From the ushers at the door to the brethren in the sanctuary, you are received with love and genuine kindness.' },
  { icon: MicVocal, title: 'Vibrant worship', text: 'Consecrated praise and deep worship led by our choir, lifting up Jesus and inviting the Holy Spirit.' },
  { icon: BookOpen, title: 'A life-changing Word', text: 'Scriptural teaching and prophetic insight from Prophet Joseph Munary for practical victory in your life.' },
  { icon: Shirt, title: 'Come as you are', text: 'No strict dress code. Formal, traditional or casual — there is a seat for you.' },
];

const VISION = [
  ['Deepen spiritual connection', 'A sacred space for prayer, worship and communion with God.'],
  ['Inclusive fellowship', 'Embracing people from every walk of life in love.'],
  ['Holistic growth', 'Nurturing spiritual, emotional, mental and physical well-being.'],
  ['Compassionate service', 'Actively serving the vulnerable and the marginalised.'],
  ['Servant leadership', 'Raising leaders of integrity and humility.'],
];
const MISSION = [
  ['Worship & devotion', 'Worship that fosters awe and reverence.'],
  ['Discipleship', 'Equipping believers through mentorship and the Word.'],
  ['Outreach', 'Caring for those in need in our city and beyond.'],
  ['Unity', 'Valuing every member’s gifts and talents (1 Peter 4:10).'],
  ['Moral guidance', 'Modelling biblical integrity and truth in society.'],
];

const STATUSES = ['First-time visitor', 'Looking for a church home', 'Visiting from another city', 'I want to be discipled'];
const EMPTY = { name: '', email: '', phone: '', guestStatus: STATUSES[0], prayerRequest: '' };
const inputCls =
  'w-full h-12 px-4 rounded-md border border-slate-300 bg-white text-[15px] text-kfm-navy-ink outline-none transition-all duration-200 focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10';

const Field = ({ label, htmlFor, required, children }: { label: string; htmlFor: string; required?: boolean; children: ReactNode }) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-2 text-[15px] font-semibold text-kfm-navy-ink">
      {label} {required && <span className="font-normal text-slate-500">(required)</span>}
    </label>
    {children}
  </div>
);

const PointList = ({ items, dark }: { items: string[][]; dark?: boolean }) => (
  <ul className="mt-8 space-y-4">
    {items.map(([t, d]) => (
      <li key={t} className="flex gap-3.5">
        <span className={`mt-0.5 shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${dark ? 'bg-white/10 text-sky-300' : 'bg-white text-kfm-blue'}`}>
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </span>
        <p className={dark ? 'text-white/70' : 'text-slate-600'}>
          <strong className={`font-semibold ${dark ? 'text-white' : 'text-kfm-navy-ink'}`}>{t}.</strong> {d}
        </p>
      </li>
    ))}
  </ul>
);

export const AboutPage = () => {
  const { staff, submitConnectCard } = useApp() as { staff: StaffMember[]; submitConnectCard: (d: typeof EMPTY) => void };
  const leaders = staff.filter((s) => s.isVisible).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState<string | null>(null);
  const [status, run] = useSubmitStatus();
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const data = form;
    run(
      () => submitConnectCard(data),
      () => {
        setSent(data.name.split(' ')[0] || 'friend');
        setForm(EMPTY);
      },
    ).catch(() => {}); // the reason is shown as a message; the form stays filled in
  };

  return (
    <>
      <PageHero
        size="lg"
        eyebrow="About us"
        title="Knowing Jesus by experience."
        accentWords={['experience.']}
        image={heroImg}
        intro="A Christ-centred family in Yaoundé, united in love and service — growing together through prayer, fasting, the Word and charity."
        footer={
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-3 text-sm">
            {ARMS.map(({ icon: Icon, name }) => (
              <p key={name} className="inline-flex items-center gap-2.5 font-semibold">
                <Icon className="w-4 h-4 text-sky-300" /> {name}
              </p>
            ))}
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <a href="#expect" className="btn-sweep inline-flex items-center gap-2 h-14 px-7 rounded-full btn-main-light btn-shine-idle font-semibold">
            Plan your first visit <ArrowRight className="w-4 h-4" />
          </a>
          <a href="#connect" className="btn-swap btn-swap--light h-14">
            <SwapContent>Connect with us</SwapContent>
          </a>
        </div>
      </PageHero>

      {/* Who we are */}
      <section className="py-24 sm:py-32 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <Assemble x={-140}>
              <SectionHeading eyebrow="Who we are" title="A family where faith becomes personal." />
            </Assemble>
            <Assemble y={70} delay={0.08}>
              <p className="mt-6 text-[17px] leading-relaxed text-slate-600">
                Kingdom Fellowship Ministry Global is a church family in Yaoundé, Cameroon, led by Prophet Joseph Munary. We believe
                faith is not a Sunday ritual — it is knowing Jesus for yourself, by experience, and walking that journey together.
              </p>
            </Assemble>
            <Assemble y={70} delay={0.14}>
              <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
                Through worship, prayer, the Word and practical love, we want every person who walks through our doors to encounter
                God’s power and find a home.
              </p>
            </Assemble>
            <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-6">
              {[
                ['4', 'Arms of ministry'],
                ['2', 'Sunday services'],
                ['3', 'Gatherings a week'],
              ].map(([n, l], i) => (
                <Assemble key={l} y={110} rotate={i % 2 ? 6 : -6} scale={0.8} delay={0.16 + i * 0.05}>
                  <div className="border-t-2 border-kfm-navy-ink pt-4">
                    <p className="font-display text-5xl text-kfm-navy-ink">{n}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-600">{l}</p>
                  </div>
                </Assemble>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative pb-16 sm:pb-20">
            <Assemble x={260} rotate={8} scale={0.85}>
              <img src={photoA} alt="KFM family gathered at church" className="w-full aspect-[4/3] object-cover rounded-[26px] shadow-xl" />
            </Assemble>
            <Assemble x={-200} y={140} rotate={-10} scale={0.8} delay={0.12} className="absolute left-0 sm:-left-6 bottom-0 w-[55%]">
              <img src={photoB} alt="" className="w-full aspect-[4/3] object-cover rounded-[22px] ring-8 ring-white shadow-2xl" />
            </Assemble>
            <Assemble y={-80} x={80} rotate={12} delay={0.2} className="absolute right-3 sm:right-6 -top-6">
              <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-xl">
                <span className="w-9 h-9 rounded-full bg-kfm-red-mist text-kfm-rose flex items-center justify-center">
                  <HandHeart className="w-4 h-4" />
                </span>
                <p className="text-sm leading-tight">
                  <span className="block font-semibold text-kfm-navy-ink">There is a seat</span>
                  <span className="text-slate-500">for you</span>
                </p>
              </div>
            </Assemble>
          </div>
        </div>
      </section>

      {/* Vision & mission — the two cards slide in from opposite sides */}
      <section className="pb-24 sm:pb-32 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={60}>
            <SectionHeading eyebrow="Our foundation" title="Vision & mission" />
          </Assemble>
          <div className="mt-12 grid md:grid-cols-2 gap-4 sm:gap-5">
            <Assemble x={-260} rotate={-5} delay={0.05}>
              <article className="h-full rounded-[26px] bg-kfm-ice/70 p-8 sm:p-10">
                <span className="w-12 h-12 rounded-full bg-white text-kfm-blue flex items-center justify-center"><Eye className="w-5 h-5" /></span>
                <h3 className="mt-6 font-display text-4xl text-kfm-navy-ink">The vision</h3>
                <p className="mt-4 font-display text-xl leading-snug text-kfm-navy-ink/80">
                  “A vibrant community of believers united in love and service, transforming lives and inspiring positive change.”
                </p>
                <PointList items={VISION} />
              </article>
            </Assemble>
            <Assemble x={260} rotate={5} delay={0.1}>
              <article className="h-full rounded-[26px] bg-kfm-navy text-white p-8 sm:p-10">
                <span className="w-12 h-12 rounded-full bg-white/10 text-sky-300 flex items-center justify-center"><Target className="w-5 h-5" /></span>
                <h3 className="mt-6 font-display text-4xl">The mission</h3>
                <p className="mt-4 font-display text-xl leading-snug text-white/85">
                  “To glorify God, inspire lives and serve humanity through worship, spiritual growth and compassionate outreach.”
                  <span className="block mt-2 font-sans text-sm text-sky-300">Ephesians 4:11–12</span>
                </p>
                <PointList items={MISSION} dark />
              </article>
            </Assemble>
          </div>
        </div>
      </section>

      {/* The four arms */}
      <section className="mx-1.5 sm:mx-3 rounded-[22px] sm:rounded-[30px] bg-kfm-navy text-white py-24 sm:py-32 overflow-hidden relative isolate">
        <div className="absolute -top-40 -right-40 w-[34rem] h-[34rem] rounded-full bg-kfm-blue/40 blur-[120px] animate-mist-a motion-reduce:animate-none -z-10" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <Assemble x={-160} className="lg:col-span-7">
              <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">
                <span className="w-10 h-px bg-sky-300" /> Article IV · Our constitution
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4rem)] leading-[1.02]">Four arms, one pathway.</h2>
            </Assemble>
            <Assemble x={160} delay={0.06} className="lg:col-span-5">
              <p className="text-[17px] leading-relaxed text-white/70">
                These four pillars anchor our discipleship — every programme, service and outreach grows out of them.
              </p>
            </Assemble>
          </div>
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ARMS.map(({ icon: Icon, name, text }, i) => (
              <Assemble key={name} y={160 + i * 30} rotate={i % 2 ? 9 : -9} scale={0.8} delay={0.08 + i * 0.06}>
                <article className="group h-full rounded-[22px] bg-white/[0.06] ring-1 ring-white/10 p-7 transition-colors duration-500 hover:bg-white/[0.12]">
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-full bg-white text-kfm-navy-ink flex items-center justify-center transition-colors duration-500 group-hover:bg-kfm-blue group-hover:text-white">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-display text-3xl text-white/25">0{i + 1}</span>
                  </div>
                  <h3 className="mt-10 font-display text-3xl">{name}</h3>
                  <p className="mt-3 text-white/65 leading-relaxed">{text}</p>
                </article>
              </Assemble>
            ))}
          </div>
        </div>
      </section>

      {/* What to expect */}
      <section id="expect" className="py-24 sm:py-32 scroll-mt-24 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Assemble y={60}>
            <SectionHeading eyebrow="New to KFM?" title="What to expect on your first visit">
              Walking into a church for the first time should feel peaceful and welcoming. Here is what you will find.
            </SectionHeading>
          </Assemble>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXPECT.map(({ icon: Icon, title, text }, i) => (
              <Assemble key={title} x={(i - 1.5) * 90} y={140} rotate={(i - 1.5) * 5} scale={0.85} delay={0.05 + i * 0.05}>
                <article className="h-full rounded-[22px] border border-slate-200 bg-white p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200">
                  <span className="w-12 h-12 rounded-full bg-kfm-ice text-kfm-blue flex items-center justify-center"><Icon className="w-5 h-5" /></span>
                  <h3 className="mt-8 text-xl font-semibold text-kfm-navy-ink">{title}</h3>
                  <p className="mt-2 text-slate-600 leading-relaxed">{text}</p>
                </article>
              </Assemble>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      {leaders.length > 0 && (
        <section className="pb-24 sm:pb-32 overflow-x-clip">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <Assemble x={-140}>
              <SectionHeading eyebrow="Leadership" title="Pastoral council & ministry staff">
                Servant leaders devoted to equipping the body of Christ.
              </SectionHeading>
            </Assemble>
            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {leaders.map((m, i) => (
                <Assemble key={m.id} y={150} x={(i % 3 - 1) * 120} rotate={(i % 3 - 1) * 6} scale={0.85} delay={0.04 + (i % 3) * 0.06}>
                  <article className="group h-full flex flex-col">
                    <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden bg-kfm-ice">
                      {m.photo ? (
                        <img src={m.photo} alt={m.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105" />
                      ) : (
                        // No photo yet: calm initials instead of a stock face
                        <div className="grid w-full h-full place-items-center bg-gradient-to-br from-kfm-ice to-kfm-blue-mist pb-20">
                          <span aria-hidden="true" className="font-display text-7xl text-kfm-navy-ink/25">
                            {m.name.replace(/^(Prophet|Pastor|Evangelist|Deacon|Deaconess|Rev\.?|Bishop|Elder|Apostle)\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('')}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-kfm-navy/80 via-transparent to-transparent" />
                      <div className="absolute inset-x-6 bottom-6 text-white">
                        <h3 className="font-display text-2xl sm:text-3xl leading-tight">{m.name}</h3>
                        <p className="mt-1 text-sm font-semibold text-sky-200">{m.role}</p>
                      </div>
                    </div>
                    <p className="mt-5 text-slate-600 leading-relaxed">{m.bio}</p>
                    {m.email && (
                      <a href={`mailto:${m.email}`} className="mt-2 py-2 inline-flex items-center gap-2 text-sm font-semibold text-kfm-blue break-all">
                        <Mail className="w-4 h-4 shrink-0" /> {m.email}
                      </a>
                    )}
                  </article>
                </Assemble>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Join us + connect card */}
      <section id="connect" className="pb-24 sm:pb-32 scroll-mt-24 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-5">
          <Assemble x={-240} rotate={-4} className="lg:col-span-5">
            <div className="h-full rounded-[26px] bg-kfm-navy text-white p-8 sm:p-10 flex flex-col">
              <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-sky-300">When & where</p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-[1.02]">Join us in Yaoundé</h2>
              <ul className="mt-8 space-y-4">
                {SERVICE_TIMES.map((s) => (
                  <li key={s.day} className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <span>
                      <span className="block font-semibold">{s.day}</span>
                      <span className="text-sm text-white/60">{s.label}{s.note && ` · ${s.note}`}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-sky-200">
                      <Clock className="w-4 h-4" /> {s.time}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex items-start gap-2.5 text-white/80">
                <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-sky-300" /> {CONTACT.address}
              </p>
              <div className="mt-auto pt-10 flex flex-wrap gap-3">
                <a href={CONTACT.mapsUrl} target="_blank" rel="noreferrer" className="h-12 px-6 rounded-full bg-white text-kfm-navy-ink font-semibold inline-flex items-center gap-2 hover:bg-sky-100 transition-colors">
                  <MapPin className="w-4 h-4" /> Directions
                </a>
                <Link to="/events" className="btn-swap btn-swap--light h-12">
                  <SwapContent>Events calendar</SwapContent>
                </Link>
              </div>
            </div>
          </Assemble>

          <Assemble x={240} rotate={4} delay={0.06} className="lg:col-span-7">
            <div className="h-full rounded-[26px] bg-kfm-ice/70 p-8 sm:p-10">
              <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">We’d love to connect</p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-[1.02] text-kfm-navy-ink">First-time guest card</h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                New or visiting? Let us know — Prophet Joseph and the pastoral team would love to welcome you and pray with you.
              </p>
              {sent ? (
                <div className="mt-8 rounded-[22px] bg-white p-10 text-center">
                  <span className="mx-auto w-16 h-16 rounded-full bg-kfm-blue text-white flex items-center justify-center animate-pop-in">
                    <Check className="w-8 h-8" strokeWidth={3} />
                  </span>
                  <h3 className="mt-6 font-display text-3xl text-kfm-navy-ink">Welcome, {sent}!</h3>
                  <p className="mt-3 text-slate-600">Someone from our welcome team will reach out to say hello. God bless you.</p>
                  <button onClick={() => setSent(null)} className="mt-7 font-semibold text-kfm-blue link-underline">Send another card</button>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-8 space-y-5">
                  <Field label="Your full name" htmlFor="g-name" required>
                    <input id="g-name" required className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label="Email" htmlFor="g-email" required>
                      <input id="g-email" type="email" required className={inputCls} value={form.email} onChange={set('email')} autoComplete="email" />
                    </Field>
                    <Field label="Phone / WhatsApp" htmlFor="g-phone" required>
                      <input id="g-phone" type="tel" required className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+237 6XX XXX XXX" autoComplete="tel" />
                    </Field>
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-[15px] font-semibold text-kfm-navy-ink">I am</legend>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((s) => (
                        <button
                          type="button"
                          key={s}
                          aria-pressed={form.guestStatus === s}
                          onClick={() => setForm((f) => ({ ...f, guestStatus: s }))}
                          className={`min-h-11 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                            form.guestStatus === s ? 'bg-kfm-navy-ink text-white' : 'bg-white text-kfm-navy-ink hover:bg-slate-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <Field label="Prayer request or note" htmlFor="g-note">
                    <textarea id="g-note" rows={4} className={`${inputCls} h-auto py-3 resize-y`} value={form.prayerRequest} onChange={set('prayerRequest')} placeholder="How can we pray for you?" />
                  </Field>
                  <SubmitButton status={status}>Send my card</SubmitButton>
                </form>
              )}
            </div>
          </Assemble>
        </div>
      </section>
    </>
  );
};
