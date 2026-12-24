import { useState, type FormEvent } from 'react';
import { ExternalLink, Eye, EyeOff, ImageIcon, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import type { ChurchEvent, FeaturedEvent, OngoingProgram, PromoCard } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { ConfirmDialog, IconButton, PhotoPicker, PrimaryButton, Sheet, Toggle, UnsavedNote } from '@/features/dashboard/ui/overlays';
import { fmtDate, to24h, todayIso } from '@/features/dashboard/ui/format';

type CardForm = Omit<PromoCard, 'id' | 'order'> & { id?: string };
const EMPTY_CARD: CardForm = { title: '', text: '', image: '', ctaLabel: 'Learn more', ctaLink: '/events', isVisible: true, kind: 'photo' };

/** Compares the form with what's saved, ignoring the "saved by / at" stamp. */
const same = (a: object, b: object) => {
  const strip = ({ updatedAt: _a, updatedBy: _b, ...rest }: Record<string, unknown>) => rest;
  const sa = strip(a as Record<string, unknown>);
  const sb = strip(b as Record<string, unknown>);
  const keys = new Set([...Object.keys(sa), ...Object.keys(sb)]);
  return [...keys].every((k) => (sa[k] ?? '') === (sb[k] ?? ''));
};
const savedLine = (x: { updatedAt?: string; updatedBy?: string }) =>
  x.updatedAt ? `Saved ${x.updatedAt}${x.updatedBy ? ` by ${x.updatedBy}` : ''}` : undefined;

const daysBetween = (a: string, b: string) => Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000) + 1;

