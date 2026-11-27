import React, { useState } from 'react';
import { Calendar, User, Clock, FileText, CheckCircle, ArrowLeft, ArrowRight, Activity, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Doctor, Service, Appointment } from '../types';
import { doctors } from '../data/doctors';
import { services } from '../data/services';

interface BookingFormProps {
  onBookingComplete: (appointment: Appointment) => void;
  initialDoctorId?: string;
}

export default function BookingForm({ onBookingComplete, initialDoctorId }: BookingFormProps) {
  const [step, setStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(
    initialDoctorId ? doctors.find(d => d.id === initialDoctorId) || null : null
  );
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [notes, setNotes] = useState('');
  
  // Available timeslots
  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  // Auto-fill recommendation trigger based on symptoms using AI
  const [isAiConsulting, setIsAiConsulting] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const handleAiRecommend = async () => {
    if (!symptoms) return;
    setIsAiConsulting(true);
    setAiRecommendation(null);
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Based on these symptoms: "${symptoms}", recommend the best doctor and explain why briefly.`,
          mode: 'symptom-checker',
        }),
      });
      const data = await response.json();
      if (data.text) {
        setAiRecommendation(data.text);
      }
    } catch (err) {
      console.error(err);
      setAiRecommendation('We recommend consulting Dr. Faisal Khan (Senior General Medicine) for initial triage and assessment.');
    } finally {
      setIsAiConsulting(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1 && (!selectedDoctor || !selectedService)) return;
    if (step === 2 && (!bookingDate || !bookingTime)) return;
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !patientPhone || !patientEmail) return;

    const newAppointment: Appointment = {
      id: `apt-${Math.random().toString(36).substring(2, 9)}`,
      doctorId: selectedDoctor?.id || '',
      doctorName: selectedDoctor?.name || '',
      patientName,
      patientPhone,
      patientEmail,
      service: selectedService?.name || '',
      date: bookingDate,
      time: bookingTime,
      notes: notes,
      symptoms: symptoms,
      status: 'pending',
    };

    onBookingComplete(newAppointment);
    setStep(4); // Success step
  };

  const handleReset = () => {
    setStep(1);
    setSelectedDoctor(null);
    setSelectedService(null);
    setBookingDate('');
    setBookingTime('');
    setPatientName('');
    setPatientPhone('');
    setPatientEmail('');
    setSymptoms('');
    setNotes('');
    setAiRecommendation(null);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden" id="booking-container">
      {/* Form Progress Bar */}
      {step < 4 && (
        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Step {step} of 3 / مرحلہ {step} از ۳</span>
            <span className="text-xs text-gray-400">|</span>
            <span className="text-xs font-semibold text-gray-500">
              {step === 1 && 'Select Consultant & Service / ڈاکٹر اور سروس کا انتخاب'}
              {step === 2 && 'Choose Date & Time Slot / تاریخ اور وقت کا انتخاب'}
              {step === 3 && 'Verify & Submit / تصدیق اور جمع کریں'}
            </span>
          </div>
          <div className="w-32 bg-gray-200 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="p-6 sm:p-10">
        <AnimatePresence mode="wait">
          {/* STEP 1: SELECT DOCTOR & SERVICE */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-sans font-bold text-2xl text-gray-900 flex items-center gap-2">
                  <User className="w-6 h-6 text-blue-600" /> Choose Your Doctor / ڈاکٹر کا انتخاب کریں
                </h2>
                <p className="text-sm text-gray-500 mt-1">Select from our panel of senior specialists. / ہمارے ماہر ڈاکٹرز کے پینل سے کسی ایک کا انتخاب کریں۔</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoctor(doc)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center space-x-4 transition-all ${
                      selectedDoctor?.id === doc.id
                        ? 'border-blue-600 bg-blue-50/30'
                        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/30'
                    }`}
                  >
                    <img src={doc.image} alt={doc.name} className="w-12 h-12 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-sans font-bold text-sm text-gray-900">{doc.name}</h4>
                      <p className="text-xs font-semibold text-blue-600 leading-normal">{doc.specialty}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Exp / تجربہ: {doc.experience}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h2 className="font-sans font-bold text-2xl text-gray-900 flex items-center gap-2">
                  <Activity className="w-6 h-6 text-blue-600" /> Select Medical Service / سروس منتخب کریں
                </h2>
                <p className="text-sm text-gray-500 mt-1">Select the relevant category or consultation slot. / متعلقہ شعبہ یا معائنے کا وقت منتخب کریں۔</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    onClick={() => setSelectedService(srv)}
                    className={`p-3.5 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${
                      selectedService?.id === srv.id
                        ? 'border-blue-600 bg-blue-50/20'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-sans font-bold text-xs text-gray-900">{srv.name}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">{srv.category} • {srv.duration}</p>
                    </div>
                    {srv.price && (
                      <span className="text-xs font-bold text-blue-600">{srv.price}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-6">
                <button
                  onClick={handleNextStep}
                  disabled={!selectedDoctor || !selectedService}
                  className={`flex items-center gap-1.5 px-6 py-3 rounded-xl font-sans font-semibold text-sm transition-all ${
                    selectedDoctor && selectedService
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                  id="btn-step1-next"
                >
                  <span>Select Time / وقت منتخب کریں</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: CHOOSE DATE & TIME */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-sans font-bold text-2xl text-gray-900 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-blue-600" /> Choose Date & Time / تاریخ اور وقت کا انتخاب
                </h2>
                <p className="text-sm text-gray-500 mt-1">Consultation hours are scheduled by availability. / ڈاکٹر کے دستیاب اوقات کے مطابق وقت منتخب کریں۔</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Date input */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Select Date / تاریخ منتخب کریں</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-800 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    required
                  />
                  {selectedDoctor && (
                    <div className="mt-3 p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-600 space-y-1">
                      <p className="font-bold text-gray-700">Consultant availability / ڈاکٹر کی دستیابی:</p>
                      <p>{selectedDoctor.name} is available on / دستیاب دن: <span className="font-semibold text-blue-600">{selectedDoctor.availability.join(', ')}</span></p>
                    </div>
                  )}
                </div>

                {/* Time Slots */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Available Slots / دستیاب وقت</label>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setBookingTime(time)}
                        className={`py-2 px-1 rounded-lg border text-center text-xs font-semibold transition-all ${
                          bookingTime === time
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-gray-100">
                <button
                  onClick={handlePrevStep}
                  className="flex items-center gap-1.5 px-5 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-sans font-semibold text-sm transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back / پیچھے</span>
                </button>

                <button
                  onClick={handleNextStep}
                  disabled={!bookingDate || !bookingTime}
                  className={`flex items-center gap-1.5 px-6 py-3 rounded-xl font-sans font-semibold text-sm transition-all ${
                    bookingDate && bookingTime
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                  id="btn-step2-next"
                >
                  <span>Patient Info / مریض کی معلومات</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: PATIENT INFO & SUMMARY */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="font-sans font-bold text-2xl text-gray-900 flex items-center gap-2">
                    <FileText className="w-6 h-6 text-blue-600" /> Patient Details & Symptoms / مریض کی معلومات اور علامات
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">Please fill correct contact and clinical notes below. / براہ کرم نیچے رابطہ اور علامات کی تفصیلات درج کریں۔</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Full Name / پورا نام</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Faisal Khan"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="text-[10px] text-gray-400">Try / مثلاً:</span>
                      <button type="button" onClick={() => setPatientName('Zain Khan')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">Zain Khan</button>
                      <button type="button" onClick={() => setPatientName('Amina Bibi')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">Amina Bibi</button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number / فون نمبر</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 03001234567"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="text-[10px] text-gray-400">Try / مثلاً:</span>
                      <button type="button" onClick={() => setPatientPhone('03001122334')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">03001122334</button>
                      <button type="button" onClick={() => setPatientPhone('03009988776')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">03009988776</button>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email Address / ای میل پتہ</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. patient@care.com"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="text-[10px] text-gray-400">Try / مثلاً:</span>
                      <button type="button" onClick={() => setPatientEmail('zain.khan@gmail.com')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">zain.khan@gmail.com</button>
                      <button type="button" onClick={() => setPatientEmail('amina.bibi@yahoo.com')} className="text-[10px] text-blue-600 hover:underline bg-blue-50/50 px-1.5 py-0.5 rounded font-medium">amina.bibi@yahoo.com</button>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Describe Symptoms / Reasons for Visit / علامات یا آنے کی وجہ</label>
                      <button
                        type="button"
                        onClick={handleAiRecommend}
                        disabled={!symptoms || isAiConsulting}
                        className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-md flex items-center space-x-1 disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isAiConsulting ? 'Consulting... / تفتیش جاری' : 'AI Recommend Specialist / ماہر ڈاکٹر تجویز کریں'}</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="e.g. Frequent chest tightness, shortness of breath, mild dry cough..."
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />

                    {aiRecommendation && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900"
                      >
                        <p className="font-bold mb-1 flex items-center space-x-1">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                          <span>AI Specialist Insight / اے آئی ماہر کی رائے:</span>
                        </p>
                        <p className="leading-relaxed">{aiRecommendation}</p>
                      </motion.div>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Additional Notes (Optional) / اضافی معلومات (اختیاری)</label>
                    <input
                      type="text"
                      placeholder="e.g. Need wheelchair assistance..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>

                {/* Summary Box */}
                <div className="bg-blue-50/50 rounded-2xl border border-blue-100 p-4 space-y-2 text-xs">
                  <p className="font-bold text-blue-800 text-sm">Consultation Summary / معائنے کا خلاصہ</p>
                  <div className="grid grid-cols-2 gap-y-1 text-gray-600">
                    <p><span className="font-semibold text-gray-800">Specialist / ڈاکٹر:</span> {selectedDoctor?.name}</p>
                    <p><span className="font-semibold text-gray-800">Service / سروس:</span> {selectedService?.name}</p>
                    <p><span className="font-semibold text-gray-800">Date / تاریخ:</span> {bookingDate}</p>
                    <p><span className="font-semibold text-gray-800">Time / وقت:</span> {bookingTime}</p>
                  </div>
                </div>

                <div className="flex justify-between pt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="flex items-center gap-1.5 px-5 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-sans font-semibold text-sm transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back / پیچھے</span>
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-semibold text-sm shadow-md transition-all"
                    id="btn-booking-submit"
                  >
                    <span>Confirm Booking / بکنگ پکی کریں</span>
                    <CheckCircle className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* STEP 4: SUCCESS OVERLAY */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-10 space-y-6"
            >
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md shadow-emerald-100">
                <CheckCircle className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="font-sans font-extrabold text-3xl text-gray-900">Slot Reserved Successfully! / بکنگ کامیابی سے ہو گئی ہے!</h2>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  Your appointment slot at Khan MediCare Clinic has been held. You can track this status or update medical details on your <strong>Patient Portal</strong> dashboard. <br />
                  <span className="text-xs text-gray-400 mt-1 block">خان میڈیکیئر کلینک میں آپ کی اپوائنٹمنٹ بک کر لی گئی ہے۔ آپ پیشنٹ پورٹل پر جا کر اپنی معلومات دیکھ سکتے ہیں۔</span>
                </p>
              </div>

              <div className="inline-block bg-gray-50 border border-gray-100 rounded-2xl p-6 text-left max-w-sm w-full mx-auto space-y-2.5 font-sans">
                <div className="flex justify-between text-xs text-gray-500 border-b border-gray-200/60 pb-1.5">
                  <span>PATIENT NAME / مریض کا نام</span>
                  <span className="font-bold text-gray-800">{patientName}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 border-b border-gray-200/60 pb-1.5">
                  <span>DOCTOR / ڈاکٹر</span>
                  <span className="font-bold text-gray-800">{selectedDoctor?.name}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 border-b border-gray-200/60 pb-1.5">
                  <span>SERVICE / سروس</span>
                  <span className="font-bold text-blue-600">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>DATE & TIME / تاریخ اور وقت</span>
                  <span className="font-bold text-emerald-600">{bookingDate} @ {bookingTime}</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-sm font-semibold shadow-md transition-colors cursor-pointer"
                  id="btn-booking-done"
                >
                  Book Another slot / مزید بکنگ کریں
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
