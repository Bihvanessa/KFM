import React, { createContext, useContext, useState } from 'react';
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
  // Workers Authentication & Profile state (Requires login at /login before accessing department workspace)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);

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
  const [eventRegistrations, setEventRegistrations] = useState([]);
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
    }
  ]);

  // Livestream state
  const [livestream, setLivestream] = useState({
    title: 'Sunday Main Worship Service Live',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isLive: true,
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

  // --- WORKER AUTHENTICATION & REGISTRATION ---
  const loginWorker = (email, password) => {
    const inputEmail = email.trim().toLowerCase();
    const worker = workers.find(w => {
      const workerEmail = w.email.toLowerCase();
      if (workerEmail === inputEmail) return true;
      // Allow Senior Pastor to log in with prophet.joseph@kfmchurch.org or aliases
      if (w.role === ROLES.SENIOR_PASTOR) {
        return (
          inputEmail === 'prophet.joseph@kfmchurch.org' ||
          inputEmail === 'pastor.joseph@kfmchurch.org' ||
          inputEmail === 'president@kfmchurch.org'
        );
      }
      return false;
    });
    
    if (!worker) {
      return { success: false, message: 'No registered worker found with this email address.' };
    }

    if (worker.status === 'Pending') {
      return {
        success: false,
        pending: true,
        message: 'Your account registration is currently pending System Admin approval. Once approved, you can access your department dashboard.'
      };
    }

    if (worker.status === 'Inactive') {
      return {
        success: false,
        message: 'This worker account has been deactivated. Please contact church administration.'
      };
    }

    setCurrentUser(worker);
    setCurrentRole(worker.role);
    setIsAuthenticated(true);
    logActivity('Signed in', worker.department, `Logged into ${worker.department} dashboard`, worker);
    showToast(`Welcome back, ${worker.name}! Logged into ${worker.department}.`);
    return { success: true, worker };
  };

  const loginAsDemoRole = (role) => {
    const worker = workers.find(w => w.role === role && w.status === 'Active');
    if (worker) {
      setCurrentUser(worker);
      setCurrentRole(worker.role);
      setIsAuthenticated(true);
      logActivity('Signed in', worker.department, `Preview sign-in as ${role}`, worker);
      showToast(`Logged in as ${worker.name} (${worker.department})`);
      return worker;
    }
    return null;
  };

  const logoutWorker = () => {
    if (currentUser) {
      logActivity('Worker Logout', currentUser.name, 'Signed out of dashboard');
    }
    setCurrentUser(null);
    setCurrentRole(null);
    setIsAuthenticated(false);
    showToast('Signed out successfully.', 'info');
  };

  const registerWorker = (formData) => {
    const existing = workers.find(w => w.email.toLowerCase() === formData.email.trim().toLowerCase());
    if (existing) {
      return { success: false, message: 'A worker account with this email already exists or is pending approval.' };
    }

    const newWorkerRequest = {
      id: `worker-pending-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      department: formData.department,
      role: formData.desiredRole || 'Department Worker',
      status: 'Pending',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: formData.notes || 'Registered through online portal.'
    };

    setWorkers(prev => [newWorkerRequest, ...prev]);
    logActivity('Worker Registration Submitted', formData.name, `Applied for ${formData.department} (${newWorkerRequest.role})`);
    showToast('Application submitted! System Admin approval is required.', 'info');
    return { success: true, worker: newWorkerRequest };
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
    showToast('Sermon published successfully!');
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
    showToast('Event created successfully!');
  };

  const updateEvent = (id, updatedData) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedData } : e));
    logActivity('Updated event', `Event ID: ${id}`, 'Modified event parameters');
    showToast('Event details updated.');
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
    logActivity('Updated Contact Message', `Message ID: ${id}`, `Status: ${nextStatus}`);
    showToast(`Message marked as ${nextStatus}.`);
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
    logActivity('Updated Livestream', data.title || 'Livestream', data.isLive ? 'Stream marked LIVE' : 'Stream marked offline');
    showToast('Livestream details updated.');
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

  const updateAppointmentStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    logActivity('Updated Appointment', `Appointment ID: ${id}`, `Status: ${status}`);
    showToast(`Appointment marked as ${status}.`);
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
    setStaff(prev => prev.map(st => st.id === id ? { ...st, ...updatedData } : st));
    logActivity('Updated staff', `Staff ID: ${id}`, 'Updated leader info');
    showToast('Staff profile updated.');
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
    logActivity('Created devotional', `Devotional: ${devObj.title}`, 'Added devotional post');
    showToast('Devotional published.');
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
    showToast('Announcement posted.');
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
      setIsAuthenticated,
      currentUser,
      currentRole,
      loginWorker,
      loginAsDemoRole,
      logoutWorker,
      registerWorker,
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
      shortVideos,
      addShortVideo,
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
