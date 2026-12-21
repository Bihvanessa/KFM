import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  APPOINTMENT_REASONS,
  APPOINTMENT_SLOTS,
  APPOINTMENT_WITH,
  CONTACT,
  fieldErrors,
  makeAppointmentSchema,
  type AppointmentInput,
} from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Reveal } from '@/components/ui/Reveal';

const isoDay = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  meetWith: APPOINTMENT_WITH[0] as string,
  reason: APPOINTMENT_REASONS[0] as string,
  preferredDate: '',
  preferredTime: APPOINTMENT_SLOTS[0] as string,
  message: '',
};

const inputCls =
  'w-full h-12 px-4 rounded-md border border-slate-300 bg-white text-[15px] text-kfm-navy-ink outline-none transition-all duration-200 focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10';

const Field = ({ label, required, error, children, htmlFor }: { label: string; required?: boolean; error?: string; children: ReactNode; htmlFor: string }) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-2 text-[15px] font-bold text-kfm-navy-ink">
      {label} {required && <span className="font-normal text-slate-500">(required)</span>}
    </label>
    {children}
    {error && <p className="mt-1.5 text-sm text-kfm-rose font-medium">{error}</p>}
  </div>
);

const InfoBlock = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
    <div className="mt-2 text-[16px] text-kfm-navy-ink">{children}</div>
  </div>
);

/** Public appointment booking. Requests land in the Assistant Pastor's dashboard (Appointments). */
export const AppointmentSection = () => {
  const { bookAppointment } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [booked, setBooked] = useState<AppointmentInput | null>(null);

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = makeAppointmentSchema(isoDay(0)).safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setSending(true);
    setTimeout(() => {
      bookAppointment(parsed.data);
      setBooked(parsed.data);
      setSending(false);
      setForm(EMPTY);
    }, 700);
  };

  return (
    <section id="appointment" className="bg-[#F4F6F7] py-24 sm:py-32 scroll-mt-16 overflow-x-clip">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal className="text-center max-w-2xl mx-auto">
          <p className="text-[12px] font-bold uppercase tracking-[0.24em] text-kfm-blue">Pastoral care</p>
          <h2 className="mt-4 font-display text-[clamp(2.6rem,5.5vw,4.25rem)] leading-[1] font-semibold tracking-tight text-kfm-navy-ink">
            Book an appointment
          </h2>
          <p className="mt-5 text-lg text-slate-600">
            Counselling, prayer, marriage preparation or a simple conversation — tell us what you need and
            we will set a time.
          </p>
        </Reveal>

        <div className="mt-16 grid lg:grid-cols-12 gap-14 lg:gap-16">
          {/* Info */}
          <Reveal direction="left" className="lg:col-span-5 space-y-8">
            <p className="text-[17px] leading-relaxed text-slate-700">
              The church office is open {CONTACT.officeHours.replace('–', 'to')}. Send your request and a
              member of the pastoral team will confirm your appointment by phone or email.
            </p>
            <InfoBlock label="Phone">
              <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="underline underline-offset-4 decoration-slate-400 hover:decoration-kfm-blue">{CONTACT.phone}</a>
              <br />
              <a href={`tel:${CONTACT.phoneAlt.replace(/\s/g, '')}`} className="underline underline-offset-4 decoration-slate-400 hover:decoration-kfm-blue">{CONTACT.phoneAlt}</a>
            </InfoBlock>
            <InfoBlock label="Email">
              <a href={`mailto:${CONTACT.email}`} className="underline underline-offset-4 decoration-slate-400 hover:decoration-kfm-blue">{CONTACT.email}</a>
            </InfoBlock>
            <InfoBlock label="In person">{CONTACT.address}</InfoBlock>
            <InfoBlock label="Office hours">{CONTACT.officeHours}</InfoBlock>
          </Reveal>

          {/* Form */}
          <Reveal direction="right" delay={100} className="lg:col-span-7">
            {booked ? (
              <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center">
                <span className="mx-auto w-16 h-16 rounded-full bg-kfm-blue text-white flex items-center justify-center animate-pop-in">
                  <Check className="w-8 h-8" strokeWidth={3} />
                </span>
                <h3 className="mt-6 font-display text-3xl font-semibold text-kfm-navy-ink">Request received</h3>
                <p className="mt-3 text-slate-600 leading-relaxed">
                  Thank you, {booked.name.split(' ')[0]}. Your request to meet the <strong>{booked.meetWith}</strong> for{' '}
                  <strong>{booked.reason.toLowerCase()}</strong> on <strong>{booked.preferredDate}</strong> ({booked.preferredTime.toLowerCase()})
                  has been sent. We will confirm with you at <strong>{booked.email}</strong>.
                </p>
                <button onClick={() => setBooked(null)} className="mt-7 font-bold text-kfm-blue link-underline">
                  Book another appointment
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Your name" required error={errors.name} htmlFor="apt-name">
                    <input id="apt-name" className={inputCls} value={form.name} onChange={set('name')} autoComplete="name" />
                  </Field>
                  <Field label="Email" required error={errors.email} htmlFor="apt-email">
                    <input id="apt-email" type="email" className={inputCls} value={form.email} onChange={set('email')} autoComplete="email" />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Phone / WhatsApp" error={errors.phone} htmlFor="apt-phone">
                    <input id="apt-phone" type="tel" className={inputCls} value={form.phone} onChange={set('phone')} placeholder="+237 6XX XXX XXX" autoComplete="tel" />
                  </Field>
                  <Field label="I would like to meet" required error={errors.meetWith} htmlFor="apt-with">
                    <select id="apt-with" className={inputCls} value={form.meetWith} onChange={set('meetWith')}>
                      {APPOINTMENT_WITH.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </Field>
                </div>
                <Field label="Reason" required error={errors.reason} htmlFor="apt-reason">
                  <select id="apt-reason" className={inputCls} value={form.reason} onChange={set('reason')}>
                    {APPOINTMENT_REASONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Field>
                <div className="grid sm:grid-cols-2 gap-6">
                  <Field label="Preferred date" required error={errors.preferredDate} htmlFor="apt-date">
                    <input id="apt-date" type="date" min={isoDay(1)} className={inputCls} value={form.preferredDate} onChange={set('preferredDate')} />
                  </Field>
                  <Field label="Preferred time" required error={errors.preferredTime} htmlFor="apt-time">
                    <select id="apt-time" className={inputCls} value={form.preferredTime} onChange={set('preferredTime')}>
                      {APPOINTMENT_SLOTS.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </Field>
                </div>
                <Field label="Message" error={errors.message} htmlFor="apt-msg">
                  <textarea
                    id="apt-msg"
                    rows={5}
                    className={`${inputCls} h-auto py-3 resize-y`}
                    value={form.message}
                    onChange={set('message')}
                    placeholder="Anything you'd like us to know beforehand (optional)"
                  />
                </Field>
                <button
                  type="submit"
                  disabled={sending}
                  className="group inline-flex items-center gap-3 px-8 py-4 bg-kfm-navy-mid hover:bg-kfm-blue text-white font-bold rounded-md transition-colors duration-300 disabled:opacity-60"
                >
                  {sending ? 'Sending…' : 'Request appointment'}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
