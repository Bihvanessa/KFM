import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '@/app/AppContext';
import logoImg from '@/assets/logo.jpeg';
import { DEPARTMENTS, ROLES } from '@/features/workers/data/mockUsers';

export const LoginPage = () => {
  const { loginWorker, loginAsDemoRole, registerWorker, isAuthenticated } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'

  // Login Form State
  const [email, setEmail] = useState('admin@kfmchurch.org');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [pendingWarning, setPendingWarning] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Registration Form State
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: DEPARTMENTS.MEDIA,
    desiredRole: 'Department Worker',
    notes: ''
  });
  const [regSuccess, setRegSuccess] = useState(false);
  const [registeredData, setRegisteredData] = useState(null);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    setPendingWarning('');
    setIsLoading(true);

    setTimeout(() => {
      const res = loginWorker(email, password);
      setIsLoading(false);

      if (res.success) {
        navigate('/dashboard');
      } else if (res.pending) {
        setPendingWarning(res.message);
      } else {
        setLoginError(res.message);
      }
    }, 600);
  };

  const handleDemoLogin = (role) => {
    const worker = loginAsDemoRole(role);
    if (worker) {
      navigate('/dashboard');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const res = registerWorker(regForm);
    if (res.success) {
      setRegisteredData(res.worker);
      setRegSuccess(true);
      setRegForm({
        name: '',
        email: '',
        phone: '',
        department: DEPARTMENTS.MEDIA,
        desiredRole: 'Department Worker',
        notes: ''
      });
    } else {
      setLoginError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-red-50/25 flex flex-col justify-center py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Header Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="flex justify-center">
          <Link to="/" className="group inline-flex flex-col items-center">
            <div className="relative p-2 rounded-2xl bg-white shadow-xl shadow-blue-900/10 border border-slate-200/90 group-hover:border-blue-500 group-hover:shadow-2xl transition-all">
              <img
                src={logoImg}
                alt="KFM Ministry Logo"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain"
              />
              <div className="absolute -bottom-2 inset-x-0 flex justify-center">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-600 to-blue-600 text-white text-[9px] font-black uppercase tracking-wider shadow">
                  KFM Global
                </span>
              </div>
            </div>
          </Link>
        </div>
        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight pt-1">Workers Zone Portal</h2>
        <p className="text-xs sm:text-sm text-blue-700 font-black uppercase tracking-widest">
          Kingdom Fellowship Ministry Global
        </p>
        <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-sm mx-auto">
          Authorized ministry leaders & departmental workers access
        </p>
      </div>

      <div className="mt-5 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-9 shadow-xl sm:shadow-2xl space-y-5 sm:space-y-6">
          
          {/* Tabs: Sign In vs Create Worker Account */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setLoginError(''); setPendingWarning(''); setRegSuccess(false); }}
              className={`py-3 rounded-xl font-black text-sm transition-all ${
                activeTab === 'login'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Worker Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setLoginError(''); setPendingWarning(''); }}
              className={`py-3 rounded-xl font-black text-sm transition-all ${
                activeTab === 'register'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* TAB 1: LOGIN FORM */}
          {activeTab === 'login' && (
            <div className="space-y-6">
              
              {/* Errors & Pending Alerts */}
              {loginError && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-2xl text-sm font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg text-red-600">error</span>
                  <span>{loginError}</span>
                </div>
              )}

              {pendingWarning && (
                <div className="p-4 bg-amber-50 text-amber-900 border border-amber-300 rounded-2xl text-sm font-semibold space-y-2">
                  <div className="flex items-center gap-2 font-black text-amber-900 text-sm">
                    <span className="material-symbols-outlined text-lg text-amber-600">hourglass_top</span>
                    Pending Administrator Approval
                  </div>
                  <p className="leading-relaxed text-amber-950 text-xs sm:text-sm">
                    {pendingWarning}
                  </p>
                  <p className="text-xs text-amber-900 italic">
                    💡 Prototype tip: You can log in as <strong>System Admin</strong> below to approve this worker application.
                  </p>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm font-semibold">
                <div>
                  <label className="block text-slate-800 mb-1.5 font-bold">Worker Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                    placeholder="worker@kfmchurch.org"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-slate-800 font-bold">Password</label>
                    <span className="text-xs text-slate-500 font-medium">Any demo password works</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-base font-medium outline-none focus:ring-2 focus:ring-blue-700"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-900"
                    >
                      <span className="material-symbols-outlined text-xl">{showPassword ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 rounded-full bg-blue-700 text-white font-black text-base hover:bg-blue-800 shadow-lg transition-transform active:scale-95 touch-target flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
                  ) : (
                    'Enter Department Dashboard'
                  )}
                </button>
              </form>

              {/* DEMO DEPARTMENT DIRECT ACCESS BUTTONS */}
              <div className="pt-5 border-t border-slate-200 space-y-3">
                <p className="text-xs font-black text-slate-600 uppercase tracking-wider text-center">
                  ⚡ 1-Click Fast Logins (Department Workspaces)
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {/* MAIN PASTOR / LEAD PASTOR DIRECT LOGIN */}
                  <button
                    onClick={() => handleDemoLogin(ROLES.SENIOR_PASTOR)}
                    className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-red-50/70 hover:from-blue-100/80 hover:to-red-50 text-slate-900 text-sm font-black transition-all flex items-center justify-between border-2 border-blue-600/70 shadow-sm"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-xl">👑</span>
                      <span className="text-left">
                        <strong className="block text-slate-900 text-sm">Prophet Joseph Munary</strong>
                        <span className="text-xs text-blue-700 font-black uppercase">Office of the President & Lead Pastor</span>
                      </span>
                    </span>
                    <span className="text-xs text-white font-black bg-red-600 px-3 py-1.5 rounded-xl shadow-xs">
                      Pastor Login →
                    </span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin(ROLES.MEDIA)}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold transition-all flex items-center justify-between border border-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-red-600">smart_display</span>
                      Media & Tech Department
                    </span>
                    <span className="text-xs text-blue-700 font-black">Log In →</span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin(ROLES.SECRETARY)}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold transition-all flex items-center justify-between border border-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-blue-600">event_note</span>
                      Secretariat & Records
                    </span>
                    <span className="text-xs text-blue-700 font-black">Log In →</span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin(ROLES.INTERCESSION)}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold transition-all flex items-center justify-between border border-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-blue-700">record_voice_over</span>
                      Watchmen & Intercession (Prayer Altar)
                    </span>
                    <span className="text-xs text-blue-700 font-black">Log In →</span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin(ROLES.ASSISTANT_PASTOR)}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold transition-all flex items-center justify-between border border-slate-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-emerald-600">school</span>
                      Pastoral & Discipleship Directorate
                    </span>
                    <span className="text-xs text-blue-700 font-black">Log In →</span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin(ROLES.SYSTEM_ADMIN)}
                    className="w-full py-2.5 px-3.5 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs sm:text-sm font-black transition-all flex items-center justify-between border border-blue-200"
                  >
                    <span className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-blue-700">admin_panel_settings</span>
                      System Administrator (Approve Workers)
                    </span>
                    <span className="text-xs text-blue-800 font-black">Log In →</span>
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: REGISTER WORKER ACCOUNT FORM */}
          {activeTab === 'register' && (
            <div className="space-y-4">
              
              {regSuccess ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-3xl text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow">
                    <span className="material-symbols-outlined text-2xl">how_to_reg</span>
                  </div>
                  <h3 className="text-base font-black text-emerald-900">Application Submitted!</h3>
                  <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                    Account for <strong>{registeredData?.name}</strong> has been registered under <strong>{registeredData?.department}</strong>.
                  </p>
                  <div className="p-3 bg-white rounded-2xl border border-emerald-200 text-left text-xs space-y-1">
                    <p className="text-slate-500 font-bold">Status: <span className="text-amber-600 font-black">Pending Admin Approval</span></p>
                    <p className="text-slate-500 font-bold">Department: <span className="text-slate-900">{registeredData?.department}</span></p>
                    <p className="text-slate-500 font-bold">Assigned Role: <span className="text-slate-900">{registeredData?.role}</span></p>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium pt-1">
                    To test approval, switch to the <strong>Worker Sign In</strong> tab, log in as <strong>System Admin</strong>, and approve this worker in the Worker Management section.
                  </p>
                  <button
                    onClick={() => { setActiveTab('login'); setEmail(registeredData?.email || ''); setRegSuccess(false); }}
                    className="w-full py-2.5 rounded-xl bg-blue-700 text-white font-bold text-xs hover:bg-blue-800 shadow"
                  >
                    Proceed to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs font-semibold">
                  <p className="text-xs text-slate-600 font-medium">
                    Register as an official worker of Kingdom Fellowship Ministry Global. All new worker registrations require System Admin authorization.
                  </p>

                  <div>
                    <label className="block text-slate-800 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={regForm.name}
                      onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                      placeholder="e.g. Marie Ebong"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 mb-1">Worker Email Address</label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                      placeholder="marie@kfmchurch.org"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 mb-1">Phone Number (WhatsApp)</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                      placeholder="+237 6xx xxx xxx"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 mb-1">Ministry Department (Organigramme)</label>
                    <select
                      value={regForm.department}
                      onChange={e => setRegForm({ ...regForm, department: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      {Object.values(DEPARTMENTS).filter(d => d !== DEPARTMENTS.ADMIN).map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-800 mb-1">Requested Capacity / Role</label>
                    <select
                      value={regForm.desiredRole}
                      onChange={e => setRegForm({ ...regForm, desiredRole: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      <option value="Department Worker">Department Worker</option>
                      <option value="Assistant Leader">Assistant Department Leader</option>
                      <option value="Department Leader">Department Leader</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-800 mb-1">Service Experience & Notes</label>
                    <textarea
                      rows="2"
                      value={regForm.notes}
                      onChange={e => setRegForm({ ...regForm, notes: e.target.value })}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-700"
                      placeholder="Brief details of your calling or experience in this department..."
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm shadow-lg transition-transform active:scale-95 touch-target"
                  >
                    Submit Worker Registration
                  </button>
                </form>
              )}

            </div>
          )}

        </div>

        {/* Return to website */}
        <div className="text-center mt-6">
          <Link to="/" className="text-xs font-bold text-slate-600 hover:text-blue-700 flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Return to Public Website
          </Link>
        </div>

      </div>

    </div>
  );
};
