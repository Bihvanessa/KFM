import React, { useState } from 'react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { contactMessageSchema, fieldErrors } from '@kfm/shared';

// Prayer and counselling requests go to pastoral care; everything else to the Secretary's inbox.
const PASTORAL_SUBJECTS = ['Prayer Request', 'Counseling Appointment'];

export const ContactPage = () => {
  const { showToast, submitPrayerRequest, submitContactMessage } = useApp();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsed = contactMessageSchema.safeParse(formData);
    if (!parsed.success) {
      showToast(Object.values(fieldErrors(parsed.error))[0], 'warning');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      if (PASTORAL_SUBJECTS.includes(parsed.data.subject)) {
        submitPrayerRequest(parsed.data);
      } else {
        submitContactMessage(parsed.data);
        showToast('Thank you! Your message has been sent to the church secretariat.');
      }
      setIsSubmitting(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <Badge variant="primary">GET IN TOUCH</Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Contact & Location
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium">
          Have a prayer request, inquiry, or testimony? Reach out to our church office or visit us in sanctuary.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Contact Form */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
          <h3 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-3">
            Send Us a Message
          </h3>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-slate-800 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="e.g. Samuel Fon"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="samuel@example.com"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="+237 6xx xxx xxx"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-800 mb-1">Subject</label>
                <select
                  value={formData.subject}
                  onChange={e => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Prayer Request">Prayer Request</option>
                  <option value="Testimony">Testimony Sharing</option>
                  <option value="Counseling Appointment">Counseling Appointment</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-800 mb-1">Message Detail</label>
                <textarea
                  rows="4"
                  required
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                  placeholder="Type your message here..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-full bg-blue-700 text-white font-bold text-sm hover:bg-blue-800 shadow-lg transition-transform active:scale-95 touch-target flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined">send</span>
                    Submit Message
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
              <span className="material-symbols-outlined text-4xl text-emerald-600">check_circle</span>
              <h4 className="text-lg font-bold text-emerald-900">Message Received!</h4>
              <p className="text-xs text-emerald-800 font-medium">Our administrative desk will contact you shortly.</p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-full bg-blue-700 text-white text-xs font-bold"
              >
                Send Another Message
              </button>
            </div>
          )}
        </div>

        {/* Location & Map Placeholder */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-3">
              Sanctuary Address & Office Hours
            </h3>

            <div className="space-y-3 text-xs text-slate-800 font-semibold">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-700 text-xl">location_on</span>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase font-bold">Physical Address</p>
                  <p className="text-sm font-bold text-slate-900">KFM Cathedral Sanctuary, Yaounde, Cameroon</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-700 text-xl">call</span>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase font-bold">Phone Lines</p>
                  <p className="text-sm text-slate-900">+237 670 000 000 / +237 699 111 222</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-700 text-xl">mail</span>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase font-bold">Email Address</p>
                  <p className="text-sm text-slate-900">info@kfmchurch.org</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-700 text-xl">schedule</span>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase font-bold">Office Hours</p>
                  <p className="text-sm text-slate-900">Monday – Friday: 08:30 AM – 17:00 PM WAT</p>
                </div>
              </div>
            </div>
          </div>

          {/* Google Maps Placeholder */}
          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-4 h-64 flex flex-col items-center justify-center text-center space-y-2">
            <span className="material-symbols-outlined text-4xl text-blue-700">map</span>
            <p className="text-sm font-bold text-slate-900">Interactive Google Map Location</p>
            <p className="text-xs text-slate-500 font-medium">Yaounde, Cameroon Sanctuary Coordinates</p>
          </div>
        </div>

      </div>

    </div>
  );
};
