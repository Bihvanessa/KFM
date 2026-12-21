import { useState } from 'react';
import { Mail, Phone, CalendarCheck, CheckCheck, X } from 'lucide-react';
import type { Appointment, AppointmentStatus } from '@kfm/shared';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';

const VARIANT: Record<AppointmentStatus, string> = {
  Pending: 'warning',
  Confirmed: 'primary',
  Completed: 'success',
  Cancelled: 'default',
};
const FILTERS: (AppointmentStatus | 'All')[] = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

/** Assistant Pastor: appointment requests from the homepage booking form. */
export const AppointmentsMgmtPage = () => {
  const { appointments, updateAppointmentStatus } = useApp() as {
    appointments: Appointment[];
    updateAppointmentStatus: (id: string, s: AppointmentStatus) => void;
  };
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const list = (filter === 'All' ? appointments : appointments.filter((a) => a.status === filter))
    .slice()
    .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-on-surface">Appointments</h1>
          <p className="text-xs text-on-surface-variant">Pastoral care — requests booked from the website</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                filter === f ? 'bg-primary text-white border-primary' : 'bg-white text-on-surface border-surface-container-high hover:bg-surface-container-low'
              }`}
            >
              {f}
              {f === 'Pending' && ` (${appointments.filter((a) => a.status === 'Pending').length})`}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-on-surface-variant">No appointments in this view.</div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {list.map((a) => (
          <article key={a.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-black text-on-surface">{a.name}</h3>
                <p className="text-xs text-on-surface-variant">{a.reason} · with {a.meetWith}</p>
              </div>
              <Badge variant={VARIANT[a.status]}>{a.status}</Badge>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-surface-container-low text-sm">
              <CalendarCheck className="w-5 h-5 text-primary shrink-0" />
              <span>
                <strong className="text-on-surface">{a.preferredDate}</strong>
                <span className="text-on-surface-variant"> · {a.preferredTime}</span>
              </span>
            </div>

            {a.message && <p className="text-sm text-on-surface leading-relaxed">{a.message}</p>}

            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
              <a href={`mailto:${a.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline"><Mail className="w-3.5 h-3.5" />{a.email}</a>
              {a.phone && <a href={`tel:${a.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-primary hover:underline"><Phone className="w-3.5 h-3.5" />{a.phone}</a>}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              {a.status === 'Pending' && (
                <button onClick={() => updateAppointmentStatus(a.id, 'Confirmed')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover">
                  <CalendarCheck className="w-4 h-4" /> Confirm
                </button>
              )}
              {a.status === 'Confirmed' && (
                <button onClick={() => updateAppointmentStatus(a.id, 'Completed')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
                  <CheckCheck className="w-4 h-4" /> Mark completed
                </button>
              )}
              {(a.status === 'Pending' || a.status === 'Confirmed') && (
                <button onClick={() => updateAppointmentStatus(a.id, 'Cancelled')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200">
                  <X className="w-4 h-4" /> Cancel
                </button>
              )}
              <span className="ml-auto self-center text-[11px] text-on-surface-variant">Requested {a.submittedAt}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
