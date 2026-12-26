import { useState, type FormEvent } from 'react';
import { BookOpen, Eye, FilePen, Pencil, Plus, Trash2 } from 'lucide-react';
import { can, type Devotional, type Role, type StaffMember } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { EmptyState, Field, fieldCls, PageHeader, Panel, SegmentedTabs, StatusPill, rise } from '@/features/dashboard/ui/kit';
import { fmtDate, todayIso } from '@/features/dashboard/ui/format';
import { ConfirmDialog, IconButton, PrimaryButton, SearchField, SecondaryButton, Sheet, Toggle } from '@/features/dashboard/ui/overlays';

type Tab = 'published' | 'scheduled' | 'draft';
type Form = Omit<Devotional, 'id' | 'status'> & { id?: string; status?: Devotional['status'] };

interface AppSlice {
  currentRole: Role;
  currentRoles: Role[];
  currentUser?: { name?: string };
  devotionals: Devotional[];
  staff: StaffMember[];
  addDevotional: (d: Partial<Devotional>) => void;
  updateDevotional: (id: string, d: Partial<Devotional>) => void;
  deleteDevotional: (id: string) => void;
}

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** How the devotional will read: used for the card preview and the "Preview" panel. */
const Reading = ({ d }: { d: Pick<Devotional, 'title' | 'passage' | 'author' | 'date' | 'content'> }) => (
  <article>
    <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-kfm-blue">{d.date ? fmtDate(d.date) : 'No date yet'}</p>
    <h3 className="mt-3 font-display text-[1.8rem] leading-tight text-kfm-navy-ink">{d.title || 'Untitled devotional'}</h3>
    {d.passage && <p className="mt-2 text-[15px] font-semibold text-kfm-navy-ink">{d.passage}</p>}
    <p className="mt-5 whitespace-pre-line text-[16px] leading-[1.75] text-slate-700">{d.content || 'Your meditation will appear here.'}</p>
    <p className="mt-6 text-sm text-slate-500">— {d.author || 'Author'}</p>
  </article>
);

