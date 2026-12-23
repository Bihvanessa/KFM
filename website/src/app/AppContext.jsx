import React, { createContext, useContext, useState } from 'react';
import { useAuth } from '@/app/auth';
import { initialSermons, initialShortVideos } from '@/features/sermons/data/mockSermons';
import { initialEvents } from '@/features/events/data/mockEvents';
import { initialStaff } from '@/features/staff/data/mockStaff';
import { initialDevotionals } from '@/features/devotionals/data/mockDevotionals';
import { initialAnnouncements } from '@/features/announcements/data/mockAnnouncements';
import { initialDonations, donationStats } from '@/features/giving/data/mockDonations';
import { initialWorkers, ROLES, DEPARTMENTS } from '@/features/workers/data/mockUsers';
import { initialLogs } from '@/features/logs/data/mockLogs';
import { initialDisciples } from '@/features/discipleship/data/mockDiscipleship';
import { initialGalleryMoments, getMomentAgeDays, isMomentExpired } from '@/features/gallery/data/mockGallery';
import { initialFeaturedEvent, initialOngoingProgram, initialPromoCards } from '@/features/highlights/data/mockHighlights';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Who is signed in comes from the server (see app/auth.tsx). Nothing here decides access.
  const auth = useAuth();
  const isAuthenticated = auth.status === 'signedIn';
  const currentUser = auth.user;
  const currentRole = auth.user?.role ?? null;

  // Content collections state
  const [sermons, setSermons] = useState(initialSermons);
  const [shortVideos, setShortVideos] = useState(initialShortVideos);
  const [events, setEvents] = useState(initialEvents);
  const [staff, setStaff] = useState(initialStaff);
  const [devotionals, setDevotionals] = useState(initialDevotionals);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [donations, setDonations] = useState(initialDonations);
  const [workers, setWorkers] = useState(initialWorkers);
  const [disciples, setDisciples] = useState(initialDisciples);
  const [visitors, setVisitors] = useState([
    {
      id: 'vis-1',
      name: 'Sophia Nguimah',
      email: 'sophia.n@example.com',
      phone: '+237 674 111 222',
      guestStatus: 'First time visitor',
      prayerRequest: 'Praying for spiritual growth and family peace.',
      submittedAt: '2026-10-28 11:20',
      status: 'Welcomed'
    }
  ]);
  // Sample online registrations (names are placeholders)
  const [eventRegistrations, setEventRegistrations] = useState([
    { id: 'evt-reg-1', eventId: 'event-1', eventTitle: 'Crossover Service', name: 'Paul Mbah', email: 'paul.mbah@example.com', phone: '+237 670 221 845', tickets: 4, registeredAt: '2026-12-20 19:14' },
    { id: 'evt-reg-2', eventId: 'event-1', eventTitle: 'Crossover Service', name: 'Blessing Tchoffo', email: 'blessing.t@example.com', phone: '+237 655 908 112', tickets: 2, registeredAt: '2026-12-21 08:02' },
    { id: 'evt-reg-3', eventId: 'event-1', eventTitle: 'Crossover Service', name: 'Joseph Nana', email: 'jnana@example.com', phone: '+237 677 340 990', tickets: 1, registeredAt: '2026-12-22 13:47' },
    { id: 'evt-reg-4', eventId: 'event-3', eventTitle: 'Church Fellowship Day', name: 'Mary Fon', email: 'mary.fon@example.com', phone: '+237 681 004 512', tickets: 5, registeredAt: '2026-12-19 16:30' }
  ]);
  const [partners, setPartners] = useState([
    {
      id: 'partner-1',
      name: 'Dr. Joseph Ebai',
      email: 'j.ebai@example.com',
      phone: '+237 677 123 456',
      pillar: 'Missions & Charity Partner',
      country: 'Cameroon',
      city: 'Yaounde',
      commitmentNotes: 'Committed to supporting quarterly medical and charity outreaches.',
      status: 'Active Covenant',
      registeredAt: '2026-09-01'
    }
  ]);
  const [logs, setLogs] = useState(initialLogs);
  const [galleryMoments, setGalleryMoments] = useState(initialGalleryMoments);
  const [galleryRetentionSettings, setGalleryRetentionSettings] = useState({
    autoDeleteEnabled: true,
    retentionDays: 30,
    allowPermanentPreserve: true
  });

  // Pastoral Leadership & Ordinations state (from By-Laws Articles III)
  const [ordinations, setOrdinations] = useState([
    {
      id: 'ord-1',
      candidateName: 'Minister Caleb Fongang',
      calling: 'Evangelist & Teacher',
      trainingPeriod: '2 Years KFM Discipleship Institute',
      characterAssessment: 'Approved by Elders Council',
      status: 'Pending Presidential Blessing',
      scheduledDate: 'Annual Convention 2026'
    },
    {
      id: 'ord-2',
      candidateName: 'Sister Beatrice Ashu',
      calling: 'Pastor & Shepherd',
      trainingPeriod: '3 Years Biblical Formation',
      characterAssessment: 'Exemplary Humility & Integrity',
      status: 'In Discernment Review',
      scheduledDate: 'December Assembly 2026'
    }
  ]);

  const [marriages, setMarriages] = useState([
    {
      id: 'mar-1',
      couple: 'Brother Daniel & Sister Ruth',
      counsellingStatus: 'Module 4: Spiritual Unity & Values',
      officiatingMinister: 'Prophet Joseph Munary',
      weddingDate: '2026-11-20',
      civilStatus: 'Civil Registration Verified'
    }
  ]);

  // Pastoral Counseling & Prayer Petitions state
  const [prayerRequests, setPrayerRequests] = useState([
    {
      id: 'req-1',
      name: 'Sister Comfort Enow',
      email: 'comfort@example.com',
      phone: '+237 671 999 888',
      subject: 'Prayer Request',
      message: 'Requesting intercession for healing and divine breakthrough for my mother in hospital.',
      submittedAt: '2026-10-26 10:15',
      status: 'Under Pastoral Intercession'
    },
    {
      id: 'req-2',
      name: 'Brother Roland Ashu',
      email: 'roland@example.com',
      phone: '+237 678 222 333',
      subject: 'Counseling Appointment',
      message: 'Desiring pastoral guidance and prayer concerning career redirection and church ministry commitment.',
      submittedAt: '2026-10-27 08:30',
      status: 'Scheduled with Pastor'
    }
  ]);

  // Contact form messages (FR11) — reviewed by the Secretary
  const [contactMessages, setContactMessages] = useState([
    {
      id: 'msg-1',
      name: 'Grace Tabi',
      email: 'grace.tabi@example.com',
      phone: '+237 677 456 789',
      subject: 'Wedding venue enquiry',
      message: 'Good afternoon, we would like to know whether the church hall can be booked for a wedding reception in February.',
      submittedAt: '2026-10-28 09:40',
      status: 'New'
    },
    {
      id: 'msg-2',
      name: 'Emmanuel Nkwenti',
      email: 'e.nkwenti@example.com',
      phone: '+237 699 112 340',
      subject: 'Service times in January',
      message: 'Hello, I am visiting Yaoundé from Bamenda in January. Please what time does the Sunday service start, and is there an English service?',
      submittedAt: '2026-12-21 18:05',
      status: 'New'
    },
    {
      id: 'msg-3',
      name: 'Florence Ayuk',
      email: 'florence.ayuk@example.com',
      phone: '',
      subject: 'Thank you for the outreach',
      message: 'God bless the church for visiting our orphanage last year. The children still talk about it. We will be happy to welcome you again.',
      submittedAt: '2026-12-18 11:22',
      status: 'Replied'
    }
  ]);

  // Homepage highlights (Media Team)
  const [featuredEvent, setFeaturedEvent] = useState(initialFeaturedEvent);
  const [promoCards, setPromoCards] = useState(initialPromoCards);
  const [ongoingProgram, setOngoingProgram] = useState(initialOngoingProgram);

  // Pastoral appointments booked from the website (Assistant Pastor)
  const [appointments, setAppointments] = useState([
    {
      id: 'apt-1',
      name: 'Daniel Ekane',
      email: 'daniel.ekane@example.com',
      phone: '+237 681 222 444',
      meetWith: 'Senior Pastor',
      reason: 'Marriage counselling',
      preferredDate: '2027-01-05',
      preferredTime: 'Morning (9:00 – 12:00)',
      message: 'My fiancée and I would like to begin pre-marital counselling.',
      submittedAt: '2026-12-18 15:20',
      status: 'Pending'
    },
    {
      id: 'apt-2',
      name: 'Esther Mbuh',
      email: 'esther.mbuh@example.com',
      phone: '+237 653 908 771',
      meetWith: 'Assistant Pastor',
      reason: 'Baby dedication / Baptism',
      preferredDate: '2027-01-10',
      preferredTime: 'Afternoon (14:00 – 17:00)',
      message: 'We would like to dedicate our baby girl in January.',
      submittedAt: '2026-12-22 09:05',
      status: 'Pending'
    },
    {
      id: 'apt-3',
      name: 'Brice Fotso',
      email: 'brice.fotso@example.com',
      phone: '+237 677 120 455',
      meetWith: 'Assistant Pastor',
      reason: 'Membership & new believers',
      preferredDate: '2026-12-28',
      preferredTime: 'Morning (9:00 – 12:00)',
      message: '',
      submittedAt: '2026-12-15 18:40',
      status: 'Confirmed',
      confirmedDate: '2026-12-28',
      confirmedTime: '10:00'
    },
    {
      id: 'apt-4',
      name: 'Linda Ashu',
      email: 'linda.ashu@example.com',
      meetWith: 'Church Office',
      reason: 'Prayer & ministration',
      preferredDate: '2026-12-12',
      preferredTime: 'Morning (9:00 – 12:00)',
      message: '',
      submittedAt: '2026-12-08 11:15',
      status: 'Completed',
      confirmedDate: '2026-12-12',
      confirmedTime: '09:30'
    }
  ]);

  // Livestream state
  const [livestream, setLivestream] = useState({
    title: 'Sunday Main Worship Service Live',
    // No link until the Media Team pastes the church's YouTube stream
    embedUrl: '',
    isLive: false,
    viewers: 1420
  });

  // Audio player state
  const [activeAudio, setActiveAudio] = useState(null); // { title, speaker, audioUrl, isPlaying }

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Activity logger helper
  const logActivity = (action, entity, description, actor) => {
    const actorName = actor ? actor.name : currentUser ? currentUser.name : 'System';
    const actorRole = actor ? actor.role : currentRole || 'Guest';
    const newLog = {
      id: `log-${Date.now()}`,
      user: actorName,
      role: actorRole,
      action,
      entity,
      description,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Download Sermon MP3 Action
  const downloadSermon = (sermon) => {
    showToast(`Downloading "${sermon.title}" (MP3)...`, 'info');
    logActivity('Downloaded Sermon', sermon.title, 'Downloaded full audio message MP3');
    
    // Trigger download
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
    showToast('Signed out.', 'info');
  };

  const approveWorker = (workerId) => {
    setWorkers(prev => prev.map(w => {
      if (w.id === workerId) {
        logActivity('Worker Approved', w.name, `System Admin approved access to ${w.department}`);
        return { ...w, status: 'Active', approvedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) };
      }
      return w;
    }));
    showToast('Worker account approved and activated!');
  };

  const rejectWorker = (workerId) => {
    const worker = workers.find(w => w.id === workerId);
    setWorkers(prev => prev.filter(w => w.id !== workerId));
    if (worker) {
      logActivity('Worker Registration Rejected', worker.name, 'Application was denied');
    }
    showToast('Worker application removed.', 'warning');
  };

  const updateWorkerRole = (workerId, newRole) => {
    setWorkers(prev => prev.map(w => w.id === workerId ? { ...w, role: newRole } : w));
    logActivity('Changed worker role', `Worker ID: ${workerId}`, `Updated role to ${newRole}`);
    showToast('Worker role updated.');
  };

  const toggleWorkerStatus = (workerId) => {
    setWorkers(prev => prev.map(w => {
      if (w.id === workerId) {
        const nextStatus = w.status === 'Active' ? 'Inactive' : 'Active';
        logActivity('Changed worker status', w.name, `Changed account status to ${nextStatus}`);
        return { ...w, status: nextStatus };
      }
      return w;
    }));
    showToast('Worker account status updated.');
  };

  const addWorker = (formData) => {
    const newWorker = {
      id: `worker-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      department: formData.department,
      role: formData.role || 'Department Worker',
      status: 'Active',
      lastLogin: 'Never'
    };
    setWorkers(prev => [...prev, newWorker]);
    logActivity('Added Worker Directly', newWorker.name, `Admin assigned to ${newWorker.department} (${newWorker.role})`);
    showToast(`Worker ${newWorker.name} added successfully!`);
    return newWorker;
  };

  // --- SERMONS & SHORT VIDEOS ACTIONS ---
  const addSermon = (newSermon) => {
    const sermonObj = {
      ...newSermon,
      id: `sermon-${Date.now()}`,
      downloads: 0,
      views: 1,
      status: newSermon.status || 'published'
    };
    setSermons(prev => [sermonObj, ...prev]);
    logActivity('Created sermon', `Sermon: ${sermonObj.title}`, 'Added new sermon to library');
    showToast(
      sermonObj.status === 'pending' ? 'Sermon sent to the Lead Pastor for approval.' : sermonObj.status === 'draft' ? 'Sermon saved as a draft.' : 'Sermon published.',
      'success'
    );
  };

  /** Approval flow: draft → pending (sent by Media) → published (by the Lead Pastor), or back to draft with a note. */
  const setSermonStatus = (id, status, note) => {
    const s = sermons.find(x => x.id === id);
    if (!s) return;
    setSermons(prev => prev.map(x => x.id === id ? { ...x, status, reviewNote: status === 'draft' ? note || '' : undefined } : x));
    const words = {
      pending: ['Sent sermon for approval', 'Sent to the Lead Pastor for approval.'],
      published: ['Approved sermon', 'Sermon approved and published.'],
      draft: ['Returned sermon', note ? 'Sent back to the Media Team with your note.' : 'Moved back to drafts.'],
    }[status];
    logActivity(words[0], s.title, note || `Status: ${status}`);
    showToast(words[1], 'success');
  };

  const updateShortVideo = (id, data) => {
    setShortVideos(prev => prev.map(v => v.id === id ? { ...v, ...data } : v));
    logActivity('Updated Short Video Clip', data.title || `ID: ${id}`, 'Edited clip details');
    showToast('Clip updated.', 'success');
  };

  const updateSermon = (id, updatedData) => {
    setSermons(prev => prev.map(s => s.id === id ? { ...s, ...updatedData } : s));
    logActivity('Updated sermon', `Sermon ID: ${id}`, 'Updated sermon parameters');
    showToast('Sermon updated successfully!');
  };

  const deleteSermon = (id) => {
    setSermons(prev => prev.filter(s => s.id !== id));
    logActivity('Deleted sermon', `Sermon ID: ${id}`, 'Removed sermon from system');
    showToast('Sermon deleted.', 'warning');
  };

  const toggleSermonStatus = (id) => {
    setSermons(prev => prev.map(s => {
      if (s.id === id) {
        const nextStatus = s.status === 'published' ? 'draft' : 'published';
        logActivity(nextStatus === 'published' ? 'Approved sermon' : 'Unpublished sermon', s.title, `Changed status to ${nextStatus}`);
        return { ...s, status: nextStatus };
      }
      return s;
    }));
    showToast('Sermon status updated.');
  };

  const addShortVideo = (clip) => {
    const videoObj = {
      ...clip,
      id: `clip-${Date.now()}`,
      views: '1',
      thumbnail: clip.thumbnail || 'https://images.unsplash.com/photo-1445445290350-18a3b86e0b5b?auto=format&fit=crop&w=600&q=80'
    };
    setShortVideos(prev => [videoObj, ...prev]);
    logActivity('Added Short Video Clip', videoObj.title, 'Linked to full YouTube message');
    showToast('Short video clip added!');
  };

  const deleteShortVideo = (id) => {
    setShortVideos(prev => prev.filter(v => v.id !== id));
    logActivity('Deleted Short Video Clip', `ID: ${id}`, 'Removed from clips archive');
    showToast('Video clip removed.', 'warning');
  };

  // --- EVENTS ACTIONS ---
  const addEvent = (newEvent) => {
    const eventObj = {
      ...newEvent,
      id: `event-${Date.now()}`,
      registeredCount: 0,
      status: newEvent.status || 'published'
    };
    setEvents(prev => [eventObj, ...prev]);
    logActivity('Created event', `Event: ${eventObj.title}`, 'Scheduled new church event');
    showToast(
      eventObj.status === 'pending' ? 'Event sent to the Lead Pastor for approval.' : eventObj.status === 'draft' ? 'Event saved as a draft.' : 'Event published.',
      'success'
    );
  };

  const updateEvent = (id, updatedData) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedData } : e));
    logActivity('Updated event', updatedData.title || `Event ID: ${id}`, 'Changed event details');
    showToast('Event saved.', 'success');
  };

  /** Same approval flow as sermons: draft → pending → published, or back to draft with a note. */
  const setEventStatus = (id, status, note) => {
    const ev = events.find(x => x.id === id);
    if (!ev) return;
    setEvents(prev => prev.map(x => x.id === id ? { ...x, status, reviewNote: status === 'draft' ? note || '' : undefined } : x));
    const words = {
      pending: ['Sent event for approval', 'Sent to the Lead Pastor for approval.'],
      published: ['Approved event', 'Event approved and published.'],
      draft: ['Returned event', note ? 'Sent back to the Secretariat with your note.' : 'Moved back to drafts.'],
    }[status];
    logActivity(words[0], ev.title, note || `Status: ${status}`);
    showToast(words[1], 'success');
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    logActivity('Deleted event', `Event ID: ${id}`, 'Removed event entry');
    showToast('Event deleted.', 'warning');
  };

  const registerForEvent = (eventId, registrationDetails) => {
    const newReg = {
      id: `evt-reg-${Date.now()}`,
      eventId,
      eventTitle: registrationDetails.eventTitle || 'Church Event',
      name: registrationDetails.name,
      email: registrationDetails.email,
      phone: registrationDetails.phone,
      tickets: Number(registrationDetails.tickets) || 1,
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setEventRegistrations(prev => [newReg, ...prev]);
    setEvents(prev => prev.map(e => {
      if (e.id === eventId) {
        return { ...e, registeredCount: e.registeredCount + newReg.tickets };
      }
      return e;
    }));
    logActivity('Event Registration', newReg.eventTitle, `${newReg.name} registered (${newReg.tickets} seat(s))`);
    showToast(`Registered successfully for ${newReg.eventTitle}!`);
    return newReg;
  };

  // --- GUEST CONNECT CARD ACTIONS ---
  const submitConnectCard = (cardData) => {
    const newVisitor = {
      id: `vis-${Date.now()}`,
      name: cardData.name,
      email: cardData.email,
      phone: cardData.phone,
      guestStatus: cardData.guestStatus || 'First time visitor',
      prayerRequest: cardData.prayerRequest || cardData.note || '',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'New Guest'
    };
    setVisitors(prev => [newVisitor, ...prev]);
    if (newVisitor.prayerRequest.trim()) {
      setPrayerRequests(prev => [{
        id: `req-${Date.now()}`,
        name: newVisitor.name,
        email: newVisitor.email,
        phone: newVisitor.phone,
        subject: 'Connect Card Prayer Note',
        message: newVisitor.prayerRequest,
        submittedAt: newVisitor.submittedAt,
        status: 'New Petition'
      }, ...prev]);
    }
    logActivity('New Guest Connect Card', newVisitor.name, `${newVisitor.guestStatus}`);
    showToast('Welcome to KFM! Your Connect Card has been received.', 'success');
    return newVisitor;
  };

  // --- DISCIPLESHIP ACTIONS ---
  const registerDisciple = (discipleData) => {
    const newDisciple = {
      id: `disc-${Date.now()}`,
      name: discipleData.name,
      email: discipleData.email,
      phone: discipleData.phone,
      currentStage: 'Stage 1: Confession & Salvation (Romans 10:9)',
      armInterest: discipleData.armInterest || 'All 4 Arms',
      background: discipleData.background || 'New Believer seeking spiritual growth',
      enrolledDate: new Date().toISOString().replace('T', ' ').substring(0, 10),
      status: 'Active'
    };
    setDisciples(prev => [newDisciple, ...prev]);
    logActivity('Disciple Enrolled', newDisciple.name, 'Enrolled in KFM Discipleship Track');
    showToast(`Welcome to the Discipleship Track, ${newDisciple.name}!`);
    return newDisciple;
  };

  // --- PARTNERSHIP ACTIONS ---
  const registerPartner = (partnerData) => {
    const newPartner = {
      id: `partner-${Date.now()}`,
      name: partnerData.name,
      email: partnerData.email,
      phone: partnerData.phone,
      pillar: partnerData.pillar || 'Intercessory & Prayer Partner',
      country: partnerData.country || 'Cameroon',
      city: partnerData.city || '',
      commitmentNotes: partnerData.commitmentNotes || '',
      status: 'Pending Pastoral Onboarding',
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 10)
    };
    setPartners(prev => [newPartner, ...prev]);
    logActivity('Partnership Intent Registered', newPartner.name, `Pillar: ${newPartner.pillar}`);
    showToast('Covenant Partnership application received. Secretariat will contact you.');
    return newPartner;
  };

  const updatePartnerStatus = (partnerId, newStatus) => {
    setPartners(prev => prev.map(p => p.id === partnerId ? { ...p, status: newStatus } : p));
    logActivity('Updated Covenant Partner', `Partner ID: ${partnerId}`, `Status changed to ${newStatus}`);
    showToast(`Partner status updated to ${newStatus}`);
  };

  const updateDiscipleStage = (discipleId, newStage) => {
    setDisciples(prev => prev.map(d => d.id === discipleId ? { ...d, currentStage: newStage } : d));
    logActivity('Advanced Disciple Stage', `Disciple ID: ${discipleId}`, `Advanced to: ${newStage}`);
    showToast(`Disciple spiritual formation updated to: ${newStage}`);
  };

  // --- PRAYER & COUNSELING PETITIONS ---
  const submitPrayerRequest = (reqData) => {
    const newReq = {
      id: `req-${Date.now()}`,
      ...reqData,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'New Petition'
    };
    setPrayerRequests(prev => [newReq, ...prev]);
    logActivity('Petition Received', newReq.name, `Subject: ${newReq.subject}`);
    showToast('Your petition has been submitted to the Pastoral Office & Watchmen Altar.');
    return newReq;
  };

  const updatePrayerRequestStatus = (id, nextStatus) => {
    setPrayerRequests(prev => prev.map(r => r.id === id ? { ...r, status: nextStatus } : r));
    logActivity('Updated Petition Status', `Petition ID: ${id}`, `Status: ${nextStatus}`);
    showToast(`Petition status updated to: ${nextStatus}`);
  };

  // --- CONTACT MESSAGES (FR11) ---
  const submitContactMessage = (data) => {
    const newMsg = {
      id: `msg-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone || '',
      subject: data.subject,
      message: data.message,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'New'
    };
    setContactMessages(prev => [newMsg, ...prev]);
    logActivity('Contact Message Received', newMsg.name, `Subject: ${newMsg.subject}`);
    return newMsg;
  };

  const updateContactMessageStatus = (id, nextStatus) => {
    setContactMessages(prev => prev.map(m => m.id === id ? { ...m, status: nextStatus } : m));
    // Opening a message marks it read quietly; other changes confirm with a toast
    if (nextStatus === 'Read') return;
    const msg = contactMessages.find(m => m.id === id);
    logActivity('Updated Contact Message', msg ? `${msg.name}: ${msg.subject}` : `Message ID: ${id}`, `Marked as ${nextStatus}`);
    showToast({ Replied: 'Marked as replied.', Archived: 'Message archived.', New: 'Marked as unread.' }[nextStatus] || `Message marked as ${nextStatus}.`, 'success');
  };

  const deleteContactMessage = (id) => {
    setContactMessages(prev => prev.filter(m => m.id !== id));
    logActivity('Deleted Contact Message', `Message ID: ${id}`, 'Removed from inbox');
    showToast('Message deleted.', 'warning');
  };

  // --- LIVESTREAM (FR05) ---
  const updateLivestream = (data) => {
    setLivestream(prev => ({
      ...prev,
      ...data,
      updatedBy: currentUser?.name,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    }));
    if ('isLive' in data) {
      logActivity(data.isLive ? 'Went live' : 'Ended livestream', data.title || livestream.title, data.isLive ? 'Stream shown as LIVE on the website' : 'LIVE sign removed from the website');
      showToast(data.isLive ? 'You are live on the website.' : 'Stream ended on the website.', 'success');
    } else {
      logActivity('Updated Livestream', data.title || 'Livestream', 'Changed the stream title or link');
      showToast('Livestream details saved.', 'success');
    }
  };

  // --- HOMEPAGE HIGHLIGHTS (Media Team) ---
  const stamp = () => new Date().toISOString().replace('T', ' ').substring(0, 16);

  const updateFeaturedEvent = (data) => {
    setFeaturedEvent(prev => ({ ...prev, ...data, updatedBy: currentUser?.name, updatedAt: stamp() }));
    logActivity('Updated Featured Event', data.title || 'Featured event', 'Homepage featured event changed');
    showToast('Featured event updated on the homepage.');
  };

  const updateOngoingProgram = (data) => {
    setOngoingProgram(prev => ({ ...prev, ...data, updatedBy: currentUser?.name, updatedAt: stamp() }));
    logActivity('Updated Ongoing Programme', data.title || 'Ongoing programme', 'Homepage countdown changed');
    showToast('Ongoing programme updated.');
  };

  const savePromoCard = (card) => {
    if (card.id) {
      setPromoCards(prev => prev.map(c => c.id === card.id ? { ...c, ...card } : c));
      logActivity('Updated Promo Card', card.title, 'Homepage card edited');
      showToast('Card updated.');
    } else {
      const newCard = { ...card, id: `promo-${Date.now()}`, order: promoCards.length + 1 };
      setPromoCards(prev => [...prev, newCard]);
      logActivity('Added Promo Card', newCard.title, 'Homepage card added');
      showToast('Card added to the homepage.');
    }
  };

  const deletePromoCard = (id) => {
    setPromoCards(prev => prev.filter(c => c.id !== id));
    logActivity('Deleted Promo Card', `Card ID: ${id}`, 'Removed from homepage');
    showToast('Card removed.', 'warning');
  };

  // --- APPOINTMENTS ---
  const bookAppointment = (data) => {
    const apt = { ...data, id: `apt-${Date.now()}`, submittedAt: stamp(), status: 'Pending' };
    setAppointments(prev => [apt, ...prev]);
    logActivity('Appointment Requested', apt.name, `${apt.reason} with ${apt.meetWith} on ${apt.preferredDate}`);
    return apt;
  };

  const updateAppointmentStatus = (id, status) => updateAppointment(id, { status });

  /** Status changes (confirm with a final day/time, complete, cancel) and private notes. */
  const updateAppointment = (id, data) => {
    const apt = appointments.find(a => a.id === id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
    // The log records who did what, never the private reason or notes
    logActivity('Updated Appointment', apt ? apt.name : `Appointment ID: ${id}`, data.status ? `Marked as ${data.status}` : 'Updated details');
    const msg = {
      Confirmed: 'Appointment confirmed.',
      Completed: 'Marked as done.',
      Cancelled: 'Appointment cancelled.',
      Pending: 'Moved back to requests.',
    }[data.status] || 'Saved.';
    showToast(msg, data.status === 'Cancelled' ? 'warning' : 'success');
  };

  // --- TREASURY & DONATION ACTIONS ---
  const addDonation = (formData) => {
    const newDonation = {
      id: `trx-${Date.now()}`,
      donorName: formData.donorName || 'Congregational Offering',
      donorEmail: formData.donorEmail || 'treasury@kfmchurch.org',
      amount: Number(formData.amount),
      currency: 'XAF',
      purpose: formData.purpose || 'Tithes & General Offering',
      paymentMethod: formData.paymentMethod || 'Bank Transfer / Mobile Money',
      date: formData.date || new Date().toISOString().substring(0, 10),
      status: 'Audited'
    };
    setDonations(prev => [newDonation, ...prev]);
    logActivity('Recorded Treasury Transaction', `${newDonation.amount.toLocaleString()} XAF`, `Recorded ${newDonation.purpose} for ${newDonation.donorName}`);
    showToast(`Recorded ${newDonation.amount.toLocaleString()} XAF under ${newDonation.purpose}`);
    return newDonation;
  };

  // --- STAFF ACTIONS ---
  const addStaff = (newStaff) => {
    const staffObj = {
      ...newStaff,
      id: `staff-${Date.now()}`,
      displayOrder: staff.length + 1,
      isVisible: true
    };
    setStaff(prev => [...prev, staffObj]);
    logActivity('Added staff', `Staff: ${staffObj.name}`, 'Added team profile');
    showToast('Staff member added.');
  };

  const updateStaff = (id, updatedData) => {
    const person = staff.find(st => st.id === id);
    setStaff(prev => prev.map(st => st.id === id ? { ...st, ...updatedData } : st));
    logActivity('Updated staff', person ? person.name : `Staff ID: ${id}`, 'Updated leader info');
    const keys = Object.keys(updatedData);
    showToast(keys.length === 1 && keys[0] === 'isVisible'
      ? (updatedData.isVisible ? 'Now showing on the About page.' : 'Hidden from the About page.')
      : 'Profile saved.');
  };

  /** Swap a profile with its neighbour in the About page order (dir -1 = up, 1 = down). */
  const moveStaff = (id, dir) => {
    setStaff(prev => {
      const list = [...prev].sort((a, b) => a.displayOrder - b.displayOrder);
      const i = list.findIndex(st => st.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return prev;
      [list[i], list[j]] = [list[j], list[i]];
      return list.map((st, n) => ({ ...st, displayOrder: n + 1 }));
    });
  };

  const deleteStaff = (id) => {
    setStaff(prev => prev.filter(st => st.id !== id));
    logActivity('Deleted staff', `Staff ID: ${id}`, 'Removed staff record');
    showToast('Staff member removed.', 'warning');
  };

  // --- DEVOTIONALS ACTIONS ---
  const addDevotional = (newDev) => {
    const devObj = {
      ...newDev,
      id: `dev-${Date.now()}`,
      status: newDev.status || 'published'
    };
    setDevotionals(prev => [devObj, ...prev]);
    logActivity('Created devotional', `Devotional: ${devObj.title}`, devObj.status === 'draft' ? 'Saved as draft' : 'Published');
    const today = new Date().toISOString().substring(0, 10);
    showToast(devObj.status === 'draft' ? 'Draft saved.' : devObj.date > today ? 'Devotional scheduled.' : 'Devotional published.');
  };

  const updateDevotional = (id, data) => {
    const dev = devotionals.find(d => d.id === id);
    setDevotionals(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
    logActivity('Updated devotional', dev ? dev.title : `Devotional ID: ${id}`, data.status ? `Status: ${data.status}` : 'Edited');
    showToast(data.status === 'draft' ? 'Moved to drafts.' : data.status === 'published' && dev?.status === 'draft' ? 'Devotional published.' : 'Devotional saved.');
  };

  const deleteDevotional = (id) => {
    setDevotionals(prev => prev.filter(d => d.id !== id));
    logActivity('Deleted devotional', `Devotional ID: ${id}`, 'Removed devotional post');
    showToast('Devotional removed.', 'warning');
  };

  // --- ANNOUNCEMENTS ACTIONS ---
  const addAnnouncement = (newAnn) => {
    const today = new Date().toISOString().substring(0, 10);
    const annObj = {
      ...newAnn,
      id: `ann-${Date.now()}`,
      startDate: newAnn.startDate || newAnn.date || today,
      endDate: newAnn.endDate || '2026-12-31',
      priority: newAnn.priority || 'High',
      status: 'active'
    };
    setAnnouncements(prev => [annObj, ...prev]);
    logActivity('Created announcement', `Announcement: ${annObj.title}`, 'Published announcement banner');
    showToast('Announcement posted.', 'success');
  };

  const updateAnnouncement = (id, data) => {
    const a = announcements.find(x => x.id === id);
    setAnnouncements(prev => prev.map(x => x.id === id ? { ...x, ...data } : x));
    const onlyVisibility = Object.keys(data).length === 1 && 'status' in data;
    logActivity(onlyVisibility ? (data.status === 'active' ? 'Showed announcement' : 'Hid announcement') : 'Updated announcement', data.title || a?.title || 'Announcement', onlyVisibility ? `Now ${data.status}` : 'Changed the announcement');
    showToast(onlyVisibility ? (data.status === 'active' ? 'Announcement is showing again.' : 'Announcement hidden.') : 'Announcement saved.', 'success');
  };

  const deleteAnnouncement = (id) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    logActivity('Deleted announcement', `Announcement ID: ${id}`, 'Removed announcement banner');
    showToast('Announcement removed.', 'warning');
  };

  // --- MINISTRY GALLERY & SERVICE MOMENTS ACTIONS ---
  const addGalleryMoment = (momentData) => {
    const newMoment = {
      ...momentData,
      id: `moment-${Date.now()}`,
      uploadedBy: currentUser ? `${currentUser.name} (${currentUser.department})` : 'Media Team',
      uploadedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      likesCount: 0,
      viewsCount: 1,
      isPermanent: !!momentData.isPermanent,
      expiresInDays: momentData.isPermanent ? null : (momentData.expiresInDays || galleryRetentionSettings.retentionDays)
    };
    setGalleryMoments(prev => [newMoment, ...prev]);
    logActivity('Added Service Media', newMoment.title, `Uploaded ${newMoment.mediaType} for service on ${newMoment.serviceDate}`);
    showToast(`Service ${newMoment.mediaType === 'video' ? 'video capture' : 'photo'} added to Ministry Gallery!`);
    return newMoment;
  };

  const updateGalleryMoment = (id, updatedData) => {
    setGalleryMoments(prev => prev.map(m => m.id === id ? { ...m, ...updatedData } : m));
    logActivity('Updated Service Media', `ID: ${id}`, 'Modified capture parameters');
    showToast('Media moment details updated.');
  };

  const deleteGalleryMoment = (id) => {
    const item = galleryMoments.find(m => m.id === id);
    setGalleryMoments(prev => prev.filter(m => m.id !== id));
    logActivity('Deleted Service Media', item ? item.title : `ID: ${id}`, 'Removed from ministry gallery');
    showToast('Service moment deleted.', 'warning');
  };

  const bulkDeleteGalleryMoments = (ids) => {
    setGalleryMoments(prev => prev.filter(m => !ids.includes(m.id)));
    logActivity('Bulk Deleted Service Media', `${ids.length} items`, 'Media personnel manual cleanup');
    showToast(`Deleted ${ids.length} service moments.`, 'warning');
  };

  const togglePermanentPreserve = (id) => {
    setGalleryMoments(prev => prev.map(m => {
      if (m.id === id) {
        const nextPermanent = !m.isPermanent;
        logActivity('Changed Media Retention', m.title, nextPermanent ? 'Marked as permanent archive' : 'Restored to regular service retention');
        showToast(nextPermanent ? 'Marked as permanent archive (protected from auto-purge).' : 'Restored to regular service retention.');
        return { ...m, isPermanent: nextPermanent, expiresInDays: nextPermanent ? null : galleryRetentionSettings.retentionDays };
      }
      return m;
    }));
  };

  const purgeExpiredMoments = (daysThreshold) => {
    const threshold = daysThreshold || galleryRetentionSettings.retentionDays;
    const expiredItems = galleryMoments.filter(m => !m.isPermanent && getMomentAgeDays(m.serviceDate) > threshold);
    if (expiredItems.length === 0) {
      showToast('No expired moments found under current retention limit.', 'info');
      return 0;
    }
    setGalleryMoments(prev => prev.filter(m => m.isPermanent || getMomentAgeDays(m.serviceDate) <= threshold));
    logActivity('Auto-Purged Expired Media', `${expiredItems.length} moments older than ${threshold} days`, 'Automated service retention cleanup executed');
    showToast(`Successfully purged ${expiredItems.length} expired service moment(s).`, 'success');
    return expiredItems.length;
  };

  /** Several photos / videos from one service at once (one toast, one log line). */
  const addGalleryMoments = (list) => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const created = list.map((m, i) => ({
      ...m,
      id: `moment-${Date.now()}-${i}`,
      uploadedBy: currentUser ? `${currentUser.name} (${currentUser.department})` : 'Media Team',
      uploadedAt: now,
      likesCount: 0,
      viewsCount: 0,
      isPermanent: !!m.isPermanent,
      expiresInDays: m.isPermanent ? null : galleryRetentionSettings.retentionDays
    }));
    setGalleryMoments(prev => [...created, ...prev]);
    logActivity('Added Service Media', created[0]?.title || 'Gallery', `${created.length} item(s) for the service on ${created[0]?.serviceDate}`);
    showToast(created.length === 1 ? 'Added to the gallery.' : `${created.length} items added to the gallery.`, 'success');
  };

  const updateRetentionSettings = (newSettings) => {
    setGalleryRetentionSettings(prev => ({ ...prev, ...newSettings }));
    logActivity('Updated Retention Policy', `Policy: ${newSettings.retentionDays || galleryRetentionSettings.retentionDays} days`, 'Adjusted gallery auto-cleanup duration');
    showToast('Media retention policy updated.');
  };

  // --- LEAD PASTOR APOSTOLIC ACTIONS ---
  const approveOrdination = (ordId) => {
    setOrdinations(prev => prev.map(o => {
      if (o.id === ordId) {
        logActivity('Ordination Approved', o.candidateName, `Prophet Joseph Munary approved calling: ${o.calling}`);
        return { ...o, status: 'Presidential Blessing Granted' };
      }
      return o;
    }));
    showToast('Ordination candidate approved by Lead Pastor!');
  };

  return (
    <AppContext.Provider value={{
      // Auth & Role State
      isAuthenticated,
      currentUser,
      currentRole,
      logoutWorker,
      approveWorker,
      rejectWorker,
      workers,
      updateWorkerRole,
      toggleWorkerStatus,
      ROLES,
      DEPARTMENTS,

      // Sermons & Short Videos & Downloads
      sermons,
      addSermon,
      updateSermon,
      deleteSermon,
      toggleSermonStatus,
      setSermonStatus,
      shortVideos,
      addShortVideo,
      updateShortVideo,
      deleteShortVideo,
      downloadSermon,

      // Discipleship, Guests & Covenant Partnership
      disciples,
      registerDisciple,
      updateDiscipleStage,
      visitors,
      submitConnectCard,
      partners,
      registerPartner,
      updatePartnerStatus,

      // Lead Pastor Oversight & Pastoral Care
      ordinations,
      approveOrdination,
      marriages,
      prayerRequests,
      submitPrayerRequest,
      updatePrayerRequestStatus,

      // Events & Staff
      events,
      eventRegistrations,
      addEvent,
      updateEvent,
      setEventStatus,
      deleteEvent,
      registerForEvent,
      staff,
      addStaff,
      updateStaff,
      deleteStaff,

      // Devotionals & Announcements
      devotionals,
      addDevotional,
      deleteDevotional,
      announcements,
      addAnnouncement,
      updateAnnouncement,
      deleteAnnouncement,

      // Donations (Preserved for Financial Secretary)
      donations,
      addDonation,
      donationStats,

      // Workers Management
      addWorker,

      // Homepage highlights & appointments
      featuredEvent,
      updateFeaturedEvent,
      ongoingProgram,
      updateOngoingProgram,
      promoCards,
      savePromoCard,
      deletePromoCard,
      appointments,
      bookAppointment,
      updateAppointmentStatus,
      updateAppointment,
      moveStaff,
      updateDevotional,

      // Contact Messages
      contactMessages,
      submitContactMessage,
      updateContactMessageStatus,
      deleteContactMessage,

      // Logs & Livestream
      logs,
      livestream,
      setLivestream,
      updateLivestream,

      // Ministry Gallery & Capturing Moments
      galleryMoments,
      galleryRetentionSettings,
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

// Typed as `any` until this mock store is replaced by typed feature hooks (backend phase).
export const useApp = () => /** @type {any} */ (useContext(AppContext));