/** Media Team: what visitors see first on the homepage. */
export const HighlightsMgmtPage = () => {
  const app = useApp() as unknown as {
    events: ChurchEvent[];
    featuredEvent: FeaturedEvent;
    updateFeaturedEvent: (d: Partial<FeaturedEvent>) => void;
    ongoingProgram: OngoingProgram;
    updateOngoingProgram: (d: Partial<OngoingProgram>) => void;
    promoCards: PromoCard[];
    savePromoCard: (c: Partial<PromoCard>) => void;
    deletePromoCard: (id: string) => void;
  };
  const [tab, setTab] = useState<'event' | 'program' | 'cards'>('event');
  const [ev, setEv] = useState<FeaturedEvent>(app.featuredEvent);
  const [prog, setProg] = useState<OngoingProgram>(app.ongoingProgram);
  const [card, setCard] = useState<CardForm | null>(null);
  const [toDelete, setToDelete] = useState<PromoCard | null>(null);

  const evDirty = !same(ev, app.featuredEvent);
  const progDirty = !same(prog, app.ongoingProgram);
  const progDatesOk = !prog.endDate || !prog.startDate || prog.endDate >= prog.startDate;
  const cards = [...app.promoCards].sort((a, b) => a.order - b.order);
  const visibleCards = cards.filter((c) => c.isVisible).length;

  const setE = <K extends keyof FeaturedEvent>(k: K, v: FeaturedEvent[K]) => setEv((p) => ({ ...p, [k]: v }));

  /* The featured event is usually one of the events on the website: pick it instead of typing it all again */
  const today = todayIso();
  const choices = app.events.filter((e) => e.status === 'published' && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const linked = choices.find((e) => ev.registerLink === `/events/${e.id}`);
  const fillFromEvent = (id: string) => {
    const e = choices.find((x) => x.id === id);
    if (!e) return;
    setEv((p) => ({
      ...p,
      eyebrow: p.eyebrow || e.category || 'Coming up',
      title: e.title,
      subtitle: e.description.length > 220 ? `${e.description.slice(0, 217).trimEnd()}…` : e.description,
      date: e.date,
      startTime: to24h(e.time) || p.startTime || '18:00',
      venue: e.location,
      poster: e.banner || p.poster,
      registerLink: `/events/${e.id}`,
      isVisible: true,
    }));
  };
  const setP = <K extends keyof OngoingProgram>(k: K, v: OngoingProgram[K]) => setProg((p) => ({ ...p, [k]: v }));

  const saveEvent = (e: FormEvent) => {
    e.preventDefault();
    app.updateFeaturedEvent(ev);
  };
  const saveProgram = (e: FormEvent) => {
    e.preventDefault();
    if (progDatesOk) app.updateOngoingProgram(prog);
  };
  const saveCard = (e: FormEvent) => {
    e.preventDefault();
    if (!card?.image) return;
    app.savePromoCard(card);
    setCard(null);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Media Team"
        title="Homepage Highlights"
        intro="The first things visitors see on the homepage: the next big event, a programme countdown and the photo cards."
        actions={
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-kfm-navy-ink ring-1 ring-slate-200 hover:ring-kfm-navy-ink">
            View homepage <ExternalLink className="h-4 w-4" />
          </a>
        }
      />

      <div {...rise(1)} className="dash-rise overflow-x-auto">
        <SegmentedTabs
          label="Homepage section"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'event', label: 'Featured event' },
            { value: 'program', label: 'Programme countdown' },
            { value: 'cards', label: 'Photo cards', count: cards.length },
          ]}
        />
      </div>

      {/* ── Featured event ── */}
      {tab === 'event' && (
        <form onSubmit={saveEvent}>
          <Panel
            {...rise(2)}
            title="Featured event"
            action={<StatusPill tone={app.featuredEvent.isVisible ? 'green' : 'neutral'} dot>{app.featuredEvent.isVisible ? 'On the homepage' : 'Hidden'}</StatusPill>}
          >
            <div className="mb-8 rounded-2xl bg-kfm-ice/60 p-4 sm:p-5">
              <Field label="Fill in from an event" hint="then add the extra details" htmlFor="ev-pick">
                <select id="ev-pick" className={fieldCls} value={linked?.id ?? ''} onChange={(e) => fillFromEvent(e.target.value)}>
                  <option value="">{choices.length ? 'Choose one of the upcoming events…' : 'No upcoming events on the website yet'}</option>
                  {choices.map((e) => (
                    <option key={e.id} value={e.id}>
                      {fmtDate(e.date)} · {e.title}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="mt-2 text-[13px] text-slate-500">
                {linked
                  ? 'The Register button opens this event, so people register in the same list the Secretariat manages.'
                  : 'Picking an event copies its name, date, place and poster, and links the Register button to it.'}
              </p>
            </div>
            <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Small line above the title" htmlFor="ev-eyebrow">
                    <input id="ev-eyebrow" required className={fieldCls} value={ev.eyebrow} onChange={(e) => setE('eyebrow', e.target.value)} placeholder="e.g. Annual Crossover" />
                  </Field>
                  <Field label="Event title" htmlFor="ev-title">
                    <input id="ev-title" required className={fieldCls} value={ev.title} onChange={(e) => setE('title', e.target.value)} />
                  </Field>
                </div>
                <Field label="Short description" hint="optional" htmlFor="ev-sub">
                  <textarea id="ev-sub" rows={2} className={fieldCls} value={ev.subtitle ?? ''} onChange={(e) => setE('subtitle', e.target.value)} />
                </Field>
                <Field label="Ministering" hint="optional" htmlFor="ev-min">
                  <input id="ev-min" className={fieldCls} value={ev.ministers ?? ''} onChange={(e) => setE('ministers', e.target.value)} placeholder="e.g. Prophet Joseph Munary & guest ministers" />
                </Field>
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
                  <div className="col-span-2 sm:col-span-1">
                    <Field label="Date" htmlFor="ev-date">
                      <input id="ev-date" type="date" required className={fieldCls} value={ev.date} onChange={(e) => setE('date', e.target.value)} />
                    </Field>
                  </div>
                  <Field label="Starts" htmlFor="ev-start">
                    <input id="ev-start" type="time" required className={fieldCls} value={ev.startTime} onChange={(e) => setE('startTime', e.target.value)} />
                  </Field>
                  <Field label="Ends" hint="optional" htmlFor="ev-end">
                    <input id="ev-end" type="time" className={fieldCls} value={ev.endTime ?? ''} onChange={(e) => setE('endTime', e.target.value)} />
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Venue" htmlFor="ev-venue">
                    <input id="ev-venue" required className={fieldCls} value={ev.venue} onChange={(e) => setE('venue', e.target.value)} />
                  </Field>
                  <Field label="Address" hint="optional" htmlFor="ev-addr">
                    <input id="ev-addr" className={fieldCls} value={ev.address ?? ''} onChange={(e) => setE('address', e.target.value)} />
                  </Field>
                </div>
                <Field label="Register button goes to" hint="a page like /events or a full https:// link" htmlFor="ev-link">
                  <input id="ev-link" className={fieldCls} value={ev.registerLink ?? ''} onChange={(e) => setE('registerLink', e.target.value)} placeholder="/events" />
                </Field>
                <Toggle checked={ev.isVisible} onChange={(v) => setE('isVisible', v)} label="Show on the homepage" hint="Turn off after the event has passed." />
              </div>
              <Field label="Poster">
                <PhotoPicker purpose="highlights" value={ev.poster} onChange={(src) => setE('poster', src)} aspect="aspect-[4/5]" />
              </Field>
            </div>
            <div className="mt-8 flex flex-col-reverse gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <UnsavedNote dirty={evDirty} saved={savedLine(app.featuredEvent)} />
              <PrimaryButton type="submit" Icon={Save} disabled={!evDirty}>
                Save featured event
              </PrimaryButton>
            </div>
          </Panel>
        </form>
      )}

      {/* ── Programme countdown ── */}
      {tab === 'program' && (
        <form onSubmit={saveProgram}>
          <Panel
            {...rise(2)}
            title="Programme countdown"
            action={<StatusPill tone={app.ongoingProgram.isVisible ? 'green' : 'neutral'} dot>{app.ongoingProgram.isVisible ? 'On the homepage' : 'Hidden'}</StatusPill>}
          >
            <p className="-mt-1 mb-6 max-w-2xl text-sm text-slate-500">
              For a programme over several days, like a 30-day prayer challenge. The homepage counts the days by itself and hides it after the last day.
            </p>
            <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
              <div className="space-y-5">
                <Field label="Title" htmlFor="pg-title">
                  <input id="pg-title" required className={fieldCls} value={prog.title} onChange={(e) => setP('title', e.target.value)} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Daily focus" hint="optional" htmlFor="pg-focus">
                    <input id="pg-focus" className={fieldCls} value={prog.focus ?? ''} onChange={(e) => setP('focus', e.target.value)} />
                  </Field>
                  <Field label="Led by" hint="optional" htmlFor="pg-lead">
                    <input id="pg-lead" className={fieldCls} value={prog.leader ?? ''} onChange={(e) => setP('leader', e.target.value)} />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <Field label="First day" htmlFor="pg-start">
                    <input id="pg-start" type="date" required className={fieldCls} value={prog.startDate} onChange={(e) => setP('startDate', e.target.value)} />
                  </Field>
                  <Field label="Last day" htmlFor="pg-end">
                    <input id="pg-end" type="date" required min={prog.startDate} className={fieldCls} value={prog.endDate} onChange={(e) => setP('endDate', e.target.value)} />
                  </Field>
                </div>
                <p className={`text-[13px] ${progDatesOk ? 'text-slate-500' : 'text-kfm-rose-hover'}`}>
                  {progDatesOk ? (prog.startDate && prog.endDate ? `${daysBetween(prog.startDate, prog.endDate)} days in total.` : '') : 'The last day must be after the first day.'}
                </p>
                <Toggle
                  checked={!!prog.joinOnWhatsApp}
                  onChange={(v) => setP('joinOnWhatsApp', v)}
                  label="People join on WhatsApp"
                  hint={
                    prog.joinOnWhatsApp
                      ? 'The button lets people join the church WhatsApp group, or message one of the church numbers privately.'
                      : 'Off: the button opens the page or link you choose below.'
                  }
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Button text" hint="optional" htmlFor="pg-cta">
                    <input id="pg-cta" className={fieldCls} value={prog.ctaLabel ?? ''} onChange={(e) => setP('ctaLabel', e.target.value)} placeholder="Join the challenge" />
                  </Field>
                  {!prog.joinOnWhatsApp && (
                    <Field label="Button goes to" hint="optional" htmlFor="pg-link">
                      <input id="pg-link" className={fieldCls} value={prog.ctaLink ?? ''} onChange={(e) => setP('ctaLink', e.target.value)} placeholder="/events" />
                    </Field>
                  )}
                </div>
                <Toggle checked={prog.isVisible} onChange={(v) => setP('isVisible', v)} label="Show on the homepage" />
              </div>
              <Field label="Poster" hint="optional">
                <PhotoPicker purpose="highlights" value={prog.poster ?? ''} onChange={(src) => setP('poster', src)} aspect="aspect-[4/5]" />
              </Field>
            </div>
            <div className="mt-8 flex flex-col-reverse gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <UnsavedNote dirty={progDirty} saved={savedLine(app.ongoingProgram)} />
              <PrimaryButton type="submit" Icon={Save} disabled={!progDirty || !progDatesOk}>
                Save programme
              </PrimaryButton>
            </div>
          </Panel>
        </form>
      )}

      {/* ── Photo cards ── */}
      {tab === 'cards' && (
        <Panel
          {...rise(2)}
          title={`Photo cards · ${visibleCards} showing`}
          action={
            <PrimaryButton size="sm" Icon={Plus} onClick={() => setCard({ ...EMPTY_CARD })}>
              Add card
            </PrimaryButton>
          }
        >
          <p className="-mt-1 mb-6 text-sm text-slate-500">Large photo cards under "What's happening". Two or three showing at once look best.</p>
          {cards.length === 0 ? (
            <EmptyState Icon={ImageIcon} title="No cards yet">
              Add a card for a programme, outreach or announcement.
            </EmptyState>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((c) => (
                <article key={c.id} className={`overflow-hidden rounded-[20px] ring-1 transition-opacity ${c.isVisible ? 'ring-slate-200/80' : 'opacity-60 ring-slate-200'}`}>
                  <div className="relative aspect-[16/10] bg-slate-100">
                    <img src={c.image} alt="" className={`h-full w-full ${c.kind === 'poster' ? 'object-contain' : 'object-cover'}`} loading="lazy" />
                    <span className="absolute left-3 top-3">
                      <StatusPill tone={c.isVisible ? 'green' : 'neutral'} dot>
                        {c.isVisible ? 'Showing' : 'Hidden'}
                      </StatusPill>
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-kfm-navy-ink">{c.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.text}</p>
                    <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-3">
                      <IconButton Icon={c.isVisible ? EyeOff : Eye} label={c.isVisible ? 'Hide from homepage' : 'Show on homepage'} onClick={() => app.savePromoCard({ id: c.id, isVisible: !c.isVisible })} />
                      <IconButton Icon={Pencil} label={`Edit ${c.title}`} onClick={() => setCard({ ...c })} />
                      <IconButton Icon={Trash2} tone="danger" label={`Delete ${c.title}`} onClick={() => setToDelete(c)} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Panel>
      )}

      <Sheet
        open={!!card}
        onClose={() => setCard(null)}
        title={card?.id ? 'Edit card' : 'New photo card'}
        footer={
          <PrimaryButton type="submit" form="card-form" disabled={!card?.image}>
            {card?.id ? 'Save changes' : 'Add card'}
          </PrimaryButton>
        }
      >
        {card && (
          <form id="card-form" onSubmit={saveCard} className="space-y-5">
            <Field label="Photo">
              <PhotoPicker purpose="highlights" value={card.image} onChange={(src) => setCard({ ...card, image: src })} aspect="aspect-[16/10]" />
            </Field>
            <Field label="Title" htmlFor="cd-title">
              <input id="cd-title" required className={fieldCls} value={card.title} onChange={(e) => setCard({ ...card, title: e.target.value })} />
            </Field>
            <Field label="Text" htmlFor="cd-text">
              <textarea id="cd-text" rows={3} required className={fieldCls} value={card.text} onChange={(e) => setCard({ ...card, text: e.target.value })} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Button text" htmlFor="cd-cta">
                <input id="cd-cta" required className={fieldCls} value={card.ctaLabel} onChange={(e) => setCard({ ...card, ctaLabel: e.target.value })} />
              </Field>
              <Field label="Button goes to" htmlFor="cd-link">
                <input id="cd-link" required className={fieldCls} value={card.ctaLink} onChange={(e) => setCard({ ...card, ctaLink: e.target.value })} />
              </Field>
            </div>
            <Toggle
              checked={card.kind === 'poster'}
              onChange={(v) => setCard({ ...card, kind: v ? 'poster' : 'photo' })}
              label="This is a designed flyer"
              hint="Shows the whole flyer, with the text below it instead of on top."
            />
            <Toggle checked={card.isVisible} onChange={(v) => setCard({ ...card, isVisible: v })} label="Show on the homepage" />
          </form>
        )}
      </Sheet>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deletePromoCard(toDelete.id)} title="Delete this card?">
        "{toDelete?.title}" will be removed from the homepage. To keep it for later, hide it instead.
      </ConfirmDialog>
    </div>
  );
};
