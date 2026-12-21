import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventCard } from '../../components/public/EventCard';
import { Modal } from '../../components/common/Modal';

export const EventsPage = () => {
  const { events, registerForEvent } = useApp();
  const [filter, setFilter] = useState('All Events');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', tickets: 1 });
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const publishedEvents = events.filter(e => e.status === 'published');

  // Filter based on tabs: 'All Events', 'Upcoming', 'Past', 'Special'
  const filteredEvents = publishedEvents.filter(event => {
    if (filter === 'All Events') return true;
    if (filter === 'Upcoming') return event.type === 'Upcoming' || !event.type;
    if (filter === 'Past') return event.type === 'Past';
    if (filter === 'Special') return event.type === 'Special' || event.category === 'Special' || event.category === 'Conference';
    return true;
  });

  const handleRegistrationSubmit = (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    registerForEvent(selectedEvent.id, {
      ...regForm,
      eventTitle: selectedEvent.title
    });
    setRegisteredSuccess(true);
    setTimeout(() => {
      setSelectedEvent(null);
      setRegisteredSuccess(false);
      setRegForm({ name: '', email: '', phone: '', tickets: 1 });
    }, 1800);
  };

  const tabs = ['All Events', 'Upcoming', 'Past', 'Special'];

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      
      {/* 1. ELEGANT HERO HEADER (Clean, No Overlap Interference) */}
      <section className="bg-gradient-to-b from-kfm-navy via-kfm-navy-mid to-blue-900 text-white pt-8 sm:pt-12 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 rounded-b-3xl shadow-xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 via-transparent to-black/40 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 text-center sm:text-left space-y-3">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-black uppercase tracking-widest text-sky-400">
            <span className="material-symbols-outlined text-base">church</span>
            <span>Kingdom Fellowship Ministries • Events Calendar</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white font-serif">
            Our Events
          </h1>

          <p className="text-xs sm:text-base text-slate-300 max-w-2xl font-medium leading-relaxed">
            Be part of what God is doing. Join us for inspiring services, fellowship, and life-changing events.
          </p>
        </div>
      </section>

      {/* 2. MAIN CONTENT CONTAINER (Spaced Cleanly Below Header) */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-5 sm:mt-6 space-y-6">
        
        {/* Filter Pills with clean breathing room & touch scrolling */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar py-1">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all shadow-sm active:scale-95 touch-target ${
                filter === tab
                  ? 'bg-blue-700 text-white shadow-md ring-2 ring-blue-600/25'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Events List */}
        <div className="space-y-4">
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-sm space-y-3">
              <span className="material-symbols-outlined text-4xl text-slate-400">event_busy</span>
              <h3 className="font-black text-slate-800 text-base">No events in this category</h3>
              <p className="text-xs text-slate-500">Please check back soon or view "All Events".</p>
              <button
                onClick={() => setFilter('All Events')}
                className="px-4 py-2 rounded-full bg-blue-700 text-white font-bold text-xs"
              >
                View All Events
              </button>
            </div>
          ) : (
            filteredEvents.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onRegisterClick={(evt) => setSelectedEvent(evt)}
              />
            ))
          )}
        </div>

      </main>

      {/* 3. EVENT REGISTRATION MODAL (Fully Mobile Scrollable) */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={`Register: ${selectedEvent?.title}`}
      >
        {registeredSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <h4 className="text-lg font-black text-slate-900">Registration Confirmed!</h4>
            <p className="text-xs text-slate-600 font-medium max-w-xs mx-auto">
              We look forward to fellowshipping with you at <strong>{selectedEvent?.title}</strong>. A confirmation has been logged.
            </p>
          </div>
        ) : (
          <form onSubmit={handleRegistrationSubmit} className="space-y-4 text-xs font-semibold pb-8">
            <div className="p-3 bg-blue-50/70 rounded-2xl border border-blue-100 flex items-center gap-3">
              <span className="material-symbols-outlined text-blue-700 text-xl">event</span>
              <div className="min-w-0">
                <p className="font-black text-slate-900 text-xs truncate">{selectedEvent?.title}</p>
                <p className="text-[11px] text-slate-600 font-medium">
                  {selectedEvent?.date} • {selectedEvent?.time} ({selectedEvent?.location})
                </p>
              </div>
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Full Name</label>
              <input
                type="text"
                required
                value={regForm.name}
                onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base focus:ring-2 focus:ring-blue-700 outline-none font-medium"
                placeholder="e.g. Marie Claire"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Email Address</label>
              <input
                type="email"
                required
                value={regForm.email}
                onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base focus:ring-2 focus:ring-blue-700 outline-none font-medium"
                placeholder="marie@example.com"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Phone Number (WhatsApp)</label>
              <input
                type="tel"
                required
                value={regForm.phone}
                onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base focus:ring-2 focus:ring-blue-700 outline-none font-medium"
                placeholder="+237 6xx xxx xxx"
              />
            </div>

            <div>
              <label className="block text-slate-800 mb-1.5 font-bold">Number of Attendees / Seats</label>
              <input
                type="number"
                min="1"
                max="10"
                value={regForm.tickets}
                onChange={e => setRegForm({ ...regForm, tickets: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base focus:ring-2 focus:ring-blue-700 outline-none font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 mt-2 touch-target"
            >
              <span className="material-symbols-outlined text-base">check</span>
              Confirm Event Registration
            </button>
          </form>
        )}
      </Modal>

    </div>
  );
};
