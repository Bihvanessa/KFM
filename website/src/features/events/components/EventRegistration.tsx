import { useEffect, useState, type FormEvent } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { eventRegistrationSchema, fieldErrors, type ChurchEvent } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Modal } from '@/components/ui/Modal';
import { SubmitButton, useSubmitStatus } from '@/components/ui/buttons';
import { formatEventDate, to24h } from '@/lib/calendar';

const EMPTY = { name: '', email: '', phone: '', tickets: 1 };
const inputCls =
  'w-full h-12 px-4 rounded-md border border-slate-300 bg-white text-[15px] text-kfm-navy-ink outline-none transition-all focus:border-kfm-navy-ink focus:ring-4 focus:ring-kfm-blue/10';

/** Shared by the events list and event detail pages. */
export const EventRegistrationModal = ({ event, onClose }: { event: ChurchEvent | null; onClose: () => void }) => {
  const { registerForEvent } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [status, run] = useSubmitStatus();

  useEffect(() => {
    if (event) {
      setForm(EMPTY);
      setErrors({});
      setDone(false);
    }
  }, [event]);

  if (!event) return <Modal isOpen={false} onClose={onClose} title="">{null}</Modal>;
  const when = formatEventDate(event.date, to24h(event.time));
  const seatsLeft = event.maxCapacity ? Math.max(event.maxCapacity - event.registeredCount, 0) : 20;

  const set = (k: 'name' | 'email' | 'phone') => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = eventRegistrationSchema.safeParse({ ...form, eventId: event.id });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    run(
      () => registerForEvent(event.id, { ...parsed.data, eventTitle: event.title }),
      () => setDone(true),
    ).catch(() => {}); // e.g. "Only 2 seats left": shown as a message, the form stays filled in
  };

  return (
    <Modal isOpen onClose={onClose} title={done ? 'You are registered' : 'Reserve your seat'}>
      {done ? (
        <div className="py-6 text-center">
          <span className="mx-auto w-16 h-16 rounded-full bg-kfm-blue text-white flex items-center justify-center animate-pop-in">
            <Check className="w-8 h-8" strokeWidth={3} />
          </span>
          <p className="mt-6 text-xl font-semibold text-kfm-navy-ink">See you at {event.title}!</p>
          <p className="mt-2 text-slate-600">
            {when.weekday}, {when.dayMonthYear}{when.time && <> at {when.time}</>}. A confirmation will be sent to <strong>{form.email}</strong>.
          </p>
          <button onClick={onClose} className="mt-7 h-12 px-7 rounded-full bg-kfm-navy-ink text-white font-semibold hover:bg-kfm-blue transition-colors">
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="flex items-center gap-4 rounded-2xl bg-kfm-ice/80 p-3">
            {event.banner && <img src={event.banner} alt="" className="w-16 h-16 rounded-xl object-cover" />}
            <div className="min-w-0">
              <p className="font-semibold text-kfm-navy-ink truncate">{event.title}</p>
              <p className="text-sm text-slate-500">
                {when.dayMonthYear}{when.at} · {event.location}
              </p>
            </div>
          </div>

          {([
            ['name', 'Full name', 'text', 'name'],
            ['email', 'Email', 'email', 'email'],
            ['phone', 'Phone / WhatsApp (optional)', 'tel', 'tel'],
          ] as const).map(([k, label, type, ac]) => (
            <div key={k}>
              <label htmlFor={`reg-${k}`} className="block mb-2 text-[15px] font-semibold text-kfm-navy-ink">
                {label}
              </label>
              <input id={`reg-${k}`} type={type} autoComplete={ac} className={inputCls} value={form[k]} onChange={set(k)} placeholder={k === 'phone' ? '+237 6XX XXX XXX' : undefined} />
              {errors[k] && <p className="mt-1.5 text-sm text-kfm-rose font-medium">{errors[k]}</p>}
            </div>
          ))}

          <div className="flex items-center justify-between">
            <span className="text-[15px] font-semibold text-kfm-navy-ink">Seats</span>
            <div className="flex items-center gap-1 rounded-full border border-slate-300 p-1">
              <button type="button" aria-label="Fewer seats" onClick={() => setForm((f) => ({ ...f, tickets: Math.max(1, f.tickets - 1) }))} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-semibold tabular-nums">{form.tickets}</span>
              <button type="button" aria-label="More seats" onClick={() => setForm((f) => ({ ...f, tickets: Math.min(Math.min(20, seatsLeft || 1), f.tickets + 1) }))} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <SubmitButton status={status} shrink={false} doneLabel="Registered" className="w-full">
            Confirm registration
          </SubmitButton>
        </form>
      )}
    </Modal>
  );
};

/** "Upcoming" means today or later (dates are compared as YYYY-MM-DD strings). */
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