/** Pastoral Care: the daily devotional ("Daily Manna"). Posts directly; the Lead Pastor can read them here. */
export const DevotionalsMgmtPage = () => {
  const app = useApp() as unknown as AppSlice;
  const canEdit = can(app.currentRoles, 'devotionals.manage');
  const today = todayIso();
  const [tab, setTab] = useState<Tab>('published');
  const [query, setQuery] = useState('');
  const [form, setForm] = useState<Form | null>(null);
  const [preview, setPreview] = useState<Devotional | Form | null>(null);
  const [toDelete, setToDelete] = useState<Devotional | null>(null);

  const authors = [...new Set(app.staff.filter((s) => s.isVisible).map((s) => s.name))];
  const blank = (): Form => ({ title: '', author: app.currentUser?.name && authors.includes(app.currentUser.name) ? app.currentUser.name : authors[0] ?? '', date: today, passage: '', content: '', showOnWebsite: false });

  const groups: Record<Tab, Devotional[]> = {
    published: app.devotionals.filter((d) => d.status === 'published' && d.date <= today).sort((a, b) => b.date.localeCompare(a.date)),
    scheduled: app.devotionals.filter((d) => d.status === 'published' && d.date > today).sort((a, b) => a.date.localeCompare(b.date)),
    draft: app.devotionals.filter((d) => d.status === 'draft').sort((a, b) => b.date.localeCompare(a.date)),
  };
  const q = query.trim().toLowerCase();
  const shown = groups[tab].filter((d) => !q || [d.title, d.passage, d.author, d.content].some((v) => v?.toLowerCase().includes(q)));
  const latest = groups.published[0];

  const save = (status: Devotional['status']) => {
    if (!form) return;
    const { id, status: _s, ...data } = form;
    if (id) app.updateDevotional(id, { ...data, status });
    else app.addDevotional({ ...data, status });
    setForm(null);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save('published');
  };
  const scheduled = !!form && form.date > today;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={canEdit ? 'Pastoral Care' : "Lead Pastor's view"}
        title="Devotionals"
        intro={
          latest
            ? `The daily word for the church. Last one: "${latest.title}" on ${fmtDate(latest.date)}.`
            : 'The daily word for the church. Write one today, or schedule a few days ahead.'
        }
        actions={
          canEdit && (
            <PrimaryButton Icon={Plus} onClick={() => setForm(blank())}>
              Write devotional
            </PrimaryButton>
          )
        }
      />

      <Panel {...rise(1)} bodyClassName="p-0">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="overflow-x-auto">
            <SegmentedTabs
              label="Which devotionals"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'published', label: 'Published', count: groups.published.length },
                { value: 'scheduled', label: 'Scheduled', count: groups.scheduled.length },
                { value: 'draft', label: 'Drafts', count: groups.draft.length },
              ]}
            />
          </div>
          <SearchField value={query} onChange={setQuery} placeholder="Search title, verse or author" />
        </div>

        {shown.length === 0 ? (
          <EmptyState
            Icon={BookOpen}
            title={q ? 'No devotionals match your search' : tab === 'scheduled' ? 'Nothing scheduled' : tab === 'draft' ? 'No drafts' : 'No devotionals yet'}
            action={
              canEdit && !q ? (
                <PrimaryButton Icon={Plus} onClick={() => setForm(blank())}>
                  Write devotional
                </PrimaryButton>
              ) : undefined
            }
          >
            {tab === 'scheduled' && !q ? 'Give a devotional a future date and it appears on that day.' : undefined}
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((d) => (
              <li key={d.id} className="flex flex-col gap-4 px-4 py-5 sm:p-5 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-kfm-navy-ink">{d.title}</p>
                    {tab === 'scheduled' && <StatusPill tone="blue" dot>Appears {fmtDate(d.date)}</StatusPill>}
                    {tab === 'draft' && <StatusPill tone="neutral">Draft</StatusPill>}
                    {tab !== 'draft' &&
                      (d.showOnWebsite ? (
                        <StatusPill tone="green" dot>
                          On the website
                        </StatusPill>
                      ) : (
                        <StatusPill tone="neutral">Workers only</StatusPill>
                      ))}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {[d.passage, d.author, tab === 'published' ? fmtDate(d.date) : null].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-slate-600">{d.content}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <SecondaryButton size="sm" Icon={Eye} onClick={() => setPreview(d)}>
                    Read
                  </SecondaryButton>
                  {canEdit && (
                    <>
                      <IconButton Icon={Pencil} label={`Edit ${d.title}`} onClick={() => setForm({ ...d })} />
                      <IconButton Icon={Trash2} tone="danger" label={`Delete ${d.title}`} onClick={() => setToDelete(d)} />
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* ── Write / edit ── */}
      <Sheet
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.id ? 'Edit devotional' : 'Write a devotional'}
        intro={scheduled ? `It will appear on ${fmtDate(form!.date)}.` : 'It goes up as soon as you publish it.'}
        wide
        footer={
          <>
            <SecondaryButton Icon={Eye} onClick={() => form && setPreview(form)} className="mr-auto">
              Preview
            </SecondaryButton>
            <SecondaryButton Icon={FilePen} onClick={() => save('draft')} disabled={!form?.title.trim()}>
              {form?.status === 'published' ? 'Move to drafts' : 'Save draft'}
            </SecondaryButton>
            <PrimaryButton type="submit" form="dev-form">
              {form?.status === 'published' ? 'Save changes' : scheduled ? 'Schedule' : 'Publish'}
            </PrimaryButton>
          </>
        }
      >
        {form && (
          <form id="dev-form" onSubmit={submit} className="space-y-5">
            <Field label="Title" htmlFor="d-title">
              <input id="d-title" required maxLength={100} className={fieldCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Walking in His light" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Bible passage" htmlFor="d-passage">
                <input id="d-passage" required className={fieldCls} value={form.passage ?? ''} onChange={(e) => setForm({ ...form, passage: e.target.value })} placeholder="e.g. Psalm 119:105" />
              </Field>
              <Field label="Appears on" hint="choose a later day to schedule" htmlFor="d-date">
                <input id="d-date" type="date" required className={`${fieldCls} min-w-0`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </Field>
            </div>
            <Field label="Written by" htmlFor="d-author">
              <input id="d-author" required list="d-authors" className={fieldCls} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="e.g. Pastor Mary Fon" />
              <datalist id="d-authors">
                {authors.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </Field>
            <Field label="Meditation" hint={`${words(form.content)} words · about ${Math.max(1, Math.round(words(form.content) / 200))} min read`} htmlFor="d-content">
              <textarea
                id="d-content"
                rows={12}
                required
                className={`${fieldCls} leading-relaxed`}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Share the word for the day, a short reflection and a prayer…"
              />
            </Field>
            <Toggle
              checked={!!form.showOnWebsite}
              onChange={(v) => setForm({ ...form, showOnWebsite: v })}
              label="Show on the public website"
              hint={
                form.showOnWebsite
                  ? `Visitors will see it on the homepage as the daily word${scheduled ? ` from ${fmtDate(form.date)}` : ''}, until a newer one is shown.`
                  : 'Off: only workers see it here in the dashboard.'
              }
            />
          </form>
        )}
      </Sheet>

      {/* ── Read / preview ── */}
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview && 'id' in preview && preview.id && !form ? 'Devotional' : 'Preview'}>
        {preview && <Reading d={preview} />}
      </Sheet>

      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => toDelete && app.deleteDevotional(toDelete.id)} title="Delete this devotional?">
        "{toDelete?.title}" will be removed. To keep it without showing it, move it to drafts instead.
      </ConfirmDialog>
    </div>
  );
};
