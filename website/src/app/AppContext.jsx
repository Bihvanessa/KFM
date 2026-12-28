import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/auth';
import { api } from '@/lib/api';
import { getMomentAgeDays } from '@/features/gallery/data/mockGallery';
import { ROLES, DEPARTMENTS } from '@/features/workers/data/mockUsers';

/**
 * The website's content, loaded from the KFM server and saved back to it.
 *
 * - Everyone loads the public content (`GET /api/site`): published sermons, events, the homepage…
 * - A signed-in worker also loads the full lists their role may see (`GET /api/content`), which
 *   replace the public versions (e.g. the Media Team sees drafts too).
 * - Every change goes to the server first; the page updates when the server says it is saved.
 *   The server checks the worker's role on every change, so nothing here decides access.
 *
 * Finances: the Treasurer's records; online gifts (Fapshi, later) are added by the server once confirmed.
 */
const AppContext = createContext();

const SITE = ['site'];

/** What pages see before the first answer from the server (sections stay hidden, nothing crashes). */
const EMPTY = {
  sermons: [],
  shortVideos: [],
  events: [],
  eventRegistrations: [],
  staff: [],
  devotionals: [],
  announcements: [],
  promoCards: [],
  appointments: [],
  contactMessages: [],
  prayerRequests: [],
  newcomers: [],
  disciples: [],
  partners: [],
  teamDevotionals: [],
  finance: [],
  galleryMoments: [],
  galleryRetentionSettings: { autoDeleteEnabled: true, retentionDays: 30, allowPermanentPreserve: true },
  featuredEvent: { isVisible: false, eyebrow: '', title: '', date: '2000-01-01', startTime: '00:00', venue: '', poster: '' },
  ongoingProgram: { isVisible: false, title: '', startDate: '2000-01-01', endDate: '2000-01-01' },
  livestream: { title: 'Kingdom Fellowship Live', embedUrl: '', isLive: false },
};

const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date));

