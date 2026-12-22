import { useState, type FormEvent, type ReactNode } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, ExternalLink } from 'lucide-react';
import type { FeaturedEvent, OngoingProgram, PromoCard } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Modal } from '@/components/ui/Modal';
import { ImagePicker } from '@/components/ui/ImagePicker';

const inputCls =
  'w-full px-3 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low text-sm outline-none focus:ring-2 focus:ring-primary';

const Label = ({ children, hint }: { children: ReactNode; hint?: string }) => (
  <span className="block text-xs font-bold text-on-surface mb-1">
    {children} {hint && <span className="font-medium text-on-surface-variant">— {hint}</span>}
  </span>
);

const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <label className="inline-flex items-center gap-3 cursor-pointer select-none">
    <span className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
    <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="text-sm font-bold text-on-surface">{label}</span>
  </label>
);

const EMPTY_CARD: Omit<PromoCard, 'id' | 'order'> & { id?: string } = {
  title: '',
  text: '',
  image: '',
  ctaLabel: 'Learn more',
  ctaLink: '/events',
  isVisible: true,
};

/** Media Team: content shown on the homepage (featured event spotlight + "What's happening" cards). */
export const HighlightsMgmtPage = () => {
  const { featuredEvent, updateFeaturedEvent, ongoingProgram, updateOngoingProgram, promoCards, savePromoCard, deletePromoCard } = useApp() as {
    ongoingProgram: OngoingProgram;
    updateOngoingProgram: (d: Partial<OngoingProgram>) => void;
    featuredEvent: FeaturedEvent;
    updateFeaturedEvent: (d: Partial<FeaturedEvent>) => void;
    promoCards: PromoCard[];
    savePromoCard: (c: Partial<PromoCard>) => void;
    deletePromoCard: (id: string) => void;
  };

  const [ev, setEv] = useState<FeaturedEvent>(featuredEvent);
  const [cardForm, setCardForm] = useState<typeof EMPTY_CARD | null>(null);
  const [prog, setProg] = useState<OngoingProgram>(ongoingProgram);
  const setProgField = <K extends keyof OngoingProgram>(k: K) => (e: { target: { value: string } }) =>
    setProg((p) => ({ ...p, [k]: e.target.value }));
  const saveProgram = (e: FormEvent) => {
    e.preventDefault();
    if (prog.endDate < prog.startDate) return;
    updateOngoingProgram(prog);
  };

  const setField = <K extends keyof FeaturedEvent>(k: K) => (e: { target: { value: string } }) =>
    setEv((p) => ({ ...p, [k]: e.target.value }));

  const saveEvent = (e: FormEvent) => {
    e.preventDefault();
    updateFeaturedEvent(ev);
  };

  const saveCard = (e: FormEvent) => {
    e.preventDefault();
    if (!cardForm || !cardForm.image) return;
    savePromoCard(cardForm);
    setCardForm(null);
  };

  const cards = [...promoCards].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Homepage Highlights</h1>
          <p className="text-xs text-on-surface-variant">Media Team — the featured event, the ongoing programme countdown and the cards visitors see on the homepage</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">
          View homepage <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Featured event */}
      <form onSubmit={saveEvent} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-black text-on-surface">Featured event</h2>
          <Toggle checked={ev.isVisible} onChange={(v) => setEv((p) => ({ ...p, isVisible: v }))} label="Show on homepage" />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label><Label hint="small line above the title">Series / label</Label><input className={inputCls} value={ev.eyebrow} onChange={setField('eyebrow')} required /></label>
              <label><Label>Event title</Label><input className={inputCls} value={ev.title} onChange={setField('title')} required /></label>
            </div>
            <label className="block"><Label>Short description</Label><textarea rows={2} className={inputCls} value={ev.subtitle || ''} onChange={setField('subtitle')} /></label>
            <label className="block"><Label>Ministering</Label><input className={inputCls} value={ev.ministers || ''} onChange={setField('ministers')} placeholder="e.g. Prophet Joseph Munary & guest ministers" /></label>
            <div className="grid grid-cols-3 gap-4">
              <label><Label>Date</Label><input type="date" className={inputCls} value={ev.date} onChange={setField('date')} required /></label>
              <label><Label>Starts</Label><input type="time" className={inputCls} value={ev.startTime} onChange={setField('startTime')} required /></label>
              <label><Label>Ends</Label><input type="time" className={inputCls} value={ev.endTime || ''} onChange={setField('endTime')} /></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label><Label>Venue</Label><input className={inputCls} value={ev.venue} onChange={setField('venue')} required /></label>
              <label><Label>Address</Label><input className={inputCls} value={ev.address || ''} onChange={setField('address')} /></label>
            </div>
            <label className="block"><Label hint="page path like /events/event-1, or a full https:// link">Register button link</Label><input className={inputCls} value={ev.registerLink || ''} onChange={setField('registerLink')} /></label>
          </div>
          <div>
            <Label>Poster / flyer</Label>
            <ImagePicker value={ev.poster} onChange={(src) => setEv((p) => ({ ...p, poster: src }))} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <p className="text-[11px] text-on-surface-variant">
            {featuredEvent.updatedAt ? `Last saved ${featuredEvent.updatedAt}${featuredEvent.updatedBy ? ` by ${featuredEvent.updatedBy}` : ''}` : 'Showing sample content — replace it with your next event.'}
          </p>
          <button type="submit" className="px-6 py-2.5 rounded-full bg-primary text-white font-extrabold text-sm hover:bg-primary-hover shadow">
            Save featured event
          </button>
        </div>
      </form>

      {/* Ongoing programme (countdown) */}
      <form onSubmit={saveProgram} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-on-surface">Ongoing programme</h2>
            <p className="text-xs text-on-surface-variant">A multi-day programme with a live "days left" countdown (e.g. a 30-day prayer challenge). It hides itself after the end date.</p>
          </div>
          <Toggle checked={prog.isVisible} onChange={(v) => setProg((p) => ({ ...p, isVisible: v }))} label="Show on homepage" />
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="block"><Label>Title</Label><input className={inputCls} value={prog.title} onChange={setProgField('title')} required /></label>
            <div className="grid sm:grid-cols-2 gap-4">
              <label><Label hint="daily focus">Focus</Label><input className={inputCls} value={prog.focus || ''} onChange={setProgField('focus')} /></label>
              <label><Label>Led by</Label><input className={inputCls} value={prog.leader || ''} onChange={setProgField('leader')} /></label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label><Label>First day</Label><input type="date" className={inputCls} value={prog.startDate} onChange={setProgField('startDate')} required /></label>
              <label><Label>Last day</Label><input type="date" min={prog.startDate} className={inputCls} value={prog.endDate} onChange={setProgField('endDate')} required /></label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label><Label>Button label</Label><input className={inputCls} value={prog.ctaLabel || ''} onChange={setProgField('ctaLabel')} /></label>
              <label><Label hint="page path or https:// link">Button link</Label><input className={inputCls} value={prog.ctaLink || ''} onChange={setProgField('ctaLink')} /></label>
            </div>
          </div>
          <div>
            <Label>Poster / flyer</Label>
            <ImagePicker value={prog.poster || ''} onChange={(src) => setProg((p) => ({ ...p, poster: src }))} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <p className="text-[11px] text-on-surface-variant">
            {ongoingProgram.updatedAt ? `Last saved ${ongoingProgram.updatedAt}${ongoingProgram.updatedBy ? ` by ${ongoingProgram.updatedBy}` : ''}` : 'The countdown updates by itself every day.'}
          </p>
          <button type="submit" className="px-6 py-2.5 rounded-full bg-primary text-white font-extrabold text-sm hover:bg-primary-hover shadow">
            Save programme
          </button>
        </div>
      </form>

      {/* Promo cards */}      <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-on-surface">"What's happening" cards</h2>
            <p className="text-xs text-on-surface-variant">Large photo cards. Two or three visible cards look best.</p>
          </div>
          <button
            onClick={() => setCardForm({ ...EMPTY_CARD })}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-white font-extrabold text-xs hover:bg-primary-hover shadow"
          >
            <Plus className="w-4 h-4" /> Add card
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c) => (
            <article key={c.id} className={`rounded-2xl border overflow-hidden ${c.isVisible ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-60'}`}>
              <div className="relative aspect-[16/10]">
                <img src={c.image} alt="" className="w-full h-full object-cover" />
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black ${c.isVisible ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'}`}>
                  {c.isVisible ? 'VISIBLE' : 'HIDDEN'}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-black text-on-surface">{c.title}</h3>
                <p className="text-xs text-on-surface-variant line-clamp-2">{c.text}</p>
                <div className="pt-3 flex gap-2">
                  <button onClick={() => setCardForm(c)} className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800" title="Edit"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => savePromoCard({ id: c.id, isVisible: !c.isVisible })} className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700" title={c.isVisible ? 'Hide' : 'Show'}>
                    {c.isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button onClick={() => deletePromoCard(c.id)} className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-800" title="Delete"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Modal isOpen={!!cardForm} onClose={() => setCardForm(null)} title={cardForm?.id ? 'Edit card' : 'New homepage card'}>
        {cardForm && (
          <form onSubmit={saveCard} className="space-y-4 pb-6">
            <label className="block"><Label>Title</Label><input className={inputCls} required value={cardForm.title} onChange={(e) => setCardForm({ ...cardForm, title: e.target.value })} /></label>
            <label className="block"><Label>Text</Label><textarea rows={3} className={inputCls} required value={cardForm.text} onChange={(e) => setCardForm({ ...cardForm, text: e.target.value })} /></label>
            <div className="grid grid-cols-2 gap-4">
              <label><Label>Button label</Label><input className={inputCls} required value={cardForm.ctaLabel} onChange={(e) => setCardForm({ ...cardForm, ctaLabel: e.target.value })} /></label>
              <label><Label>Button link</Label><input className={inputCls} required value={cardForm.ctaLink} onChange={(e) => setCardForm({ ...cardForm, ctaLink: e.target.value })} /></label>
            </div>
            <div>
              <Label>Photo</Label>
              <ImagePicker value={cardForm.image} onChange={(src) => setCardForm({ ...cardForm, image: src })} />
              {!cardForm.image && <p className="mt-1 text-xs text-red-700">Choose a photo.</p>}
            </div>
            <Toggle checked={cardForm.kind === 'poster'} onChange={(v) => setCardForm({ ...cardForm, kind: v ? 'poster' : 'photo' })} label="This is a designed flyer (show it whole, text below)" />
            <Toggle checked={cardForm.isVisible} onChange={(v) => setCardForm({ ...cardForm, isVisible: v })} label="Show on homepage" />
            <button type="submit" disabled={!cardForm.image} className="w-full py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary-hover disabled:opacity-50">
              Save card
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
