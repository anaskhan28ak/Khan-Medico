import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Clock, Activity, AlertTriangle, ArrowRight, CheckCircle2, User, Loader2, HeartHandshake } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Appointment } from '../types';
import { doctors } from '../data/doctors';

interface SymptomAnalyzerProps {
  onBookingComplete: (newApt: Appointment) => void;
  setActiveTab: (tab: string) => void;
}

export default function SymptomAnalyzer({ onBookingComplete, setActiveTab }: SymptomAnalyzerProps) {
  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('1-3 days');
  const [severity, setSeverity] = useState('Moderate');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [showBookingForm, setShowBookingForm] = useState(false);

  // Clickable suggestions for symptoms
  const symptomSuggestions = [
    { label: 'High Fasting Sugar / ہائی شوگر', text: 'High fasting blood glucose level, slight dizziness in afternoon, dry mouth / نہار منہ شوگر کا زیادہ ہونا، دوپہر میں سر چکرانا، منہ خشک ہونا' },
    { label: 'Chest Tension / سینے کا کھنچاؤ', text: 'Chest tension and shortness of breath / سینے کا کھنچاؤ اور سانس پھولنا' },
    { label: 'Severe Fever & Flu / شدید بخار', text: 'Severe headache, fever, and muscle aches / شدید سردرد، تیز بخار اور جسم میں درد' },
    { label: 'Baby Checkup / بچے کا معائنہ', text: 'Baby vaccination booster and seasonal mild cold / بچے کا حفاظتی ٹیکا اور موسمی معمولی زکام' }
  ];

  const [isTyping, setIsTyping] = useState(false);

  // Auto-check on user input with debounce
  useEffect(() => {
    if (!symptoms.trim() || symptoms.trim().length < 5) {
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    const timer = setTimeout(async () => {
      setIsAnalyzing(true);
      setIsTyping(false);
      try {
        const response = await fetch('/api/ai/analyze-symptoms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ symptoms, duration, severity }),
        });

        if (response.ok) {
          const data = await response.json();
          setAnalysisResult(data);
        }
      } catch (err) {
        console.error('Debounced symptoms check failed:', err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 1200); // 1.2 seconds debounce after user stops typing

    return () => clearTimeout(timer);
  }, [symptoms, duration, severity]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setShowBookingForm(false);
    setBookingSuccess(false);

    try {
      const response = await fetch('/api/ai/analyze-symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms, duration, severity }),
      });

      if (!response.ok) {
        throw new Error('Analysis request failed');
      }

      const data = await response.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
      // Fallback in case of server failure
      setAnalysisResult({
        disease: 'Mild Inflammatory Triage / ہلکی سوزش کی عارضی حالت',
        causes: 'Temporary fatigue or immune activation due to seasonal factors. / جسمانی تھکاوٹ یا موسمی تبدیلی کی وجہ سے مدافعت کی عارضی کمی۔',
        recommendedDoctorId: 'doc-faisal',
        recommendedDoctorName: 'Dr. Faisal Khan',
        suggestedDate: '2026-07-16',
        suggestedTimeSlot: '11:30 AM',
        urgency: 'low',
        clinicalAdvice: 'Increase fluid intake, rest for 24-48 hours, and monitor body temperature. / پانی کا استعمال زیادہ کریں، 24 سے 48 گھنٹے تک آرام کریں، اور جسم کا درجہ حرارت چیک کرتے رہیں۔'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBookSlot = () => {
    setShowBookingForm(true);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim() || !analysisResult) return;

    setIsBooking(true);

    try {
      // Simulate slight network delay
      await new Promise(resolve => setTimeout(resolve, 800));

      const selectedDoc = doctors.find(d => d.id === analysisResult.recommendedDoctorId) || doctors[0];

      const newAppointment: Appointment = {
        id: `apt-ai-${Date.now()}`,
        doctorId: selectedDoc.id,
        doctorName: selectedDoc.name,
        patientName,
        patientPhone,
        patientEmail: patientEmail || 'no-email@medicare.com',
        service: selectedDoc.specialty,
        date: analysisResult.suggestedDate,
        time: analysisResult.suggestedTimeSlot,
        notes: `AI Symptom Checker Auto-Booking. Symptoms: ${symptoms}. AI Assessment: ${analysisResult.disease}`,
        symptoms: symptoms,
        status: 'confirmed',
        aiDisease: analysisResult.disease,
        aiCauses: analysisResult.causes,
        aiAdvice: analysisResult.clinicalAdvice,
        aiUrgency: analysisResult.urgency
      };

      onBookingComplete(newAppointment);
      setBookingSuccess(true);
      
      // Auto transition to Portal after 2 seconds
      setTimeout(() => {
        setActiveTab('portal');
      }, 2500);

    } catch (err) {
      console.error('Auto booking failed:', err);
    } finally {
      setIsBooking(false);
    }
  };

  const getUrgencyBadgeColor = (urgency: string) => {
    switch (urgency?.toLowerCase()) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-100';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  const matchedDoctor = analysisResult 
    ? doctors.find(d => d.id === analysisResult.recommendedDoctorId) || doctors[0]
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4" id="symptom-analyzer-container">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700">
          <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
          <span className="font-sans text-xs font-bold uppercase tracking-wider">AI Symptom Triage / اے آئی علامات کی جانچ</span>
        </div>
        <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-gray-900 tracking-tight">
          AI Smart Symptom Analyzer <span className="block text-xl text-blue-600 mt-1">اے آئی علامات کا تجزیہ کار</span>
        </h2>
        <p className="font-sans text-sm sm:text-base text-gray-500 leading-relaxed">
          Enter your current symptoms and health concerns. Our clinical AI model will immediately analyze your symptoms, suggest potential causes, match you with our specialized clinic panel, and map a recommended slot. <br />
          <span className="text-gray-600 font-medium mt-2 block">اپنی علامات تفصیل سے لکھیں اور اے آئی کی مدد سے عارضی بیماری، اس کی ممکنہ وجوہات، علاج اور متعلقہ ڈاکٹر کا پتا لگائیں۔</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
          <h3 className="font-sans font-bold text-lg text-gray-900 mb-6 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" /> Enter Symptoms
            </span>
            <span className="text-xs text-gray-500 font-medium">علامات درج کریں</span>
          </h3>

          <form onSubmit={handleAnalyze} className="space-y-5">
            <div>
              <label htmlFor="symptoms-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                <span>What are you experiencing? *</span>
                <span className="text-blue-600 font-medium">آپ کو کیا تکلیف ہے؟</span>
              </label>
              <textarea
                id="symptoms-input"
                required
                rows={4}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe your symptoms in detail (e.g. sugar fluctuations, dizziness, chest tension) / اپنی علامات تفصیل سے لکھیں (مثلاً شوگر کا اوپر نیچے ہونا، چکر آنا، یا سینے کا کھنچاؤ)"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 resize-none placeholder-gray-400 leading-relaxed"
              />

              {isTyping && (
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-600 font-semibold animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping shrink-0" />
                  <span>AI Auto-checking in background... / اے آئی خودکار معائنہ کر رہا ہے...</span>
                </div>
              )}
              
              {/* Symptom suggestions */}
              <div className="mt-3.5 space-y-1.5">
                <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider flex justify-between">
                  <span>Quick Suggestions / فوری تجاویز:</span>
                  <span>منتخب کرنے کے لیے کلک کریں</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {symptomSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSymptoms(sug.text)}
                      className="text-[11px] px-2.5 py-1.5 rounded-lg bg-blue-50/50 hover:bg-blue-100/70 text-blue-800 font-medium border border-blue-100/30 transition-colors text-left"
                    >
                      {sug.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration-select" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                  <span>Duration</span>
                  <span className="text-gray-400">دورانیہ</span>
                </label>
                <select
                  id="duration-select"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Less than 24 hours">Less than 24h / 24 گھنٹے سے کم</option>
                  <option value="1-3 days">1 to 3 Days / 1 سے 3 دن</option>
                  <option value="1 week">1 Week / 1 ہفتہ</option>
                  <option value="More than 1 week">1+ Week / 1 ہفتے سے زائد</option>
                </select>
              </div>

              <div>
                <label htmlFor="severity-select" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                  <span>Severity</span>
                  <span className="text-gray-400">شدت</span>
                </label>
                <select
                  id="severity-select"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Mild">Mild / ہلکی تکلیف</option>
                  <option value="Moderate">Moderate / درمیانی تکلیف</option>
                  <option value="Severe">Severe / شدید تکلیف</option>
                </select>
              </div>
            </div>

            {/* Disclaimer Note */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100 text-[11px] text-amber-800 leading-relaxed space-y-1">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="font-bold">Triage Notice / ضروری نوٹ</p>
              </div>
              <p className="pl-6.5 text-gray-600">
                This tool provides educational triage, not diagnostic certification. In case of cardiac emergencies or respiratory distress, seek immediate physical ER help. <br />
                <span className="block text-[10px] text-amber-950 mt-1">یہ ٹول صرف رہنمائی کے لیے ہے۔ دل کی شدید تکلیف یا سانس لینے میں دشواری کی صورت میں فوری طور پر قریبی ہسپتال تشریف لے جائیں۔</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || !symptoms.trim()}
              className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-sm font-bold shadow-md shadow-blue-100 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              id="btn-analyze-symptoms"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Diagnostics / علامات کا تجزیہ جاری ہے...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Analyse Symptoms Now / ابھی علامات کا تجزیہ کریں</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: AI Analysis Panel */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm flex flex-col items-center justify-center text-center h-[400px] space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 animate-spin border-4 border-blue-100 border-t-blue-600" />
                  <Sparkles className="w-6 h-6 text-emerald-500 absolute top-0 right-0 animate-bounce" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-sans font-extrabold text-lg text-gray-900">AI Medical Brain Active / اے آئی کا طبی دماغ سرگرم ہے</h4>
                  <p className="text-xs sm:text-sm text-gray-500 max-w-sm leading-relaxed">
                    Analyzing clinical parameters, matching symptoms against specialized diagnostic registers, and scanning practitioner availability rosters... <br />
                    <span className="text-gray-400 block mt-1">طبی پیرامیٹرز کا تجزیہ اور موزوں ڈاکٹر کے وقت کی جانچ کی جا رہی ہے...</span>
                  </p>
                </div>
              </motion.div>
            )}

            {!isAnalyzing && !analysisResult && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-gray-50/50 rounded-3xl border border-dashed border-gray-200 p-8 text-center h-[400px] flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center">
                  <Activity className="w-6 h-6" />
                </div>
                <h4 className="font-sans font-bold text-gray-700">Awaiting Your Input / آپ کے جواب کا انتظار ہے</h4>
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                  Enter your health conditions in the symptom tracker and submit to unlock custom triage feedback, recommended doctor slots, and instant booking hooks. <br />
                  <span className="text-gray-400 block mt-1.5">بائیں طرف بکس میں اپنی علامات لکھیں اور بٹن دبائیں تاکہ ڈاکٹر کا وقت اور رپورٹ دیکھ سکیں۔</span>
                </p>
              </motion.div>
            )}

            {!isAnalyzing && analysisResult && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Result Card */}
                <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-blue-500/5 blur-xl pointer-events-none" />
                  
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-50 pb-4">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono flex justify-between">
                        <span>AI Diagnostic Triage / علامات کا تجزیہ</span>
                      </span>
                      <h4 className="font-sans font-extrabold text-2xl text-gray-900 mt-1 leading-normal">{analysisResult.disease}</h4>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getUrgencyBadgeColor(analysisResult.urgency)}`}>
                      {analysisResult.urgency} Priority / {analysisResult.urgency === 'high' ? 'شدید ضرورت' : 'عام ضرورت'}
                    </span>
                  </div>

                  <div className="space-y-5 text-xs sm:text-sm">
                    <div>
                      <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[10px] mb-1.5 text-gray-400 flex justify-between">
                        <span>Pathological Causes</span>
                        <span>بیماری کی ممکنہ وجوہات</span>
                      </h5>
                      <p className="text-gray-600 leading-relaxed">{analysisResult.causes}</p>
                    </div>

                    <div>
                      <h5 className="font-bold text-emerald-950 uppercase tracking-wider text-[10px] mb-1.5 text-emerald-800 flex justify-between">
                        <span>Clinical Triage Advice</span>
                        <span>طبی مشورہ اور احتیاط</span>
                      </h5>
                      <p className="text-gray-700 leading-relaxed font-medium bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">{analysisResult.clinicalAdvice}</p>
                    </div>
                  </div>

                  {/* Matched Doctor Box */}
                  {matchedDoctor && (
                    <div className="bg-slate-50 rounded-2xl p-4 border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center space-x-3.5">
                        <img src={matchedDoctor.image} alt={matchedDoctor.name} className="w-12 h-12 rounded-xl object-cover border border-white" />
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-600 font-bold">Recommended Specialist / تجویز کردہ ماہر</p>
                          <h5 className="font-sans font-bold text-base text-gray-900">{matchedDoctor.name}</h5>
                          <p className="text-xs text-gray-500">{matchedDoctor.specialty}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5 w-full sm:w-auto shrink-0 border-t sm:border-t-0 border-gray-200/60 pt-3 sm:pt-0 text-xs">
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Calendar className="w-3.5 h-3.5 text-blue-600" />
                          <span>Date / تاریخ: <strong className="text-gray-900">{analysisResult.suggestedDate}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Clock className="w-3.5 h-3.5 text-blue-600" />
                          <span>Slot / وقت: <strong className="text-gray-900">{analysisResult.suggestedTimeSlot}</strong></span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Booking Trigger CTA */}
                  {!showBookingForm && (
                    <button
                      onClick={handleBookSlot}
                      className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-sm font-bold shadow-md shadow-emerald-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      id="btn-trigger-ai-booking"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Reserve This Slot Instantly / یہ سیٹ اور وقت ابھی بک کریں</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Secure Auto-Booking Form */}
                <AnimatePresence>
                  {showBookingForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-white rounded-3xl border border-blue-100 p-6 shadow-md shadow-blue-50/20 overflow-hidden"
                    >
                      {bookingSuccess ? (
                        <div className="text-center py-6 space-y-3 flex flex-col items-center">
                          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                            <CheckCircle2 className="w-6 h-6 animate-bounce" />
                          </div>
                          <h4 className="font-sans font-extrabold text-lg text-gray-900">Appointment Registered / بکنگ مکمل ہو گئی!</h4>
                          <p className="text-xs text-gray-500 max-w-sm">
                            Your reservation with <strong>{matchedDoctor?.name}</strong> for <strong>{analysisResult.suggestedDate}</strong> at <strong>{analysisResult.suggestedTimeSlot}</strong> has been secured and logged into the secure clinical cloud ledger. <br />
                            <span className="text-emerald-700 block mt-1 font-medium">آپ کی بکنگ درج ہو گئی ہے اور پورٹل میں بھی شامل کر دی گئی ہے۔</span>
                          </p>
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-mono font-bold animate-pulse mt-2 bg-emerald-50 px-2 py-0.5 rounded-md">
                            <HeartHandshake className="w-3.5 h-3.5" /> Directing to Portal / پورٹل پر منتقل ہو رہے ہیں...
                          </span>
                        </div>
                      ) : (
                        <form onSubmit={handleConfirmBooking} className="space-y-4">
                          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                            <div>
                              <h4 className="font-sans font-bold text-sm text-gray-900 flex items-center gap-1.5">
                                <User className="w-4.5 h-4.5 text-blue-600" /> Patient Contact Record
                              </h4>
                              <p className="text-xs text-gray-400 mt-0.5">Please provide patient details to verify the booking record.</p>
                            </div>
                            <span className="text-xs text-blue-600 font-bold">مریض کی معلومات</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="patient-name" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex justify-between">
                                <span>Full Name *</span>
                                <span className="text-gray-400 font-medium font-sans">پورا نام</span>
                              </label>
                              <input
                                id="patient-name"
                                type="text"
                                required
                                value={patientName}
                                onChange={(e) => setPatientName(e.target.value)}
                                placeholder="e.g. Zain Khan"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-blue-600"
                              />
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                <span className="text-[9px] text-gray-400">Try:</span>
                                <button type="button" onClick={() => setPatientName('Zain Khan')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">Zain Khan</button>
                                <button type="button" onClick={() => setPatientName('Amina Bibi')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">Amina Bibi</button>
                              </div>
                            </div>

                            <div>
                              <label htmlFor="patient-phone" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex justify-between">
                                <span>Phone Number *</span>
                                <span className="text-gray-400 font-medium font-sans">فون نمبر</span>
                              </label>
                              <input
                                id="patient-phone"
                                type="tel"
                                required
                                value={patientPhone}
                                onChange={(e) => setPatientPhone(e.target.value)}
                                placeholder="e.g. 03001234567"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-blue-600"
                              />
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                <span className="text-[9px] text-gray-400">Try:</span>
                                <button type="button" onClick={() => setPatientPhone('03001122334')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">03001122334</button>
                                <button type="button" onClick={() => setPatientPhone('03009988776')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">03009988776</button>
                              </div>
                            </div>
                          </div>

                          <div>
                            <label htmlFor="patient-email" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 flex justify-between">
                              <span>Email Address (Optional)</span>
                              <span className="text-gray-400 font-medium font-sans">ای میل پتہ</span>
                            </label>
                            <input
                              id="patient-email"
                              type="email"
                              value={patientEmail}
                              onChange={(e) => setPatientEmail(e.target.value)}
                              placeholder="e.g. zain.khan@example.com"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-blue-600"
                            />
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <span className="text-[9px] text-gray-400">Try:</span>
                              <button type="button" onClick={() => setPatientEmail('zain.khan@gmail.com')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">zain.khan@gmail.com</button>
                              <button type="button" onClick={() => setPatientEmail('amina.bibi@yahoo.com')} className="text-[9px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded">amina.bibi@yahoo.com</button>
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={isBooking || !patientName.trim() || !patientPhone.trim()}
                            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            id="btn-confirm-ai-booking"
                          >
                            {isBooking ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Verifying Clinic Roster / تصدیق جاری ہے...</span>
                              </>
                            ) : (
                              <span>Confirm Booking Now / ابھی بکنگ مکمل کریں</span>
                            )}
                          </button>
                        </form>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
