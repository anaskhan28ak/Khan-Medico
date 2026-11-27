import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import BookingForm from './components/BookingForm';
import SymptomChecker from './components/SymptomChecker';
import SymptomAnalyzer from './components/SymptomAnalyzer';
import DietPlanner from './components/DietPlanner';
import Portal from './components/Portal';
import ServicesSection from './components/ServicesSection';
import DoctorCard from './components/DoctorCard';
import FAQSection from './components/FAQSection';
import ContactSection from './components/ContactSection';
import { UserProfile, Appointment } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Star, Phone, Activity, Bot, MessageSquare, X, 
  Send, ShieldAlert, Shield, Heart, HeartHandshake, CheckSquare
} from 'lucide-react';

const typingContainerVariants = {
  start: {
    transition: {
      staggerChildren: 0.12,
    },
  },
  end: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const typingDotVariants = {
  start: {
    y: '0%',
  },
  end: {
    y: '-60%',
  },
};

const typingDotTransition = {
  duration: 0.4,
  repeat: Infinity,
  repeatType: 'reverse' as const,
  ease: 'easeInOut',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Floating Chat Widget state
  const [floatingChatOpen, setFloatingChatOpen] = useState(false);
  const [floatingInput, setFloatingInput] = useState('');
  const [floatingMessages, setFloatingMessages] = useState<any[]>([
    {
      id: 'f-1',
      role: 'assistant',
      content: 'Hi! I am the Khan MediCare Floating Assistant. Ask me clinic questions, operational timings, or get help with scheduling consultations anytime!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isFloatingLoading, setIsFloatingLoading] = useState(false);

  // Initialize slots database with realistic clinic entries
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 'apt-pre-1',
      doctorId: 'doc-faisal',
      doctorName: 'Dr. Faisal Khan',
      patientName: 'Zain Khan',
      patientPhone: '03001122334',
      patientEmail: 'zain.khan@gmail.com',
      service: 'General Consultation',
      date: '2026-07-16',
      time: '10:30 AM',
      notes: 'Experiencing mild chest tightness after light exercise.',
      symptoms: 'Chest tension, fatigue',
      status: 'confirmed'
    },
    {
      id: 'apt-pre-2',
      doctorId: 'doc-aisha',
      doctorName: 'Dr. Aisha Khan',
      patientName: 'Amina Bibi (Parent)',
      patientPhone: '03009988776',
      patientEmail: 'amina.bibi@yahoo.com',
      service: 'Child Health',
      date: '2026-07-15',
      time: '11:00 AM',
      notes: 'Need standard 12-month immunizations booster.',
      symptoms: 'Routine checkup and booster dose',
      status: 'pending'
    }
  ]);

  // Appointment complete registration callback
  const handleBookingComplete = (newApt: Appointment) => {
    setAppointments(prev => [newApt, ...prev]);
  };

  // Helper to prefill booking parameters when clicking CTAs
  const [prefilledDocId, setPrefilledDocId] = useState<string | undefined>(undefined);

  const handleBookWithDoctor = (docId: string) => {
    setPrefilledDocId(docId);
    setActiveTab('booking');
  };

  const handleBookWithService = (serviceName: string) => {
    setPrefilledDocId(undefined); // Reset specific doctor prefill, let user select
    setActiveTab('booking');
  };

  // Floating helper prompt dispatch
  const handleSendFloatingMessage = async (e?: React.FormEvent, customContent?: string) => {
    if (e) e.preventDefault();
    const finalContent = customContent !== undefined ? customContent : floatingInput;
    if (!finalContent.trim() || isFloatingLoading) return;

    const userMsg = {
      id: `fuser-${Date.now()}`,
      role: 'user',
      content: finalContent,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setFloatingMessages(prev => [...prev, userMsg]);
    if (customContent === undefined) {
      setFloatingInput('');
    }
    setIsFloatingLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg.content,
          mode: 'health-assistant',
          history: floatingMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();

      const assistantMsg = {
        id: `fassistant-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'I apologize, but I could not compute a reply right now.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setFloatingMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      const errMsg = {
        id: `ferr-${Date.now()}`,
        role: 'assistant',
        content: 'I could not connect to our medical database. Please try again soon.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setFloatingMessages(prev => [...prev, errMsg]);
    } finally {
      setIsFloatingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-800 flex flex-col justify-between" id="app-viewport">
      
      {/* Dynamic Emergency top notification alert ribbon */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-800 py-2.5 px-4 text-white text-xs text-center font-medium flex items-center justify-center space-x-2 gap-y-1 flex-wrap z-40">
        <span className="bg-emerald-500 text-[10px] font-bold text-white px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">Live</span>
        <p>Google Rated ⭐ 5.0 Clinic — Need urgent assistance? Call patient helpdesk directly at **03002416897**.</p>
      </div>

      {/* Primary Header navbar */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
      />

      {/* Main Container viewport router */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          
          {/* HOME VIEW */}
          {activeTab === 'home' && (
            <motion.div
              key="home-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <Hero 
                onBookClick={() => setActiveTab('booking')}
                onSymptomClick={() => setActiveTab('ai-triage')} // Links to the NEW Symptom Triage Analyzer
                onExploreServices={() => setActiveTab('services')}
              />

              {/* Grid bento choosers */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* AI Clinic Companion */}
                <div className="bg-linear-to-tr from-emerald-950 to-slate-900 text-white rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-sans text-xs font-semibold text-emerald-300">Intelligent Diagnosis Assistance</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-sans font-extrabold text-2xl tracking-tight">Active Symptom Checker</h3>
                    <p className="text-sm text-gray-400">
                      Experiencing fatigue, dizziness, or blood glucose issues? Feed symptoms to our virtual counselor for quick triage and appropriate doctor allocation.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('ai-triage')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    Launch AI Console
                  </button>
                </div>

                {/* Patient Portal Card helper */}
                <div className="bg-linear-to-tr from-blue-950 to-slate-900 text-white rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <Activity className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-sans text-xs font-semibold text-blue-300">ISO 27001 Secure Portal</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-sans font-extrabold text-2xl tracking-tight">Secure Patient Medical Portal</h3>
                    <p className="text-sm text-gray-400">
                      Access digital prescription sheets, blood lipid pathology reports, or review cardiologist advice instantly on your dynamic dashboard.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('portal')}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    Go to Patient Portal
                  </button>
                </div>

              </div>

              {/* Inline Sections */}
              <ServicesSection onBookService={handleBookWithService} />
              <DoctorCard onBookDoctor={handleBookWithDoctor} />
              <FAQSection />
              <ContactSection />
            </motion.div>
          )}

          {/* SERVICES VIEW */}
          {activeTab === 'services' && (
            <motion.div
              key="services-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <ServicesSection onBookService={handleBookWithService} />
            </motion.div>
          )}

          {/* DOCTORS VIEW */}
          {activeTab === 'doctors' && (
            <motion.div
              key="doctors-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <DoctorCard onBookDoctor={handleBookWithDoctor} />
            </motion.div>
          )}

          {/* BOOKING VIEW */}
          {activeTab === 'booking' && (
            <motion.div
              key="booking-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-12 bg-gray-50/50"
            >
              <BookingForm 
                onBookingComplete={handleBookingComplete} 
                initialDoctorId={prefilledDocId}
              />
            </motion.div>
          )}

          {/* AI TRIAGE VIEW */}
          {activeTab === 'ai-triage' && (
            <motion.div
              key="ai-triage-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-12 bg-gray-50/50"
            >
              <SymptomAnalyzer 
                onBookingComplete={handleBookingComplete} 
                setActiveTab={setActiveTab} 
              />
            </motion.div>
          )}

          {/* DIET PLANNER VIEW */}
          {activeTab === 'diet-planner' && (
            <motion.div
              key="diet-planner-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-12 bg-gray-50/50"
            >
              <DietPlanner appointments={appointments} currentUser={currentUser} />
            </motion.div>
          )}

          {/* PORTAL VIEW */}
          {activeTab === 'portal' && (
            <motion.div
              key="portal-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-12 bg-gray-50/50"
            >
              <Portal 
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                appointments={appointments}
                setAppointments={setAppointments}
              />
            </motion.div>
          )}

          {/* CONTACT VIEW */}
          {activeTab === 'contact' && (
            <motion.div
              key="contact-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <ContactSection />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Clinic Footer */}
      <footer className="bg-slate-900 text-gray-400 py-12 border-t border-gray-800 mt-16 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-white font-sans font-bold text-lg">
              <Activity className="w-5 h-5 text-blue-500 animate-pulse" />
              <span>Khan MediCare Clinic</span>
            </div>
            <p className="leading-relaxed">
              Premium medical treatments and dynamic wellness counseling intelligently integrated to improve clinic workflows and patient satisfaction.
            </p>
            <p className="text-[10px] text-gray-500 font-mono">Google Rated ⭐ 5.0/5 Clinic</p>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-white uppercase tracking-wider text-[10px]">Medical Services</p>
            <ul className="space-y-1.5">
              <li>General Consultation</li>
              <li>Child Immunization</li>
              <li>Women's Gynecology Care</li>
              <li>Blood Pressure & Lipids Triage</li>
              <li>Diabetes Management</li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-white uppercase tracking-wider text-[10px]">Quick Navigation</p>
            <ul className="space-y-1.5">
              <li className="cursor-pointer hover:text-white transition-colors" onClick={() => setActiveTab('home')}>Home</li>
              <li className="cursor-pointer hover:text-white transition-colors" onClick={() => setActiveTab('services')}>Services</li>
              <li className="cursor-pointer hover:text-white transition-colors" onClick={() => setActiveTab('doctors')}>Doctors panel</li>
              <li className="cursor-pointer hover:text-white transition-colors" onClick={() => setActiveTab('booking')}>Appointment booker</li>
              <li className="cursor-pointer hover:text-white transition-colors" onClick={() => setActiveTab('portal')}>Patient portal login</li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-white uppercase tracking-wider text-[10px]">Security Certification</p>
            <p className="leading-relaxed">
              Medical records and patient data are locked with ISO 27001 secure server cryptography rules.
            </p>
            <div className="flex items-center space-x-2 text-[10px] text-emerald-400 font-mono font-bold">
              <Shield className="w-4 h-4" />
              <span>Active Encryption Certified</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-gray-800 text-center text-gray-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Khan MediCare Clinic. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="#privacy" className="hover:text-white">Privacy Policy</a>
            <a href="#terms" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* FLOATING AI HEALTH CHAT WIDGET */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {floatingChatOpen ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col h-[440px] mb-4"
              id="floating-chat-container"
            >
              {/* Chat Widget Header */}
              <div className="bg-blue-600 p-4 text-white flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                    <Bot className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h5 className="font-sans font-bold text-sm leading-normal">Virtual Health Assistant</h5>
                    <span className="block text-[10px] text-emerald-300 font-mono">● Active Clinic Guide</span>
                  </div>
                </div>
                <button 
                  onClick={() => setFloatingChatOpen(false)}
                  className="p-1 rounded-full hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Message Logs */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
                {floatingMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isFloatingLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex items-start space-x-2 max-w-[85%]">
                      <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/60">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-gray-800 rounded-tl-none space-y-1 shadow-2xs">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] text-gray-500 font-medium">Assistant is typing</span>
                          <motion.div
                            variants={typingContainerVariants}
                            initial="start"
                            animate="end"
                            className="flex items-center space-x-1 py-0.5"
                          >
                            <motion.span
                              variants={typingDotVariants}
                              transition={typingDotTransition}
                              className="w-1.5 h-1.5 bg-blue-600 rounded-full inline-block"
                            />
                            <motion.span
                              variants={typingDotVariants}
                              transition={typingDotTransition}
                              className="w-1.5 h-1.5 bg-blue-600 rounded-full inline-block"
                            />
                            <motion.span
                              variants={typingDotVariants}
                              transition={typingDotTransition}
                              className="w-1.5 h-1.5 bg-blue-600 rounded-full inline-block"
                            />
                          </motion.div>
                        </div>
                        <span className="block text-[9px] text-gray-400">Reading medical registers...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
              
              {/* Suggested Prompts row */}
              <div className="px-3.5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0" id="chat-suggested-prompts-container">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-sans shrink-0">Try asking:</span>
                <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-0.5">
                  {['What are your hours?', 'How to book?', 'Clinic address?'].map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendFloatingMessage(undefined, promptText)}
                      disabled={isFloatingLoading}
                      className="whitespace-nowrap text-[10px] font-bold text-blue-600 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-200 px-2.5 py-1.5 rounded-full transition-all cursor-pointer font-sans disabled:opacity-50 shrink-0 shadow-2xs"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendFloatingMessage} className="p-3 border-t border-gray-100 bg-gray-50 flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Ask a health query..."
                  value={floatingInput}
                  onChange={(e) => setFloatingInput(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-blue-600"
                />
                <button 
                  type="submit" 
                  disabled={!floatingInput.trim() || isFloatingLoading}
                  className="p-2.5 rounded-xl bg-blue-600 text-white disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Floating Bubble Button */}
        <button
          onClick={() => setFloatingChatOpen(!floatingChatOpen)}
          className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-200 hover:scale-105 transition-all cursor-pointer z-50 border border-blue-500"
          id="btn-floating-chat-bubble"
        >
          {floatingChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

    </div>
  );
}
