import React, { useState } from 'react';
import { 
  User, Calendar, FileText, Bell, Settings, Lock, Activity, Users, Plus, 
  TrendingUp, Check, X, ShieldAlert, FileMinus, Award, Clock, DollarSign,
  Briefcase, Filter, ChevronRight, Eye, Shield, Edit2, AlertCircle, Heart, Sparkles,
  Printer, UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Appointment, Prescription, Doctor, Service } from '../types';
import { doctors } from '../data/doctors';
import { services } from '../data/services';

interface PortalProps {
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  appointments: Appointment[];
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
}

export default function Portal({
  currentUser,
  setCurrentUser,
  appointments,
  setAppointments,
}: PortalProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [googleLoginOpen, setGoogleLoginOpen] = useState(false);
  
  // Tab within portals
  const [activePortalTab, setActivePortalTab] = useState('dashboard');
  
  // Selection or writing state for clinical consultation notes / prescriptions
  const [selectedAptForNotes, setSelectedAptForNotes] = useState<Appointment | null>(null);
  const [consultNotesText, setConsultNotesText] = useState('');
  const [consultAge, setConsultAge] = useState('');
  const [consultDisease, setConsultDisease] = useState('');
  const [consultDiet, setConsultDiet] = useState('');
  
  // Active Appointment for print layout modal
  const [printAppointment, setPrintAppointment] = useState<Appointment | null>(null);
  
  // Prescription creation state
  const [prescriptionMeds, setPrescriptionMeds] = useState<{name: string, dosage: string, frequency: string, duration: string}[]>(
    [{ name: '', dosage: '', frequency: '', duration: '' }]
  );
  const [prescriptionInstructions, setPrescriptionInstructions] = useState('');

  // Receptionist Booking Form state
  const [receptionPatientName, setReceptionPatientName] = useState('');
  const [receptionPatientPhone, setReceptionPatientPhone] = useState('');
  const [receptionPatientEmail, setReceptionPatientEmail] = useState('');
  const [receptionDoctorId, setReceptionDoctorId] = useState(doctors[0]?.id || '');
  const [receptionService, setReceptionService] = useState(services[0]?.name || '');
  const [receptionDate, setReceptionDate] = useState(new Date().toISOString().split('T')[0]);
  const [receptionTime, setReceptionTime] = useState('10:00 AM');
  const [receptionSymptoms, setReceptionSymptoms] = useState('');
  const [receptionRecentBooked, setReceptionRecentBooked] = useState<Appointment | null>(null);
  const [receptionistActiveSubTab, setReceptionistActiveSubTab] = useState('walkins');
  const [adminActiveSubTab, setAdminActiveSubTab] = useState('all');

  // Handle Logins
  const triggerDemoLogin = (role: 'patient' | 'doctor' | 'admin' | 'receptionist', docId?: string) => {
    if (role === 'patient') {
      setCurrentUser({
        id: 'pat-101',
        name: 'Zain Khan',
        email: 'zain.khan@gmail.com',
        role: 'patient',
        phone: '03001122334',
        gender: 'Male',
        dob: '1994-08-12',
        bloodGroup: 'B+'
      });
    } else if (role === 'doctor') {
      const selectedDoc = doctors.find(d => d.id === docId) || doctors[0];
      const nameOnly = selectedDoc.name.split('/')[0].trim();
      const cleanEmail = `${selectedDoc.id.replace('doc-', '')}@medicare.com`;
      setCurrentUser({
        id: selectedDoc.id,
        name: nameOnly,
        email: cleanEmail,
        role: 'doctor',
        phone: '03002416897',
      });
    } else if (role === 'admin') {
      setCurrentUser({
        id: 'admin-master',
        name: 'Sajid Mahmood (Admin)',
        email: 'admin@medicare.com',
        role: 'admin',
      });
    } else if (role === 'receptionist') {
      setCurrentUser({
        id: 'reception-clerk',
        name: 'Sadia Malik (Receptionist)',
        email: 'receptionist@medicare.com',
        role: 'receptionist',
      });
    }
    setActivePortalTab('dashboard');
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const emailLower = loginEmail.toLowerCase();
    if (emailLower.includes('admin')) {
      setCurrentUser({
        id: 'admin-master',
        name: 'Sajid Mahmood (Admin)',
        email: emailLower,
        role: 'admin',
      });
    } else if (emailLower.includes('reception')) {
      setCurrentUser({
        id: 'reception-clerk',
        name: 'Sadia Malik (Receptionist)',
        email: emailLower,
        role: 'receptionist',
      });
    } else {
      // Check if it's a doctor email, e.g. faisal@medicare.com, aisha@medicare.com, sarah@medicare.com, zainab@medicare.com or containing doctor keyword
      const matchedDoctor = doctors.find(doc => {
        const key = doc.id.replace('doc-', '').toLowerCase();
        return emailLower.includes(key);
      });

      if (matchedDoctor || emailLower.includes('doctor')) {
        const doc = matchedDoctor || doctors[0];
        const nameOnly = doc.name.split('/')[0].trim();
        setCurrentUser({
          id: doc.id,
          name: nameOnly,
          email: emailLower,
          role: 'doctor',
          phone: '03002416897',
        });
      } else {
        const namePrefix = loginEmail.split('@')[0];
        const displayName = namePrefix ? (namePrefix.charAt(0).toUpperCase() + namePrefix.slice(1)) : 'Zain Khan';
        setCurrentUser({
          id: `pat-${Date.now()}`,
          name: displayName,
          email: emailLower,
          role: 'patient',
          phone: '03001122334',
          gender: 'Male',
          dob: '1994-08-12',
          bloodGroup: 'B+'
        });
      }
    }
    setActivePortalTab('dashboard');
  };

  // Appointment action handlers (for admin and doctors)
  const handleUpdateStatus = (id: string, newStatus: 'confirmed' | 'completed' | 'cancelled') => {
    setAppointments(prev => prev.map(apt => {
      if (apt.id === id) {
        return { ...apt, status: newStatus };
      }
      return apt;
    }));
  };

  // Submit Doctor consultation note & E-Prescription
  const handleSaveConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAptForNotes) return;

    const issuedPrescription: Prescription = {
      id: `rx-${Math.random().toString(36).substring(2, 9)}`,
      appointmentId: selectedAptForNotes.id,
      patientName: selectedAptForNotes.patientName,
      doctorName: currentUser?.name || 'Dr. Faisal Khan',
      date: new Date().toLocaleDateString(),
      medications: prescriptionMeds.filter(med => med.name !== ''),
      instructions: prescriptionInstructions,
      patientAge: consultAge || 'Not Specified',
      disease: consultDisease || 'General Checkup',
      diet: consultDiet || 'Normal diet'
    };

    setAppointments(prev => prev.map(apt => {
      if (apt.id === selectedAptForNotes.id) {
        return {
          ...apt,
          status: 'completed',
          consultationNotes: consultNotesText,
          prescription: issuedPrescription,
          patientAge: consultAge || 'Not Specified',
          disease: consultDisease || 'General Checkup',
          diet: consultDiet || 'Normal diet'
        };
      }
      return apt;
    }));

    setSelectedAptForNotes(null);
    setConsultNotesText('');
    setConsultAge('');
    setConsultDisease('');
    setConsultDiet('');
    setPrescriptionMeds([{ name: '', dosage: '', frequency: '', duration: '' }]);
    setPrescriptionInstructions('');
  };

  const handleAddMedRow = () => {
    setPrescriptionMeds(prev => [...prev, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleReceptionBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receptionPatientName) return;

    const selectedDoc = doctors.find(d => d.id === receptionDoctorId);
    const doctorName = selectedDoc ? selectedDoc.name : 'Dr. Faisal Khan';

    const newApt: Appointment = {
      id: `APT-M-${Math.floor(1000 + Math.random() * 9000)}`,
      doctorId: receptionDoctorId,
      doctorName: doctorName,
      patientName: receptionPatientName,
      patientPhone: receptionPatientPhone,
      patientEmail: receptionPatientEmail || `walkin-${Date.now()}@medicare.com`,
      service: receptionService,
      date: receptionDate,
      time: receptionTime,
      status: 'confirmed', // Reception bookings are confirmed on-premise
      symptoms: receptionSymptoms,
      isManualPatient: true
    };

    setAppointments(prev => [newApt, ...prev]);
    setReceptionRecentBooked(newApt);

    // Reset fields
    setReceptionPatientName('');
    setReceptionPatientPhone('');
    setReceptionPatientEmail('');
    setReceptionSymptoms('');
  };

  // Filter appointments according to user role
  const userAppointments = appointments.filter(apt => {
    if (!currentUser) return false;
    if (currentUser.role === 'patient') return apt.patientEmail === currentUser.email;
    if (currentUser.role === 'doctor') return apt.doctorId === currentUser.id;
    return true; // Admin and Receptionist see everything
  });

  // Analytics Calculations (for admin)
  const totalBookingsCount = appointments.length;
  const pendingBookingsCount = appointments.filter(a => a.status === 'pending').length;
  const confirmedBookingsCount = appointments.filter(a => a.status === 'confirmed').length;
  const completedBookingsCount = appointments.filter(a => a.status === 'completed').length;

  return (
    <div className="min-h-[500px]" id="portal-root">
      
      {/* 1. NOT LOGGED IN SCREEN */}
      {!currentUser && (
        <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn" id="login-container-root">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left/Main Column: Login Form */}
            <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col justify-between" id="login-card">
              <div className="bg-blue-600 px-6 py-8 text-center text-white relative shrink-0">
                <div className="absolute top-[-50%] left-[-20%] w-72 h-72 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
                <Activity className="w-12 h-12 mx-auto animate-pulse mb-3" />
                <h3 className="font-sans font-extrabold text-2xl tracking-tight">Clinical Portal / ہیلتھ پورٹل</h3>
                <p className="text-xs text-blue-100/80 mt-1 font-sans">Khan MediCare Unified Clinical & Patient Desk / خان میڈیکیئر پیشنٹ ڈیسک</p>
              </div>

              <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
                <form onSubmit={handleCustomLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">Email Address / ای میل پتہ</label>
                    <input
                      type="email"
                      required
                      placeholder="patient@gmail.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">Password / پاس ورڈ</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-sans font-bold text-sm hover:bg-blue-700 transition-colors shadow-md cursor-pointer"
                    id="btn-login-submit"
                  >
                    Log In / لاگ ان کریں
                  </button>
                </form>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-gray-100"></div>
                  <span className="flex-shrink mx-4 text-xs font-bold uppercase tracking-widest text-gray-400 font-sans">Or / یا</span>
                  <div className="flex-grow border-t border-gray-100"></div>
                </div>

                <button
                  type="button"
                  onClick={() => setGoogleLoginOpen(true)}
                  className="w-full py-3 border border-gray-200 hover:border-blue-500 hover:bg-gray-50 text-gray-700 bg-white rounded-xl font-sans font-bold text-sm transition-all shadow-2xs flex items-center justify-center space-x-2.5 cursor-pointer"
                  id="btn-google-login"
                >
                  <span className="font-sans font-black text-base tracking-normal">
                    <span className="text-blue-500">G</span>
                    <span className="text-red-500">o</span>
                    <span className="text-amber-500">o</span>
                    <span className="text-blue-500">g</span>
                    <span className="text-emerald-500">l</span>
                    <span className="text-red-500">e</span>
                  </span>
                  <span className="font-sans">Sign in with Google / گوگل سے لاگ ان</span>
                </button>

                {/* Helper credentials tips */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-[11px] leading-relaxed text-gray-500 space-y-2">
                  <p className="font-bold text-gray-700 flex items-center gap-1 font-sans">
                    <Lock className="w-3 h-3 text-blue-500" />
                    <span>Manual Login Credentials / دستی لاگ ان معلومات:</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                    <div className="bg-white p-2.5 rounded-xl border border-gray-150/80">
                      <p className="font-bold text-gray-800">Receptionist Access</p>
                      <code className="text-blue-600 font-bold">receptionist@medicare.com</code>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-gray-150/80">
                      <p className="font-bold text-gray-800">Clinic Admin Access</p>
                      <code className="text-blue-600 font-bold">admin@medicare.com</code>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-gray-150/80 sm:col-span-2">
                      <p className="font-bold text-gray-800">Doctor Access Emails (Password: medicare123)</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[9.5px] mt-1 text-gray-600">
                        <li>Dr. Faisal: <code className="text-emerald-600 font-bold">faisal@medicare.com</code></li>
                        <li>Dr. Aisha: <code className="text-emerald-600 font-bold">aisha@medicare.com</code></li>
                        <li>Dr. Sarah: <code className="text-emerald-600 font-bold">sarah@medicare.com</code></li>
                        <li>Dr. Zainab: <code className="text-emerald-600 font-bold">zainab@medicare.com</code></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right/Side Column: Quick Doctors & Staff access hub */}
            <div className="lg:col-span-5 bg-gradient-to-b from-slate-50 to-white rounded-3xl border border-gray-100 p-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center space-x-2 text-blue-600 mb-2">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span className="text-[10px] font-extrabold uppercase tracking-widest font-sans">Hospital Login Station</span>
                </div>
                <h4 className="font-sans font-extrabold text-lg text-gray-950">Quick Staff Sign-In / فوری سٹاف لاگ ان</h4>
                <p className="text-[11px] text-gray-500 mt-0.5 font-sans">Select any of our certified clinicians or desk receptionist to log in instantly without typing.</p>
              </div>

              {/* Doctor list with instant login */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {doctors.map((doc) => {
                  const docEmail = `${doc.id.replace('doc-', '')}@medicare.com`;
                  const nameOnly = doc.name.split('/')[0].trim();
                  const specialtyEnglish = doc.specialty.split('/')[0].trim();

                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => triggerDemoLogin('doctor', doc.id)}
                      className="w-full text-left p-3 rounded-2xl bg-white border border-gray-150/40 hover:border-emerald-400 hover:shadow-sm transition-all flex items-center space-x-3 cursor-pointer group"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={doc.image}
                          alt={nameOnly}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-xl object-cover border border-gray-150/60"
                        />
                        <span className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-sans font-extrabold text-xs text-gray-900 truncate group-hover:text-emerald-700 transition-colors">
                            {nameOnly}
                          </p>
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded uppercase tracking-wider font-sans">
                            DOCTOR
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate font-sans">{specialtyEnglish}</p>
                        <p className="text-[9px] text-gray-500 font-mono font-semibold mt-0.5">{docEmail}</p>
                      </div>
                    </button>
                  );
                })}

                {/* Receptionist item */}
                <button
                  type="button"
                  onClick={() => triggerDemoLogin('receptionist')}
                  className="w-full text-left p-3 rounded-2xl bg-white border border-gray-150/40 hover:border-amber-400 hover:shadow-sm transition-all flex items-center space-x-3 cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-xs font-sans">
                      SM
                    </div>
                    <span className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-amber-500 border-2 border-white rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-sans font-extrabold text-xs text-gray-900 truncate group-hover:text-amber-700 transition-colors">
                        Sadia Malik
                      </p>
                      <span className="text-[9px] font-extrabold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded uppercase tracking-wider font-sans">
                        RECEPTION
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 truncate font-sans">Front Desk Operator</p>
                    <p className="text-[9px] text-gray-500 font-mono font-semibold mt-0.5">receptionist@medicare.com</p>
                  </div>
                </button>

                {/* Admin item */}
                <button
                  type="button"
                  onClick={() => triggerDemoLogin('admin')}
                  className="w-full text-left p-3 rounded-2xl bg-white border border-gray-150/40 hover:border-purple-400 hover:shadow-sm transition-all flex items-center space-x-3 cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs font-sans">
                      SM
                    </div>
                    <span className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-purple-500 border-2 border-white rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-sans font-extrabold text-xs text-gray-900 truncate group-hover:text-purple-700 transition-colors">
                        Sajid Mahmood
                      </p>
                      <span className="text-[9px] font-extrabold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded uppercase tracking-wider font-sans">
                        ADMIN
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 truncate font-sans">Clinic Administrator</p>
                    <p className="text-[9px] text-gray-500 font-mono font-semibold mt-0.5">admin@medicare.com</p>
                  </div>
                </button>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-[10px] text-gray-400 leading-normal font-sans text-center">
                Click any profile to simulate an instant clinical credentials handshake.
              </div>
            </div>

          </div>
        </div>
      )}

      {/* GOOGLE SIGN IN MULTI ACCOUNT SELECTOR MODAL */}
      <AnimatePresence>
        {googleLoginOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-5 border border-gray-100 shadow-2xl relative"
            >
              <button 
                onClick={() => setGoogleLoginOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1 text-center">
                <span className="font-sans font-black text-2xl tracking-normal block mb-1">
                  <span className="text-blue-500">G</span>
                  <span className="text-red-500">o</span>
                  <span className="text-amber-500">o</span>
                  <span className="text-blue-500">g</span>
                  <span className="text-emerald-500">l</span>
                  <span className="text-red-500">e</span>
                </span>
                <h4 className="font-sans font-extrabold text-base text-gray-900">Choose an account</h4>
                <p className="text-xs text-gray-500">to continue to Khan MediCare Portal</p>
              </div>

              <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl overflow-hidden bg-white text-left text-xs max-h-[350px] overflow-y-auto">
                <button
                  onClick={() => {
                    triggerDemoLogin('patient');
                    setGoogleLoginOpen(false);
                  }}
                  className="w-full p-3.5 hover:bg-gray-50 transition-colors flex items-center space-x-3 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm font-sans">
                    ZK
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Zain Khan (Google Account)</p>
                    <p className="text-[10px] text-gray-500 font-mono">zain.khan@gmail.com</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>

                <button
                  onClick={() => {
                    triggerDemoLogin('receptionist');
                    setGoogleLoginOpen(false);
                  }}
                  className="w-full p-3.5 hover:bg-gray-50 transition-colors flex items-center space-x-3 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 font-bold flex items-center justify-center text-sm font-sans">
                    SM
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Sadia Malik (Google Receptionist)</p>
                    <p className="text-[10px] text-gray-500 font-mono">receptionist@medicare.com</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>

                {doctors.map((doc) => {
                  const docEmail = `${doc.id.replace('doc-', '')}@medicare.com`;
                  const nameOnly = doc.name.split('/')[0].trim();
                  const initials = nameOnly.replace('Dr. ', '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        triggerDemoLogin('doctor', doc.id);
                        setGoogleLoginOpen(false);
                      }}
                      className="w-full p-3.5 hover:bg-gray-50 transition-colors flex items-center space-x-3 text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 font-bold flex items-center justify-center text-sm font-sans">
                        {initials}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800">{nameOnly} (Google Workspace)</p>
                        <p className="text-[10px] text-gray-500 font-mono">{docEmail}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </button>
                  );
                })}

                <button
                  onClick={() => {
                    triggerDemoLogin('admin');
                    setGoogleLoginOpen(false);
                  }}
                  className="w-full p-3.5 hover:bg-gray-50 transition-colors flex items-center space-x-3 text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 font-bold flex items-center justify-center text-sm font-sans">
                    SA
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Sajid Mahmood (Clinic Admin)</p>
                    <p className="text-[10px] text-gray-500 font-mono">admin@medicare.com</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>
              </div>

              <p className="text-[10px] text-gray-400 leading-normal text-left font-sans">
                To continue, Google will share your name, email address, language preference, and profile picture with Khan MediCare Clinic.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. PATIENT PORTAL DASHBOARD */}
      {currentUser && currentUser.role === 'patient' && (
        <div className="max-w-6xl mx-auto space-y-6" id="patient-portal-dashboard">
          {/* Dashboard Welcome */}
          <div className="p-6 rounded-3xl bg-blue-600 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-blue-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-blue-500/20 blur-xl pointer-events-none" />
            <div className="space-y-1">
              <h3 className="font-sans font-extrabold text-2xl tracking-tight">Welcome back, {currentUser.name}!</h3>
              <p className="text-xs text-blue-100/80">Manage slots, read consultations notes, and view health records securely.</p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center md:border-l md:border-blue-500/40 md:pl-6">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-blue-200">Blood Group</span>
                <span className="font-extrabold text-xl">{currentUser.bloodGroup || 'B+'}</span>
              </div>
              <div className="text-center border-l border-blue-500/40 pl-6">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-blue-200">Registered ID</span>
                <span className="font-mono text-sm">#KM-8120</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Nav menu */}
            <div className="lg:col-span-3 space-y-2">
              <button
                onClick={() => setActivePortalTab('dashboard')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors ${
                  activePortalTab === 'dashboard'
                    ? 'border-blue-600 bg-blue-50/40 text-blue-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="text-sm">My Appointments</span>
              </button>

              <button
                onClick={() => setActivePortalTab('prescriptions')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors ${
                  activePortalTab === 'prescriptions'
                    ? 'border-blue-600 bg-blue-50/40 text-blue-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <FileText className="w-5 h-5 text-blue-600" />
                <span className="text-sm">E-Prescriptions</span>
              </button>

              <button
                onClick={() => setActivePortalTab('records')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors ${
                  activePortalTab === 'records'
                    ? 'border-blue-600 bg-blue-50/40 text-blue-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Activity className="w-5 h-5 text-blue-600" />
                <span className="text-sm">Medical Reports</span>
              </button>
            </div>

            {/* Right content view */}
            <div className="lg:col-span-9 bg-white rounded-3xl shadow-xs border border-gray-100 p-6 sm:p-8 min-h-[400px]">
              <AnimatePresence mode="wait">
                
                {/* SUB TAB: MY APPOINTMENTS */}
                {activePortalTab === 'dashboard' && (
                  <motion.div
                    key="appointments"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="font-sans font-bold text-lg text-gray-900">Your Appointment History</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Below are all historical and upcoming consultations slots.</p>
                    </div>

                    {userAppointments.filter(apt => apt.aiDisease).length > 0 && (
                      <div className="bg-emerald-50/40 rounded-2xl border border-emerald-100 p-5 space-y-4">
                        <div className="flex justify-between items-center border-b border-emerald-100/60 pb-2.5">
                          <h5 className="font-sans font-bold text-sm text-emerald-900 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
                            <span>AI Symptoms Diagnosis & Doctor Recommendations / اے آئی تشخیص اور تجویز کردہ ڈاکٹر</span>
                          </h5>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">ACTIVE / فعال</span>
                        </div>
                        <div className="space-y-4">
                          {userAppointments.filter(apt => apt.aiDisease).map((apt) => (
                            <div key={apt.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                              <div className="space-y-2 bg-white rounded-xl p-3 border border-emerald-100/40">
                                <p className="font-semibold text-gray-500">DIAGNOSIS MATCH / ممکنہ بیماری:</p>
                                <p className="text-sm font-bold text-emerald-800 leading-normal">{apt.aiDisease}</p>
                                <p className="font-semibold text-gray-500 mt-2">RECOMMENDED DOCTOR / تجویز کردہ ڈاکٹر:</p>
                                <p className="text-sm font-bold text-gray-950">{apt.doctorName} ({apt.service})</p>
                                <p className="text-[11px] text-gray-500 mt-1">Status: <span className="font-semibold text-blue-600">{apt.status} @ {apt.date}</span></p>
                              </div>
                              <div className="space-y-2 bg-white rounded-xl p-3 border border-emerald-100/40 leading-relaxed">
                                <p className="font-semibold text-gray-500">CLINICAL ADVICE & TREATMENT / طبی مشورہ اور علاج:</p>
                                <p className="text-gray-700 italic">"{apt.aiAdvice}"</p>
                                {apt.aiUrgency && (
                                  <div className="mt-2 text-[10px] font-bold">
                                    <span className="text-gray-500 mr-1.5 uppercase">Severity Level / بیماری کی شدت:</span>
                                    <span className={`px-2 py-0.5 rounded ${
                                      apt.aiUrgency.toLowerCase().includes('high') || apt.aiUrgency.toLowerCase().includes('emergency') || apt.aiUrgency.toLowerCase().includes('شدید')
                                        ? 'bg-red-50 text-red-700 border border-red-100'
                                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                                    }`}>{apt.aiUrgency}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {userAppointments.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                        <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-gray-700">No appointments found</p>
                        <p className="text-xs text-gray-400 mt-1">Please book an appointment to see details here.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userAppointments.map((apt) => (
                          <div 
                            key={apt.id}
                            className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gray-200 transition-all"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  apt.status === 'confirmed' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                  apt.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                  apt.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-100' :
                                  'bg-amber-50 text-amber-700 border border-amber-100'
                                }`}>
                                  {apt.status}
                                </span>
                                <span className="text-[10px] text-gray-400 font-mono font-semibold">{apt.id}</span>
                              </div>
                              <h5 className="font-sans font-bold text-base text-gray-900">{apt.service}</h5>
                              <p className="text-xs text-gray-500">Consultant: <span className="font-semibold text-gray-700">{apt.doctorName}</span></p>
                              <p className="text-xs text-gray-400 font-medium">Date: {apt.date} @ {apt.time}</p>
                            </div>

                            {/* Actions or Notes view */}
                            <div className="flex flex-col sm:items-end justify-center space-y-2">
                              {apt.status === 'pending' && (
                                <button
                                  onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                  className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-1.5 rounded-lg border border-red-100 cursor-pointer"
                                >
                                  Cancel Slot
                                </button>
                              )}
                              {apt.consultationNotes && (
                                <div className="p-3 bg-blue-50/30 rounded-xl border border-blue-50/80 max-w-sm text-left">
                                  <p className="text-[10px] uppercase font-bold text-blue-800 flex items-center gap-1">
                                    <FileText className="w-3.5 h-3.5" /> Doctor Consult Notes:
                                  </p>
                                  <p className="text-xs text-gray-600 mt-1 leading-normal italic">"{apt.consultationNotes}"</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SUB TAB: PRESCRIPTIONS */}
                {activePortalTab === 'prescriptions' && (
                  <motion.div
                    key="prescriptions"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="font-sans font-bold text-lg text-gray-900">E-Prescriptions Drawer</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Access official digital prescription letters from your consultants.</p>
                    </div>

                    {userAppointments.filter(a => a.prescription).length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                        <FileMinus className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-gray-700">No prescriptions issued yet</p>
                        <p className="text-xs text-gray-400 mt-1">Prescriptions appear once a doctor completes a session and signs off.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {userAppointments.filter(a => a.prescription).map((apt) => {
                          const rx = apt.prescription!;
                          return (
                            <div 
                              key={rx.id} 
                              className="border border-gray-200 rounded-3xl overflow-hidden shadow-xs bg-white text-gray-800"
                            >
                              {/* Rx Header */}
                              <div className="bg-blue-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-serif text-lg font-bold">
                                    ℞
                                  </div>
                                  <div>
                                    <h5 className="font-sans font-bold text-sm text-gray-900">Khan MediCare Clinic</h5>
                                    <p className="text-[10px] text-gray-400 font-semibold uppercase font-mono tracking-wider">Official E-Prescription</p>
                                  </div>
                                </div>
                                <div className="text-right text-[10px] text-gray-400 font-mono flex flex-col items-end gap-1.5">
                                  <p>Rx ID: {rx.id}</p>
                                  <p>Date: {rx.date}</p>
                                  <button
                                    onClick={() => setPrintAppointment(apt)}
                                    className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 bg-blue-50/50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-100/60 font-sans font-bold cursor-pointer transition-all shrink-0"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>Print / Save PDF</span>
                                  </button>
                                </div>
                              </div>

                              <div className="p-6 space-y-4 text-xs">
                                <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-3">
                                  <div>
                                    <span className="font-semibold text-gray-500 uppercase tracking-wider block text-[9px] font-sans">Patient</span>
                                    <span className="text-sm font-bold text-gray-900 font-sans block">{rx.patientName}</span>
                                    {rx.patientAge && <span className="text-[11px] text-gray-500 font-sans mt-0.5 block">Age: {rx.patientAge}</span>}
                                  </div>
                                  <div className="text-right">
                                    <span className="font-semibold text-gray-500 uppercase tracking-wider block text-[9px] font-sans">Prescribing Doctor</span>
                                    <span className="text-sm font-bold text-blue-600 font-sans block">{rx.doctorName}</span>
                                    {rx.disease && (
                                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block mt-1 font-sans">
                                        Diagnosis: {rx.disease}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <p className="font-bold text-gray-900 uppercase tracking-wider text-[10px] text-blue-600 font-sans">Medications & Dosage Schedule</p>
                                  <div className="space-y-2">
                                    {rx.medications.map((med, i) => (
                                      <div key={i} className="flex justify-between items-center bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                                        <div>
                                          <p className="font-bold text-sm text-gray-800 font-sans">{med.name}</p>
                                          <p className="text-xs text-gray-500 font-sans">{med.dosage} — {med.duration}</p>
                                        </div>
                                        <span className="px-2.5 py-1 rounded-lg bg-blue-50/50 text-blue-700 font-bold border border-blue-100 font-sans">{med.duration}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {rx.diet && (
                                  <div className="pt-3 border-t border-gray-100 space-y-1">
                                    <p className="font-bold text-amber-800 uppercase tracking-wider text-[10px] font-sans">Dietary & Nutrition Advice / خوراک اور پرہیز</p>
                                    <p className="text-gray-600 leading-relaxed italic font-sans font-medium">"{rx.diet}"</p>
                                  </div>
                                )}

                                {rx.instructions && (
                                  <div className="pt-3 border-t border-gray-100 space-y-1">
                                    <p className="font-bold text-gray-900 uppercase tracking-wider text-[10px] font-sans">Advice & Special Instructions</p>
                                    <p className="text-gray-600 leading-relaxed italic font-sans font-medium">"{rx.instructions}"</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* SUB TAB: MEDICAL REPORTS */}
                {activePortalTab === 'records' && (
                  <motion.div
                    key="records"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="font-sans font-bold text-lg text-gray-900">Lab Diagnostic Reports</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Secure clinical assays compiled by our diagnostic pathology lab.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* CBC Report */}
                      <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                            Ready
                          </span>
                          <h5 className="font-sans font-bold text-sm text-gray-900">Complete Blood Count (CBC)</h5>
                          <p className="text-[10px] text-gray-400">Published: 2 days ago • Ref: #LAB-102</p>
                        </div>
                        <button
                          onClick={() => alert('Complete Blood Count (CBC)\n\nResult:\n- Hemoglobin: 14.2 g/dL (Normal: 13.5-17.5)\n- White Blood Cells: 6.5 x10^3/uL (Normal: 4.5-11.0)\n- Platelets: 250 x10^3/uL (Normal: 150-450)\n\nAssessment: Normal profile.')}
                          className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>

                      {/* Fasting Lipid Profile */}
                      <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 flex items-center justify-between">
                        <div className="space-y-1">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                            Ready
                          </span>
                          <h5 className="font-sans font-bold text-sm text-gray-900">Fasting Lipid Profile</h5>
                          <p className="text-[10px] text-gray-400">Published: 2 days ago • Ref: #LAB-103</p>
                        </div>
                        <button
                          onClick={() => alert('Fasting Lipid Profile\n\nResult:\n- Total Cholesterol: 185 mg/dL (Normal: <200)\n- Triglycerides: 140 mg/dL (Normal: <150)\n- HDL (Good) Cholesterol: 52 mg/dL (Normal: >40)\n- LDL (Bad) Cholesterol: 105 mg/dL (Normal: <100)\n\nAssessment: Mild border elevation in LDL. Maintain heart-healthy diet.')}
                          className="p-2 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* 3. DOCTOR PORTAL DASHBOARD */}
      {currentUser && currentUser.role === 'doctor' && (
        <div className="max-w-6xl mx-auto space-y-6" id="doctor-portal-dashboard">
          {/* Header info */}
          <div className="p-6 rounded-3xl bg-emerald-600 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-emerald-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-emerald-500/20 blur-xl pointer-events-none" />
            <div className="space-y-1">
              <h3 className="font-sans font-extrabold text-2xl tracking-tight">Clinical Desk: {currentUser.name}</h3>
              <p className="text-xs text-emerald-100/80">Manage appointment lists, issue consultation notes, and sign digital prescriptions.</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1.5 rounded-full bg-emerald-500 text-xs font-bold border border-emerald-400">
                ⭐ 5.0 Medical Lead
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Nav Menu */}
            <div className="lg:col-span-3 space-y-2">
              <button
                onClick={() => setActivePortalTab('dashboard')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors ${
                  activePortalTab === 'dashboard'
                    ? 'border-emerald-600 bg-emerald-50/40 text-emerald-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Clock className="w-5 h-5 text-emerald-600" />
                <span className="text-sm">Today's Schedule</span>
              </button>
            </div>

            {/* Right content view */}
            <div className="lg:col-span-9 bg-white rounded-3xl shadow-xs border border-gray-100 p-6 sm:p-8 min-h-[400px]">
              
              {/* Write Consultation Notes Modal overlay */}
              {selectedAptForNotes && (
                <div className="p-6 rounded-2xl border border-emerald-100 bg-emerald-50/20 space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <h5 className="font-sans font-bold text-base text-gray-900">Active Consultation: {selectedAptForNotes.patientName}</h5>
                    <button onClick={() => setSelectedAptForNotes(null)} className="p-1 rounded-full hover:bg-gray-200">
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveConsultation} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Patient Age / عمر</label>
                        <input
                          type="text"
                          required
                          value={consultAge}
                          onChange={(e) => setConsultAge(e.target.value)}
                          placeholder="e.g. 28 Years"
                          className="w-full p-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 font-sans"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Disease / Diagnosis (بیماری)</label>
                        <input
                          type="text"
                          required
                          value={consultDisease}
                          onChange={(e) => setConsultDisease(e.target.value)}
                          placeholder="e.g. Acute Viral Bronchitis / موسمی نزلہ زکام"
                          className="w-full p-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Doctor Diagnosis & Consultation Notes</label>
                      <textarea
                        required
                        rows={3}
                        value={consultNotesText}
                        onChange={(e) => setConsultNotesText(e.target.value)}
                        placeholder="Type diagnosis, health advice, and general consultation logs here..."
                        className="w-full p-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Dietary & Nutrition Advice / خوراک اور پرہیز</label>
                      <input
                        type="text"
                        required
                        value={consultDiet}
                        onChange={(e) => setConsultDiet(e.target.value)}
                        placeholder="e.g. Avoid cold food, high fluid intake, light chicken broth / ہلکی غذا، ٹھنڈی چیزوں سے پرہیز"
                        className="w-full p-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 font-sans"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Digital Prescription Medications</label>
                      
                      {prescriptionMeds.map((med, index) => (
                        <div key={index} className="grid grid-cols-4 gap-2">
                          <input
                            type="text"
                            placeholder="Medication Name"
                            value={med.name}
                            onChange={(e) => {
                              const updated = [...prescriptionMeds];
                              updated[index].name = e.target.value;
                              setPrescriptionMeds(updated);
                            }}
                            className="p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-600 col-span-2"
                          />
                          <input
                            type="text"
                            placeholder="Dosage (e.g. 1-0-1)"
                            value={med.dosage}
                            onChange={(e) => {
                              const updated = [...prescriptionMeds];
                              updated[index].dosage = e.target.value;
                              setPrescriptionMeds(updated);
                            }}
                            className="p-2.5 rounded-xl border border-gray-200 focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Duration (7 Days)"
                            value={med.duration}
                            onChange={(e) => {
                              const updated = [...prescriptionMeds];
                              updated[index].duration = e.target.value;
                              setPrescriptionMeds(updated);
                            }}
                            className="p-2.5 rounded-xl border border-gray-200 focus:outline-none"
                          />
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={handleAddMedRow}
                        className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1 mt-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Medicine
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">E-Prescription Instructions / Special Advice</label>
                      <input
                        type="text"
                        value={prescriptionInstructions}
                        onChange={(e) => setPrescriptionInstructions(e.target.value)}
                        placeholder="Avoid cold food, take medicine after meal, revisit after 7 days..."
                        className="w-full p-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-emerald-600"
                      />
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelectedAptForNotes(null)}
                        className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold"
                      >
                        Submit Rx & Consultation
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Consultation schedule list */}
              <div className="space-y-6">
                <div>
                  <h4 className="font-sans font-bold text-lg text-gray-900">Your Consultations Queue / مریضوں کی قطار</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Manage daily patients and write clinical logs.</p>
                </div>

                {userAppointments.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-gray-700">No appointments scheduled</p>
                    <p className="text-xs text-gray-400 mt-1">There are no slots booked with you today.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* SECTION: MANUAL PATIENT / دستی مریض */}
                    <div className="space-y-3 bg-amber-50/10 p-4 rounded-2xl border border-amber-100/50">
                      <div className="flex items-center space-x-2 border-b border-amber-100/60 pb-2">
                        <div className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="font-sans font-extrabold text-sm text-amber-900">Manual Patients Section / دستی مریض</h5>
                          <p className="text-[10px] text-amber-700">Walk-In Patients registered directly via Reception Desk</p>
                        </div>
                        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {userAppointments.filter(apt => apt.isManualPatient).length} Total
                        </span>
                      </div>

                      {userAppointments.filter(apt => apt.isManualPatient).length === 0 ? (
                        <p className="text-xs text-gray-400 italic py-3 pl-2">No manual walk-in patients currently in your queue.</p>
                      ) : (
                        <div className="space-y-3">
                          {userAppointments.filter(apt => apt.isManualPatient).map((apt) => (
                            <div 
                              key={apt.id}
                              className="p-5 rounded-xl border border-amber-100/80 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:border-amber-300 transition-colors"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-100">
                                    {apt.status}
                                  </span>
                                  <span className="text-[10px] text-amber-800 font-mono font-bold bg-amber-50/80 px-1.5 py-0.5 rounded">{apt.id}</span>
                                  <span className="text-[9px] font-bold bg-amber-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">RECEPTION WALK-IN</span>
                                </div>
                                <h5 className="font-sans font-bold text-base text-gray-900">{apt.patientName}</h5>
                                <p className="text-xs text-gray-500">Service Required: <span className="font-semibold text-blue-600">{apt.service}</span></p>
                                <p className="text-xs text-gray-400">Phone: {apt.patientPhone} | Assigned Date: {apt.date} @ {apt.time}</p>
                                {apt.symptoms && (
                                  <div className="text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-gray-600 italic mt-1.5">
                                    Symptoms: "{apt.symptoms}"
                                  </div>
                                )}
                              </div>

                              {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                                <button
                                  onClick={() => {
                                    setSelectedAptForNotes(apt);
                                    setConsultNotesText(apt.consultationNotes || '');
                                  }}
                                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-emerald-100 cursor-pointer shrink-0"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>Diagnose / Rx</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* SECTION: ONLINE BOOKINGS */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center space-x-2 border-b border-gray-100 pb-2">
                        <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="font-sans font-extrabold text-sm text-gray-800">Online Bookings / آن لائن اپائنٹمنٹس</h5>
                          <p className="text-[10px] text-gray-400">Appointments registered through clinic website</p>
                        </div>
                        <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                          {userAppointments.filter(apt => !apt.isManualPatient).length} Total
                        </span>
                      </div>

                      {userAppointments.filter(apt => !apt.isManualPatient).length === 0 ? (
                        <p className="text-xs text-gray-400 italic py-3 pl-2">No online appointments currently in your queue.</p>
                      ) : (
                        <div className="space-y-3">
                          {userAppointments.filter(apt => !apt.isManualPatient).map((apt) => (
                            <div 
                              key={apt.id}
                              className="p-5 rounded-xl border border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gray-200 transition-colors"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                    apt.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                    apt.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-100' :
                                    'bg-blue-50 text-blue-700 border border-blue-100'
                                  }`}>
                                    {apt.status}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-mono font-semibold">{apt.id}</span>
                                </div>
                                <h5 className="font-sans font-bold text-base text-gray-900">{apt.patientName}</h5>
                                <p className="text-xs text-gray-500">Service Required: <span className="font-semibold text-blue-600">{apt.service}</span></p>
                                <p className="text-xs text-gray-400">Date: {apt.date} @ {apt.time}</p>
                                {apt.symptoms && (
                                  <div className="text-xs bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-gray-600 italic mt-1.5">
                                    Symptoms: "{apt.symptoms}"
                                  </div>
                                )}
                              </div>

                              {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                                <button
                                  onClick={() => {
                                    setSelectedAptForNotes(apt);
                                    setConsultNotesText(apt.consultationNotes || '');
                                  }}
                                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-emerald-100 cursor-pointer shrink-0"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>Diagnose / Rx</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* 4. ADMIN DESK DASHBOARD */}
      {currentUser && currentUser.role === 'admin' && (
        <div className="max-w-6xl mx-auto space-y-6" id="admin-portal-dashboard">
          {/* Header Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Bookings</span>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><Calendar className="w-4 h-4" /></div>
              </div>
              <h4 className="font-sans font-extrabold text-2xl text-gray-900 mt-2">{totalBookingsCount}</h4>
              <p className="text-[10px] text-emerald-600 font-bold mt-1">⭐ 100% Slot Management</p>
            </div>

            <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pending Slips</span>
                <div className="p-2 rounded-lg bg-amber-50 text-amber-600"><Clock className="w-4 h-4" /></div>
              </div>
              <h4 className="font-sans font-extrabold text-2xl text-gray-900 mt-2">{pendingBookingsCount}</h4>
              <p className="text-[10px] text-gray-400 font-semibold mt-1">Awaiting confirmation</p>
            </div>

            <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Consultants</span>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600"><Users className="w-4 h-4" /></div>
              </div>
              <h4 className="font-sans font-extrabold text-2xl text-gray-900 mt-2">{doctors.length}</h4>
              <p className="text-[10px] text-emerald-600 font-bold mt-1">Full availability active</p>
            </div>

            <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Billing Estimate</span>
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600"><DollarSign className="w-4 h-4" /></div>
              </div>
              <h4 className="font-sans font-extrabold text-2xl text-gray-900 mt-2">Rs. {completedBookingsCount * 1500 + confirmedBookingsCount * 1500}</h4>
              <p className="text-[10px] text-emerald-600 font-bold mt-1">Based on confirmed visits</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-xs p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-gray-100 pb-4">
              <div>
                <h4 className="font-sans font-bold text-lg text-gray-900 font-sans">Comprehensive Clinical Log / طبی لاگ رجسٹر</h4>
                <p className="text-xs text-gray-500 mt-0.5 font-sans">Confirm, reschedule, or cancel all system slots below.</p>
              </div>
              <div className="flex items-center space-x-1 bg-gray-100 p-1.5 rounded-2xl text-[11px] font-bold">
                <button
                  onClick={() => setAdminActiveSubTab('all')}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${adminActiveSubTab === 'all' ? 'bg-white text-gray-950 shadow-3xs' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  All ({appointments.length})
                </button>
                <button
                  onClick={() => setAdminActiveSubTab('manual')}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${adminActiveSubTab === 'manual' ? 'bg-amber-600 text-white shadow-3xs' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Manual Patients ({appointments.filter(a => a.isManualPatient).length})</span>
                </button>
                <button
                  onClick={() => setAdminActiveSubTab('online')}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${adminActiveSubTab === 'online' ? 'bg-white text-gray-950 shadow-3xs' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Online ({appointments.filter(a => !a.isManualPatient).length})
                </button>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-semibold text-gray-700">No clinical bookings registered yet</p>
                <p className="text-xs text-gray-400 mt-1">Use the "Book Appointment" form to populate system registers.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-bold">
                      <th className="py-3 px-4">Patient Details</th>
                      <th className="py-3 px-4">Doctor</th>
                      <th className="py-3 px-4">Service</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {appointments.filter((apt) => {
                      if (adminActiveSubTab === 'manual') return apt.isManualPatient;
                      if (adminActiveSubTab === 'online') return !apt.isManualPatient;
                      return true;
                    }).map((apt) => (
                      <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4 font-semibold text-gray-900">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-sm text-gray-900">{apt.patientName}</span>
                              {apt.isManualPatient && (
                                <span className="text-[8.5px] font-sans font-extrabold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
                                  MANUAL / دستی مریض
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400 font-normal">{apt.patientPhone}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{apt.patientEmail}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-medium text-gray-700">{apt.doctorName}</td>
                        <td className="py-4 px-4 font-semibold text-blue-600">{apt.service}</td>
                        <td className="py-4 px-4 font-medium text-gray-500">{apt.date} @ {apt.time}</td>
                        <td className="py-4 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            apt.status === 'confirmed' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            apt.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            apt.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-100' :
                            'bg-amber-50 text-amber-700 border border-amber-100'
                          }`}>
                            {apt.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {apt.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(apt.id, 'confirmed')}
                                className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(apt.id, 'cancelled')}
                                className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {apt.status === 'confirmed' && (
                            <button
                              onClick={() => handleUpdateStatus(apt.id, 'completed')}
                              className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer"
                            >
                              Check-In / Complete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. RECEPTIONIST DESK DASHBOARD */}
      {currentUser && currentUser.role === 'receptionist' && (
        <div className="max-w-6xl mx-auto space-y-6" id="receptionist-portal-dashboard">
          {/* Welcome Header */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-600 to-amber-500 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-amber-100 relative overflow-hidden animate-fadeIn">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 blur-xl pointer-events-none" />
            <div className="space-y-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-[10px] font-bold uppercase tracking-wider border border-amber-400">
                Front Desk Console / ریسیپشن کاؤنٹر
              </span>
              <h3 className="font-sans font-extrabold text-2xl tracking-tight">Receptionist Portal: {currentUser.name}</h3>
              <p className="text-xs text-amber-50/90">Register on-premise walk-in patients directly and issue printed token numbers.</p>
            </div>
            <div className="flex items-center space-x-6 text-center shrink-0">
              <div className="md:border-l md:border-amber-500/40 md:pl-6">
                <span className="block text-[10px] uppercase font-bold tracking-wider text-amber-200">Walk-Ins Today</span>
                <span className="font-extrabold text-2xl">{appointments.filter(a => a.isManualPatient).length} Patients</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left navigation sidebar */}
            <div className="lg:col-span-3 space-y-2 animate-fadeIn">
              <button
                onClick={() => setReceptionistActiveSubTab('walkins')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors cursor-pointer ${
                  receptionistActiveSubTab === 'walkins'
                    ? 'border-amber-600 bg-amber-50/40 text-amber-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <UserPlus className="w-5 h-5 text-amber-600" />
                <span className="text-sm font-medium">Register Walk-In</span>
              </button>

              <button
                onClick={() => setReceptionistActiveSubTab('queue')}
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center space-x-3 transition-colors cursor-pointer ${
                  receptionistActiveSubTab === 'queue'
                    ? 'border-amber-600 bg-amber-50/40 text-amber-900 font-semibold shadow-2xs'
                    : 'border-transparent bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5 text-amber-600" />
                <span className="text-sm font-medium">Walk-In Patients Queue</span>
              </button>
            </div>

            {/* Right content view */}
            <div className="lg:col-span-9 bg-white rounded-3xl shadow-xs border border-gray-100 p-6 sm:p-8 min-h-[400px]">
              <AnimatePresence mode="wait">
                {receptionistActiveSubTab === 'walkins' && (
                  <motion.div
                    key="walkins"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="font-sans font-bold text-lg text-gray-900">Book Direct Walk-In Slot / براہ راست مریض اندراج</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Collect information from patient at reception to schedule a session immediately.</p>
                    </div>

                    {receptionRecentBooked && (
                      <div className="p-5 rounded-2xl bg-amber-50/30 border border-amber-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-bold text-amber-850 flex items-center gap-1.5">
                            <Check className="w-4 h-4 bg-amber-600 text-white rounded-full p-0.5 shrink-0" />
                            <span>Walk-In Booked Successfully / اندراج مکمل ہو گیا</span>
                          </p>
                          <button 
                            onClick={() => setReceptionRecentBooked(null)}
                            className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer font-sans font-semibold"
                          >
                            Dismiss
                          </button>
                        </div>

                        {/* Thermal Token Card */}
                        <div className="max-w-xs mx-auto bg-white border border-gray-200 rounded-2xl p-4 shadow-sm font-mono text-[11px] text-gray-700 space-y-3 relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
                          <div className="text-center pb-2 border-b border-dashed border-gray-200">
                            <h5 className="font-bold text-gray-900 text-xs">KHAN MEDICARE CLINIC</h5>
                            <p className="text-[9px] text-gray-400">Main GT Road, Lahore</p>
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex justify-between">
                              <span>Token ID:</span>
                              <span className="font-bold text-gray-900">{receptionRecentBooked.id}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Patient Name:</span>
                              <span className="font-bold text-gray-900">{receptionRecentBooked.patientName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Consultant:</span>
                              <span className="font-bold text-gray-900">{receptionRecentBooked.doctorName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Service:</span>
                              <span className="font-bold text-blue-600">{receptionRecentBooked.service}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Date & Time:</span>
                              <span className="font-bold text-gray-900">{receptionRecentBooked.date} @ {receptionRecentBooked.time}</span>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-dashed border-gray-200 text-center space-y-2">
                            <p className="text-[9px] text-gray-400 leading-normal">Please wait in the reception lobby. Your token will be called shortly.</p>
                            <button
                              type="button"
                              onClick={() => {
                                alert(`Simulating Print Receipt...\n\nToken: ${receptionRecentBooked.id}\nPatient: ${receptionRecentBooked.patientName}\nDoctor: ${receptionRecentBooked.doctorName}\nService: ${receptionRecentBooked.service}`);
                              }}
                              className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Print Token Slip</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleReceptionBook} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Patient Name / مریض کا نام *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Zain Khan"
                          value={receptionPatientName}
                          onChange={(e) => setReceptionPatientName(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Patient Phone / موبائل نمبر *</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 03001234567"
                          value={receptionPatientPhone}
                          onChange={(e) => setReceptionPatientPhone(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email Address / ای میل (Optional)</label>
                        <input
                          type="email"
                          placeholder="e.g. optional@email.com"
                          value={receptionPatientEmail}
                          onChange={(e) => setReceptionPatientEmail(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Select Doctor / ڈاکٹر منتخب کریں *</label>
                        <select
                          value={receptionDoctorId}
                          onChange={(e) => setReceptionDoctorId(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600 bg-white"
                        >
                          {doctors.map(doc => (
                            <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialty}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Service Required / مطلوبہ سروس *</label>
                        <select
                          value={receptionService}
                          onChange={(e) => setReceptionService(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600 bg-white"
                        >
                          {services.map(srv => (
                            <option key={srv.id} value={srv.name}>{srv.name} (Rs. {srv.price || '1500'})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Date / تاریخ *</label>
                        <input
                          type="date"
                          required
                          value={receptionDate}
                          onChange={(e) => setReceptionDate(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Preferred Time Slot / وقت کا انتخاب *</label>
                        <select
                          value={receptionTime}
                          onChange={(e) => setReceptionTime(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600 bg-white"
                        >
                          <option value="09:00 AM">09:00 AM</option>
                          <option value="10:00 AM">10:00 AM</option>
                          <option value="11:00 AM">11:00 AM</option>
                          <option value="12:00 PM">12:00 PM</option>
                          <option value="02:00 PM">02:00 PM</option>
                          <option value="03:00 PM">03:00 PM</option>
                          <option value="04:00 PM">04:00 PM</option>
                          <option value="05:00 PM">05:00 PM</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Symptoms / Direct Notes (علامات / ریمارکس)</label>
                        <textarea
                          rows={2}
                          placeholder="Describe current patient symptoms, critical concerns, or reception agent notes..."
                          value={receptionSymptoms}
                          onChange={(e) => setReceptionSymptoms(e.target.value)}
                          className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-amber-600"
                        />
                      </div>

                      <div className="sm:col-span-2 pt-2">
                        <button
                          type="submit"
                          className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-sans font-bold text-sm transition-all shadow-md shadow-amber-100 flex items-center justify-center space-x-2 cursor-pointer"
                        >
                          <UserPlus className="w-5 h-5" />
                          <span>Register Walk-in & Issue Token / مریض رجسٹر کریں</span>
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {receptionistActiveSubTab === 'queue' && (
                  <motion.div
                    key="queue"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    <div>
                      <h4 className="font-sans font-bold text-lg text-gray-900">Walk-In Patient Queue / براہ راست مریضوں کی فہرست</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Below are on-premise registered patients currently waiting for their consultation.</p>
                    </div>

                    {appointments.filter(a => a.isManualPatient).length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-2xl">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-gray-700">No walk-in patients registered yet</p>
                        <p className="text-xs text-gray-400 mt-1">Use the "Register Walk-In" form to enter new hospital visitors.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-bold">
                              <th className="py-3 px-4">Token / Patient</th>
                              <th className="py-3 px-4">Assigned Doctor</th>
                              <th className="py-3 px-4">Service</th>
                              <th className="py-3 px-4">Date & Time</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {appointments.filter(a => a.isManualPatient).map((apt) => (
                              <tr key={apt.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="py-4 px-4 font-sans">
                                  <div>
                                    <p className="font-bold text-gray-900 text-sm">{apt.patientName}</p>
                                    <p className="text-[10px] text-amber-700 font-mono font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100/60 inline-block mt-1">{apt.id}</p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">{apt.patientPhone}</p>
                                  </div>
                                </td>
                                <td className="py-4 px-4 font-medium text-gray-700">{apt.doctorName}</td>
                                <td className="py-4 px-4 font-semibold text-blue-600">{apt.service}</td>
                                <td className="py-4 px-4 font-medium text-gray-500">{apt.date} @ {apt.time}</td>
                                <td className="py-4 px-4">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    apt.status === 'confirmed' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                    apt.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                    apt.status === 'cancelled' ? 'bg-red-50 text-red-700 border border-red-100' :
                                    'bg-amber-50 text-amber-700 border border-amber-100'
                                  }`}>
                                    {apt.status}
                                  </span>
                                </td>
                                <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                                  <button
                                    onClick={() => setPrintAppointment(apt)}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 cursor-pointer transition-colors inline-flex items-center gap-1 font-sans"
                                    title="Reprint Token Slip"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Token Slip</span>
                                  </button>

                                  {apt.status === 'confirmed' && (
                                    <button
                                      onClick={() => handleUpdateStatus(apt.id, 'completed')}
                                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors inline-flex items-center gap-1 font-sans shadow-2xs"
                                    >
                                      <span>Mark Completed</span>
                                    </button>
                                  )}

                                  {apt.status === 'completed' && apt.prescription ? (
                                    <button
                                      onClick={() => setPrintAppointment(apt)}
                                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-all inline-flex items-center gap-1 font-sans shadow-xs hover:scale-102 duration-150 border border-emerald-500"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                      <span>Print Final Slip / نسخہ پرنٹ کریں</span>
                                    </button>
                                  ) : apt.status === 'completed' ? (
                                    <span className="text-[10.5px] font-bold text-amber-700 bg-amber-50 border border-amber-100/60 px-2.5 py-1.5 rounded-xl font-sans italic">
                                      Awaiting Doctor's Rx
                                    </span>
                                  ) : null}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* HIGH-FIDELITY PRINTABLE PRESCRIPTION MODAL */}
      <AnimatePresence>
        {printAppointment && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 print:p-0 print:absolute print:inset-0 print:bg-white" id="print-modal-overlay">
            <style dangerouslySetInnerHTML={{__html: `
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #clinical-prescription-print-area, #clinical-prescription-print-area * {
                  visibility: visible !important;
                }
                #clinical-prescription-print-area {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  border: none !important;
                  box-shadow: none !important;
                  padding: 1.5in 0.5in 0.5in 0.5in !important;
                  margin: 0 !important;
                }
                .print\\:hidden {
                  display: none !important;
                }
              }
            `}} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl print:shadow-none print:rounded-none border border-gray-100 print:border-none print:w-full"
            >
              {/* Modal controls - hidden when printing */}
              <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white print:hidden">
                <div className="flex items-center space-x-2">
                  <Printer className="w-5 h-5 text-amber-500" />
                  <span className="font-sans font-bold text-sm">Official Clinical Slip & Prescription Pad</span>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-sans"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Paper / نسخہ پرنٹ کریں</span>
                  </button>
                  <button
                    onClick={() => setPrintAppointment(null)}
                    className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-gray-300 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Area starts */}
              <div className="p-8 space-y-6 bg-white text-gray-900" id="clinical-prescription-print-area">
                
                {/* Pad Header */}
                <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
                  <div className="space-y-1">
                    <h2 className="font-sans font-black text-2xl tracking-tight text-slate-950">KHAN MEDICARE CLINIC</h2>
                    <p className="text-xs text-slate-600 font-semibold font-sans">Khan MediCare Unified Health Desk & Pathology Labs</p>
                    <p className="text-[10px] text-gray-500 leading-normal font-mono">
                      GT Road Near Shalamar, Lahore | Ph: 042-3112233 | Web: medicare.com
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-800 text-[9px] font-extrabold uppercase tracking-widest rounded-full font-sans">
                      {printAppointment.isManualPatient ? 'Walk-In Patient' : 'Online Appointment'}
                    </span>
                    <h3 className="font-sans font-extrabold text-sm text-slate-850 mt-1">
                      {printAppointment.doctorName || 'Dr. Faisal Khan'}
                    </h3>
                    <p className="text-[10px] text-gray-400 font-sans font-medium">Consulting Specialist</p>
                  </div>
                </div>

                {/* Patient Information Strip */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs font-sans">
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-bold">Patient Name:</span>
                    <span className="font-bold text-gray-900 text-sm">{printAppointment.patientName}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-bold">Age / عمر:</span>
                    <span className="font-bold text-gray-900 text-sm">
                      {printAppointment.patientAge || 'Not Specified'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-bold">Token / Appt ID:</span>
                    <span className="font-mono font-bold text-blue-700">{printAppointment.id}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-bold">Date & Time:</span>
                    <span className="font-bold text-gray-900">{printAppointment.date} @ {printAppointment.time}</span>
                  </div>
                </div>

                {/* Main Content Layout (Rx sign + info) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2">
                  
                  {/* Left Column (Diagnostic findings) */}
                  <div className="md:col-span-4 space-y-4 border-r border-gray-150 pr-4 print:border-r">
                    <div className="space-y-1">
                      <span className="block text-[9px] uppercase font-bold tracking-widest text-slate-500 font-sans">Vitals / Checkup Info</span>
                      <p className="text-xs text-gray-700 leading-relaxed font-sans">
                        Blood Pressure: <span className="font-bold">120/80 mmHg</span><br />
                        Heart Rate: <span className="font-bold">78 bpm</span><br />
                        Symptoms: <span className="font-medium italic">"{printAppointment.symptoms || 'General wellness session'}"</span>
                      </p>
                    </div>

                    <div className="space-y-1 pt-2">
                      <span className="block text-[9px] uppercase font-bold tracking-widest text-amber-700 font-sans">Diagnosis / بیماری</span>
                      <p className="text-sm font-extrabold text-slate-900 font-sans leading-normal">
                        {printAppointment.disease || 'General Checkup'}
                      </p>
                    </div>

                    {printAppointment.consultationNotes && (
                      <div className="space-y-1 pt-2">
                        <span className="block text-[9px] uppercase font-bold tracking-widest text-slate-500 font-sans">Clinical Observations</span>
                        <p className="text-xs text-gray-600 leading-normal italic font-sans">
                          "{printAppointment.consultationNotes}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right Column (Treatment & Medications) */}
                  <div className="md:col-span-8 space-y-5">
                    
                    {/* Medicine Rx block */}
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-serif text-2xl font-bold text-slate-900">℞</span>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-sans">Prescribed Medications</span>
                      </div>

                      {printAppointment.prescription && printAppointment.prescription.medications.length > 0 ? (
                        <div className="space-y-2.5">
                          {printAppointment.prescription.medications.map((med, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <div>
                                <p className="font-sans font-bold text-sm text-slate-900 font-sans">{med.name}</p>
                                <p className="text-xs text-gray-500 font-sans mt-0.5">{med.dosage}</p>
                              </div>
                              <span className="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100 font-sans">
                                {med.duration}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 italic font-sans">No direct clinical medication prescribed for this session.</p>
                      )}
                    </div>

                    {/* Diet Instruction */}
                    <div className="space-y-1.5 pt-2 border-t border-gray-100">
                      <span className="block text-[9px] uppercase font-bold tracking-widest text-amber-800 font-sans">Dietary & Nutrition Advice / خوراک اور پرہیز</span>
                      <p className="text-xs text-slate-800 font-semibold leading-relaxed font-sans">
                        {printAppointment.diet || 'Normal diet. Take healthy, well-balanced fresh foods. Stay hydrated.'}
                      </p>
                    </div>

                    {/* Special Advice */}
                    {printAppointment.prescription?.instructions && (
                      <div className="space-y-1.5 pt-2 border-t border-gray-100">
                        <span className="block text-[9px] uppercase font-bold tracking-widest text-slate-500 font-sans">Special Advice & Instructions</span>
                        <p className="text-xs text-gray-600 leading-relaxed italic font-sans font-medium">
                          "{printAppointment.prescription.instructions}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pad Footer Signatures */}
                <div className="flex justify-between items-end border-t border-gray-200 pt-8 mt-6">
                  <div className="text-[10px] text-gray-400 font-mono">
                    <p>Printed: {new Date().toLocaleString()}</p>
                    <p>System Hash: {printAppointment.id}-OK</p>
                  </div>
                  <div className="text-center space-y-1.5">
                    <div className="w-32 h-0.5 bg-gray-300 mx-auto" />
                    <p className="text-[10px] font-bold text-gray-800 uppercase tracking-wider font-sans">
                      {printAppointment.doctorName || 'Dr. Faisal Khan'}
                    </p>
                    <p className="text-[9px] text-gray-400 font-sans">Authorized Digital Signature / دستخط</p>
                  </div>
                </div>

              </div>

              {/* Close tip for print */}
              <div className="bg-slate-50 p-4 border-t border-gray-100 text-center text-[10px] text-gray-400 font-sans print:hidden">
                Print layout has been optimized for standard clinical A4/Receipt paper. Use your browser print dialogue.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
