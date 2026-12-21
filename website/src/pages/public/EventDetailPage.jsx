import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const EventDetailPage = () => {
  const { id } = useParams();
  const { events, registerForEvent } = useApp();

  const event = events.find(e => e.id === id) || events[0];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [regForm, setRegForm] = useState({ name: '', email: '', phone: '', tickets: 1 });

  const dateObj = new Date(event.date);
  const month = dateObj.toLocaleString('default', { month: 'long' });
  const day = dateObj.getDate();
  const year = dateObj.getFullYear();

  const handleRegistrationSubmit = (e) => {
    e.preventDefault();
    registerForEvent(event.id, {
      ...regForm,
      eventTitle: event.title
    });
    setIsModalOpen(false);
    setRegForm({ name: '', email: '', phone: '', tickets: 1 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/events" className="hover:text-primary">Events</Link>
        <span>/</span>
        <span className="text-on-surface truncate max-w-xs">{event.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Main Event Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Banner Graphic */}
          <div className="relative aspect-video rounded-3xl overflow-hidden shadow-xl bg-black">
            <img src={event.banner} alt={event.title} className="w-full h-full object-cover opacity-90" />
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge variant={event.isOnline ? 'secondary' : 'default'} className="backdrop-blur-md">
                {event.isOnline ? '🌐 Online Event' : '🏛 In Sanctuary'}
              </Badge>
              <Badge variant="primary">{event.category}</Badge>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black text-on-surface leading-tight">
              {event.title}
            </h1>
          </div>

          {/* Description */}
          <div className="bg-surface-container-lowest border border-surface-container-high rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-xl font-bold text-on-surface border-b border-surface-container-high pb-3">
              Event Overview & Schedule
            </h3>
            <p className="text-sm text-on-surface leading-relaxed">{event.description}</p>
            
            {event.isOnline && event.meetingLink && (
              <div className="p-4 bg-secondary-fixed/40 border border-secondary-container rounded-2xl space-y-1">
                <p className="text-xs font-bold text-secondary">Virtual Broadcast Link:</p>
                <a href={event.meetingLink} target="_blank" rel="noreferrer" className="text-xs font-semibold text-primary underline truncate block">
                  {event.meetingLink}
                </a>
              </div>
            )}
          </div>

        </div>

        {/* Sidebar Info & Action */}
        <div className="space-y-6">
          <div className="bg-surface-container-lowest border border-surface-container-high rounded-3xl p-6 space-y-6 shadow-md">
            
            {/* Big Date Badge */}
            <div className="bg-surface-container-high rounded-2xl p-6 text-center space-y-1 border border-outline-variant/30">
              <span className="text-xs font-black uppercase text-primary tracking-widest">{month}</span>
              <p className="text-5xl font-black text-on-surface">{day}</p>
              <span className="text-xs font-semibold text-on-surface-variant">{year}</span>
            </div>

            <div className="space-y-3 text-xs text-on-surface font-semibold">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-xl">schedule</span>
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase font-bold">Time</p>
                  <p className="text-sm">{event.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-xl">location_on</span>
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase font-bold">Location</p>
                  <p className="text-sm">{event.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-xl">group</span>
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase font-bold">Capacity</p>
                  <p className="text-sm">{event.registeredCount} / {event.maxCapacity} Registered</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full py-4 rounded-full bg-primary text-white font-extrabold text-base hover:bg-primary-hover shadow-lg transition-transform active:scale-95 touch-target"
            >
              Register for this Event
            </button>
          </div>
        </div>

      </div>

      {/* Registration Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Register for ${event.title}`}
      >
        <form onSubmit={handleRegistrationSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Full Name</label>
            <input
              type="text"
              required
              value={regForm.name}
              onChange={e => setRegForm({ ...regForm, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low text-sm focus:ring-2 focus:ring-primary outline-none"
              placeholder="e.g. Marie Claire"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Email Address</label>
            <input
              type="email"
              required
              value={regForm.email}
              onChange={e => setRegForm({ ...regForm, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low text-sm focus:ring-2 focus:ring-primary outline-none"
              placeholder="marie@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Phone Number (WhatsApp)</label>
            <input
              type="tel"
              required
              value={regForm.phone}
              onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low text-sm focus:ring-2 focus:ring-primary outline-none"
              placeholder="+237 6xx xxx xxx"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Number of Attendees</label>
            <select
              value={regForm.tickets}
              onChange={e => setRegForm({ ...regForm, tickets: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low text-sm focus:ring-2 focus:ring-primary outline-none"
            >
              {[1, 2, 3, 4, 5].map(num => (
                <option key={num} value={num}>{num} Person(s)</option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="w-1/2 py-2.5 rounded-xl bg-surface-container-high text-on-surface font-bold text-sm hover:bg-surface-container-highest"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-1/2 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-hover shadow"
            >
              Confirm Registration
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};