export const AppProvider = ({ children }) => {
  // Who is signed in comes from the server (see app/auth.tsx). Nothing here decides access.
  const auth = useAuth();
  const isAuthenticated = auth.status === 'signedIn';
  const currentUser = auth.user;
  const currentRole = auth.user?.role ?? null; // the main position (names the workspace)
  // Every position held: menus and access checks use all of them (e.g. System Admin who is also on the Media Team)
  const currentRoles = useMemo(() => auth.user?.roles ?? (currentRole ? [currentRole] : []), [auth.user?.roles, currentRole]);
  const qc = useQueryClient();

  const site = useQuery({ queryKey: SITE, queryFn: () => api('/site'), staleTime: 60_000 });
  const dashKey = useMemo(() => ['content', currentUser?.id ?? null], [currentUser?.id]);
  const dash = useQuery({
    queryKey: dashKey,
    queryFn: () => api('/content'),
    enabled: isAuthenticated && !currentUser?.mustChangePassword,
    staleTime: 30_000,
  });

  const data = useMemo(() => ({ ...EMPTY, ...(site.data ?? {}), ...(dash.data ?? {}) }), [site.data, dash.data]);

  // Audio player state
  const [activeAudio, setActiveAudio] = useState(null); // { title, speaker, audioUrl, isPlaying }

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), type === 'error' ? 6000 : 4000);
  }, []);

  /* ───────── Talking to the server ───────── */

  /** Changes one list (or record) in every loaded copy: the public one and the dashboard one. */
  const patch = useCallback(
    (key, fn) => {
      for (const k of [SITE, dashKey]) qc.setQueryData(k, (old) => (old && key in old ? { ...old, [key]: fn(old[key]) } : old));
    },
    [qc, dashKey],
  );

  /** A dashboard change: shows the server's message if it is refused (nothing changes on the page then). */
  const save = useCallback(
    async (path, method, body, done, message, type = 'success') => {
      try {
        const res = await api(`/content${path}`, { method, body });
        done?.(res);
        if (message) showToast(typeof message === 'function' ? message(res) : message, type);
        return res;
      } catch (err) {
        showToast(err?.message || 'That could not be saved. Please try again.', 'error');
        return undefined;
      }
    },
    [showToast],
  );

  const upsertIn = (key, sort) => (item) => patch(key, (list) => {
    const next = list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
    return sort ? [...next].sort(sort) : next;
  });
  const removeFrom = (key, id) => patch(key, (list) => list.filter((x) => x.id !== id));

  /** A public form (no sign-in). Errors are shown and passed back so the form stays filled in. */
  const submit = async (path, body) => {
    try {
      return await api(`/public${path}`, { body });
    } catch (err) {
      showToast(err?.message || 'That could not be sent. Please try again.', 'error');
      throw err;
    }
  };

  // Download Sermon MP3
  const downloadSermon = (sermon) => {
    if (!sermon.audioUrl) return showToast('There is no audio for this sermon yet.', 'info');
    showToast(`Downloading "${sermon.title}" (MP3)...`, 'info');
    const link = document.createElement('a');
    link.href = sermon.audioUrl;
    link.download = `${sermon.title.replace(/[^a-zA-Z0-9]/g, '_')}.mp3`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- SIGN OUT (signing in happens on the server, see app/auth.tsx) ---
  const logoutWorker = async () => {
    await auth.signOut();
    qc.removeQueries({ queryKey: ['content'] });
    showToast('Signed out.', 'info');
  };

  /* ───────── Sermons & short clips (Media Team, published straight away) ───────── */
  const addSermon = (s) =>
    save('/sermons', 'POST', s, (r) => upsertIn('sermons', byDateDesc)(r.item), (r) =>
      r.item.status === 'published' ? 'Sermon published on the website.' : 'Sermon saved as a draft.',
    );
  const updateSermon = (id, s) => save(`/sermons/${id}`, 'PATCH', s, (r) => upsertIn('sermons', byDateDesc)(r.item), 'Sermon saved.');
  const setSermonStatus = (id, status) =>
    save(`/sermons/${id}/status`, 'POST', { status }, (r) => upsertIn('sermons', byDateDesc)(r.item), {
      published: 'Sermon published on the website.',
      draft: 'Taken off the website and kept as a draft.',
    }[status]);
  const deleteSermon = (id) => save(`/sermons/${id}`, 'DELETE', undefined, () => removeFrom('sermons', id), 'Sermon deleted.', 'warning');

  const addShortVideo = (clip) => save('/clips', 'POST', clip, (r) => upsertIn('shortVideos')(r.item), 'Short clip added.');
  const updateShortVideo = (id, clip) => save(`/clips/${id}`, 'PATCH', clip, (r) => upsertIn('shortVideos')(r.item), 'Clip updated.');
  const deleteShortVideo = (id) => save(`/clips/${id}`, 'DELETE', undefined, () => removeFrom('shortVideos', id), 'Clip removed.', 'warning');

  /* ───────── Events (Media Team, published straight away) ───────── */
  const byDateAsc = (a, b) => String(a.date).localeCompare(String(b.date));
  const addEvent = (e) =>
    save('/events', 'POST', e, (r) => upsertIn('events', byDateAsc)(r.item), (r) =>
      r.item.status === 'published' ? 'Event published on the website.' : 'Event saved as a draft.',
    );
  const updateEvent = (id, e) => save(`/events/${id}`, 'PATCH', e, (r) => upsertIn('events', byDateAsc)(r.item), 'Event saved.');
  const setEventStatus = (id, status) =>
    save(`/events/${id}/status`, 'POST', { status }, (r) => upsertIn('events', byDateAsc)(r.item), {
      published: 'Event published on the website.',
      draft: 'Taken off the website and kept as a draft.',
      cancelled: 'Event cancelled. It shows as cancelled on the website and registration is closed.',
    }[status], status === 'cancelled' ? 'warning' : 'success');
  const deleteEvent = (id) => save(`/events/${id}`, 'DELETE', undefined, () => removeFrom('events', id), 'Event deleted.', 'warning');

  /** Public: register for an event. The server takes the seats (and refuses when it is full). */
  const registerForEvent = async (eventId, details) => {
    const { eventTitle: _t, ...body } = details;
    const res = await submit(`/events/${eventId}/register`, body);
    patch('events', (list) => list.map((e) => (e.id === eventId ? { ...e, registeredCount: (e.registeredCount || 0) + res.registration.tickets } : e)));
    patch('eventRegistrations', (list) => [res.registration, ...list]);
    showToast(`Registered for ${res.registration.eventTitle}.`);
    return res.registration;
  };

  /* ───────── Public forms ───────── */
  const submitConnectCard = async (card) => {
    await submit('/connect-cards', card);
    showToast('Welcome to KFM! Your connect card has been received.');
  };
  const registerDisciple = async (d) => {
    await submit('/disciples', d);
    showToast(`Welcome to the School of Spiritual Foundation, ${String(d.name).split(' ')[0]}!`);
  };
  const registerPartner = async (p) => {
    const res = await submit('/partners', p);
    showToast('Partnership form received. The Secretariat will contact you.');
    return { id: res.reference };
  };
  const submitPrayerRequest = (r) => submit('/prayer-requests', r);
  const submitContactMessage = (m) => submit('/messages', m);
  const bookAppointment = (a) => submit('/appointments', a);

  /* ───────── Contact messages (Secretariat) ───────── */
  const updateContactMessageStatus = (id, status) =>
    save(`/messages/${id}`, 'PATCH', { status }, (r) => upsertIn('contactMessages')(r.item),
      status === 'Read' ? undefined : { Replied: 'Marked as replied.', Archived: 'Message archived.', New: 'Marked as unread.' }[status] || `Marked as ${status}.`,
    );
  const deleteContactMessage = (id) => save(`/messages/${id}`, 'DELETE', undefined, () => removeFrom('contactMessages', id), 'Message deleted.', 'warning');

  /* ───────── People to follow up: prayer requests, new visitors, disciples, partners ───────── */
  const FOLLOW_UP_PATH = { prayerRequests: '/prayer-requests', newcomers: '/newcomers', disciples: '/disciples', partners: '/partners' };
  /** Change the status, the stage or the private notes. */
  const updateFollowUp = (list, id, d) =>
    save(`${FOLLOW_UP_PATH[list]}/${id}`, 'PATCH', d, (r) => upsertIn(list)(r.item),
      d.status ? `Marked as ${d.status}.` : d.currentStage ? 'Stage updated.' : 'Notes saved.',
    );
  const deleteFollowUp = (list, id) =>
    save(`${FOLLOW_UP_PATH[list]}/${id}`, 'DELETE', undefined, () => removeFrom(list, id), 'Removed from the list.', 'warning');

  /* ───────── Livestream & homepage highlights (Media Team) ───────── */
  const updateLivestream = (d) =>
    save('/livestream', 'PUT', d, (r) => patch('livestream', () => r.item),
      'isLive' in d ? (d.isLive ? 'You are live on the website.' : 'Stream ended on the website.') : 'Livestream details saved.',
    );
  const updateFeaturedEvent = (d) => save('/featured-event', 'PUT', d, (r) => patch('featuredEvent', () => r.item), 'Featured event updated on the homepage.');
  const updateOngoingProgram = (d) => save('/ongoing-program', 'PUT', d, (r) => patch('ongoingProgram', () => r.item), 'Ongoing programme updated.');
  const byOrder = (a, b) => a.order - b.order;
  const savePromoCard = (card) => {
    const { id, ...rest } = card;
    return id
      ? save(`/promo-cards/${id}`, 'PATCH', rest, (r) => upsertIn('promoCards', byOrder)(r.item), (r) =>
          Object.keys(rest).length === 1 && 'isVisible' in rest ? (r.item.isVisible ? 'Card shown on the homepage.' : 'Card hidden from the homepage.') : 'Card updated.',
        )
      : save('/promo-cards', 'POST', rest, (r) => upsertIn('promoCards', byOrder)(r.item), 'Card added to the homepage.');
  };
  const deletePromoCard = (id) => save(`/promo-cards/${id}`, 'DELETE', undefined, () => removeFrom('promoCards', id), 'Card removed.', 'warning');

  /* ───────── Appointments (Pastoral Care) ───────── */
  /** Status changes (confirm with a final day/time, complete, cancel) and private notes. */
  const updateAppointment = (id, d) => {
    // A field set to "nothing" means clear it
    const body = Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v === undefined ? '' : v]));
    return save(`/appointments/${id}`, 'PATCH', body, (r) => upsertIn('appointments')(r.item), {
      Confirmed: 'Appointment confirmed.',
      Completed: 'Marked as done.',
      Cancelled: 'Appointment cancelled.',
      Pending: 'Moved back to requests.',
    }[d.status] || 'Saved.', d.status === 'Cancelled' ? 'warning' : 'success');
  };
  const updateAppointmentStatus = (id, status) => updateAppointment(id, { status });

  /* ───────── Event registrations (Secretariat) ───────── */
  const setSeats = (eventId, registeredCount) =>
    patch('events', (list) => list.map((e) => (e.id === eventId ? { ...e, registeredCount } : e)));
  /** Someone who registered by phone or at the door. */
  const addRegistration = (r) =>
    save('/registrations', 'POST', r, (res) => {
      patch('eventRegistrations', (list) => [res.registration, ...list]);
      setSeats(r.eventId, res.registeredCount);
    }, (res) => `${res.registration.name} added to ${res.registration.eventTitle}.`);
  /** Ticked in at the door (quiet: no message, it happens many times in a row). */
  const setCheckedIn = (id, checkedIn) =>
    save(`/registrations/${id}`, 'PATCH', { checkedIn }, (res) => upsertIn('eventRegistrations')(res.registration));
  const removeRegistration = (id) =>
    save(`/registrations/${id}`, 'DELETE', undefined, (res) => {
      removeFrom('eventRegistrations', id);
      setSeats(res.eventId, res.registeredCount);
    }, 'Registration removed. The seats are free again.', 'warning');

  /* ───────── Finances (Treasurer; the Lead Pastor only reads) ───────── */
  const byEntryDate = (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.recordedAt).localeCompare(String(a.recordedAt));
  const money = (n) => `${Number(n).toLocaleString('en-US')} XAF`;
  const addFinance = (e) =>
    save('/finance', 'POST', e, (r) => upsertIn('finance', byEntryDate)(r.item), (r) =>
      `${r.item.kind === 'expense' ? 'Money out' : 'Money in'} recorded: ${money(r.item.amount)}, ${r.item.category}.`,
    );
  const updateFinance = (id, e) => save(`/finance/${id}`, 'PATCH', e, (r) => upsertIn('finance', byEntryDate)(r.item), 'Record saved.');
  const deleteFinance = (id) => save(`/finance/${id}`, 'DELETE', undefined, () => removeFrom('finance', id), 'Record deleted.', 'warning');

  /* ───────── Staff & leadership (Pastoral Care) ───────── */
  const byOrderStaff = (a, b) => a.displayOrder - b.displayOrder;
  const addStaff = (s) => save('/staff', 'POST', s, (r) => upsertIn('staff', byOrderStaff)(r.item), 'Staff member added.');
  const updateStaff = (id, s) => {
    const keys = Object.keys(s);
    return save(`/staff/${id}`, 'PATCH', s, (r) => upsertIn('staff', byOrderStaff)(r.item),
      keys.length === 1 && keys[0] === 'isVisible' ? (s.isVisible ? 'Now showing on the About page.' : 'Hidden from the About page.') : 'Profile saved.',
    );
  };
  /** Swap a profile with its neighbour in the About page order (dir -1 = up, 1 = down). */
  const moveStaff = (id, dir) => save(`/staff/${id}/move`, 'POST', { dir }, (r) => patch('staff', (list) => {
    const order = new Map(r.items.map((s) => [s.id, s.displayOrder]));
    return list.map((s) => (order.has(s.id) ? { ...s, displayOrder: order.get(s.id) } : s)).sort(byOrderStaff);
  }));
  const deleteStaff = (id) => save(`/staff/${id}`, 'DELETE', undefined, () => removeFrom('staff', id), 'Staff member removed.', 'warning');

  /* ───────── Devotionals (Pastoral Care) ───────── */
  const today = () => new Date().toLocaleDateString('en-CA');
  const addDevotional = (d) =>
    save('/devotionals', 'POST', d, (r) => upsertIn('devotionals', byDateDesc)(r.item), (r) =>
      r.item.status === 'draft' ? 'Draft saved.' : r.item.date > today() ? 'Devotional scheduled.' : 'Devotional published.',
    );
  const updateDevotional = (id, d) => {
    const before = data.devotionals.find((x) => x.id === id);
    return save(`/devotionals/${id}`, 'PATCH', d, (r) => upsertIn('devotionals', byDateDesc)(r.item),
      d.status === 'draft' ? 'Moved to drafts.' : d.status === 'published' && before?.status === 'draft' ? 'Devotional published.' : 'Devotional saved.',
    );
  };
  const deleteDevotional = (id) => save(`/devotionals/${id}`, 'DELETE', undefined, () => removeFrom('devotionals', id), 'Devotional removed.', 'warning');

  /* ───────── Announcements (Secretariat) ───────── */
  const byStart = (a, b) => String(b.startDate).localeCompare(String(a.startDate));
  const addAnnouncement = (a) =>
    save('/announcements', 'POST', { priority: 'High', status: 'active', ...a, startDate: a.startDate || a.date || today(), endDate: a.endDate || a.startDate || today() },
      (r) => upsertIn('announcements', byStart)(r.item), 'Announcement posted.');
  const updateAnnouncement = (id, d) => {
    const onlyVisibility = Object.keys(d).length === 1 && 'status' in d;
    return save(`/announcements/${id}`, 'PATCH', d, (r) => upsertIn('announcements', byStart)(r.item),
      onlyVisibility ? (d.status === 'active' ? 'Announcement is showing again.' : 'Announcement hidden.') : 'Announcement saved.',
    );
  };
  const deleteAnnouncement = (id) => save(`/announcements/${id}`, 'DELETE', undefined, () => removeFrom('announcements', id), 'Announcement removed.', 'warning');

  /* ───────── Service gallery (Media Team) ───────── */
  const byService = (a, b) => String(b.serviceDate).localeCompare(String(a.serviceDate));
  /** Several photos / videos from one service at once (one message, one log line). */
  const addGalleryMoments = (list) =>
    save('/gallery', 'POST', { items: list }, (r) => patch('galleryMoments', (old) => [...r.items, ...old].sort(byService)), (r) =>
      r.items.length === 1 ? 'Added to the gallery.' : `${r.items.length} items added to the gallery.`,
    );
  const addGalleryMoment = (m) => addGalleryMoments([m]);
  const updateGalleryMoment = (id, d) => save(`/gallery/${id}`, 'PATCH', d, (r) => upsertIn('galleryMoments', byService)(r.item), 'Gallery item updated.');
  const deleteGalleryMoment = (id) => save(`/gallery/${id}`, 'DELETE', undefined, () => removeFrom('galleryMoments', id), 'Removed from the gallery.', 'warning');
  const bulkDeleteGalleryMoments = (ids) =>
    save('/gallery/delete-many', 'POST', { ids }, () => patch('galleryMoments', (list) => list.filter((m) => !ids.includes(m.id))), `Deleted ${ids.length} item${ids.length === 1 ? '' : 's'}.`, 'warning');
  const togglePermanentPreserve = (id) => {
    const m = data.galleryMoments.find((x) => x.id === id);
    if (!m) return;
    const keep = !m.isPermanent;
    return save(`/gallery/${id}`, 'PATCH', { isPermanent: keep, expiresInDays: keep ? null : data.galleryRetentionSettings.retentionDays },
      (r) => upsertIn('galleryMoments', byService)(r.item), keep ? 'Kept for good (never cleared).' : 'Back to the normal keep period.');
  };
  const purgeExpiredMoments = async (days) => {
    const threshold = days || data.galleryRetentionSettings.retentionDays;
    if (!data.galleryMoments.some((m) => !m.isPermanent && getMomentAgeDays(m.serviceDate) > threshold)) {
      showToast('Nothing is older than the keep period.', 'info');
      return 0;
    }
    const res = await save('/gallery/clear-old', 'POST', { days: threshold }, (r) => patch('galleryMoments', (list) => list.filter((m) => !r.ids.includes(m.id))), (r) =>
      `Cleared ${r.ids.length} old item${r.ids.length === 1 ? '' : 's'}.`,
    );
    return res?.ids.length ?? 0;
  };
  const updateRetentionSettings = (s) =>
    save('/gallery-settings', 'PUT', s, (r) => patch('galleryRetentionSettings', () => r.item), 'Keep period updated.');

  return (
    <AppContext.Provider value={{
      // Auth & Role State
      isAuthenticated,
      currentUser,
      currentRole,
      currentRoles,
      logoutWorker,
      ROLES,
      DEPARTMENTS,
      /** True until the first content has arrived from the server. */
      contentLoading: site.isPending || (dash.fetchStatus === 'fetching' && !dash.data),
      contentError: site.isError,

      // Sermons & Short Videos & Downloads
      sermons: data.sermons,
      addSermon,
      updateSermon,
      deleteSermon,
      setSermonStatus,
      shortVideos: data.shortVideos,
      addShortVideo,
      updateShortVideo,
      deleteShortVideo,
      downloadSermon,

      // Public forms
      registerDisciple,
      submitConnectCard,
      registerPartner,
      submitPrayerRequest,

      // Events & Staff
      events: data.events,
      eventRegistrations: data.eventRegistrations,
      addEvent,
      updateEvent,
      setEventStatus,
      deleteEvent,
      registerForEvent,
      addRegistration,
      setCheckedIn,
      removeRegistration,
      staff: data.staff,
      addStaff,
      updateStaff,
      deleteStaff,
      moveStaff,

      // Devotionals & Announcements
      devotionals: data.devotionals,
      addDevotional,
      updateDevotional,
      deleteDevotional,
      announcements: data.announcements,
      /** Current announcements for all workers (incl. workers-only), from the dashboard load. */
      teamNotices: data.teamNotices ?? [],
      addAnnouncement,
      updateAnnouncement,
      deleteAnnouncement,

      // Finances
      finance: data.finance,
      addFinance,
      updateFinance,
      deleteFinance,

      // Homepage highlights & appointments
      featuredEvent: data.featuredEvent,
      updateFeaturedEvent,
      ongoingProgram: data.ongoingProgram,
      updateOngoingProgram,
      promoCards: data.promoCards,
      savePromoCard,
      deletePromoCard,
      appointments: data.appointments,
      bookAppointment,
      updateAppointmentStatus,
      updateAppointment,

      // People to follow up
      prayerRequests: data.prayerRequests,
      newcomers: data.newcomers,
      disciples: data.disciples,
      partners: data.partners,
      updateFollowUp,
      deleteFollowUp,
      /** Workers-only devotionals for every worker's overview. */
      teamDevotionals: data.teamDevotionals,

      // Contact Messages
      contactMessages: data.contactMessages,
      submitContactMessage,
      updateContactMessageStatus,
      deleteContactMessage,

      // Mailbox (contact@ / info@): only the count of unopened emails lives here; the Mailbox page loads the rest
      mailNew: data.mailNew ?? { count: 0, latestFrom: null, latestSubject: null },
      refreshMailNew: () => qc.invalidateQueries({ queryKey: dashKey }),

      // Livestream
      livestream: data.livestream,
      updateLivestream,

      // Service gallery
      galleryMoments: data.galleryMoments,
      galleryRetentionSettings: data.galleryRetentionSettings,
      addGalleryMoment,
      addGalleryMoments,
      updateGalleryMoment,
      deleteGalleryMoment,
      bulkDeleteGalleryMoments,
      togglePermanentPreserve,
      purgeExpiredMoments,
      updateRetentionSettings,

      // Audio & Toasts
      activeAudio,
      setActiveAudio,
      toast,
      showToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

// Typed as `any` until the store is split into typed feature hooks.
export const useApp = () => /** @type {any} */ (useContext(AppContext));
