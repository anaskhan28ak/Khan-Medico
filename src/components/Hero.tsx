import { Calendar, Shield, Sparkles, Star, Users, ArrowRight, Heart } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onBookClick: () => void;
  onSymptomClick: () => void;
  onExploreServices: () => void;
}

export default function Hero({ onBookClick, onSymptomClick, onExploreServices }: HeroProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: 'spring', stiffness: 100, damping: 15 } 
    },
  };

  const stats = [
    { value: '5.0', suffix: '/5', label: 'Google Rating / گوگل ریٹنگ', icon: Star, color: 'text-amber-500 bg-amber-50' },
    { value: '15k', suffix: '+', label: 'Satisfied Patients / مطمئن مریض', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { value: '18+', suffix: ' Yrs', label: 'Senior Expert Team / ماہر ڈاکٹرز', icon: Heart, color: 'text-emerald-600 bg-emerald-50' },
    { value: '100%', suffix: '', label: 'Secure Healthcare / محفوظ علاج', icon: Shield, color: 'text-cyan-600 bg-cyan-50' },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/40 via-white to-white py-12 lg:py-24">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[35rem] h-[35rem] rounded-full bg-blue-200/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-5%] w-[30rem] h-[30rem] rounded-full bg-emerald-200/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Hero Left: Text & CTA */}
          <motion.div 
            className="lg:col-span-7 space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* AI Highlight Tag */}
            <motion.div 
              variants={itemVariants}
              className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 shadow-2xs"
            >
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
              <span className="font-sans text-xs font-semibold text-blue-700">
                AI-Enhanced Smart Clinic Portal / اے آئی سمارٹ کلینک پورٹل
              </span>
            </motion.div>

            {/* Hero Heading */}
            <motion.div variants={itemVariants} className="space-y-4">
              <h1 className="font-sans font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-gray-900 leading-tight">
                Trustworthy Care. <br />
                <span className="bg-gradient-to-r from-blue-600 via-emerald-600 to-cyan-500 bg-clip-text text-transparent">
                  Intelligently Elevated.
                </span>
                <span className="block text-2xl sm:text-3xl text-blue-600 mt-2 font-semibold">
                  قابل اعتماد علاج، جدید ٹیکنالوجی کے ساتھ۔
                </span>
              </h1>
              <p className="font-sans text-lg text-gray-600 max-w-xl leading-relaxed">
                Welcome to <strong>Khan MediCare Clinic</strong>, where premium patient care meets modern technological innovation. Book verified slots, access clinical notes, and evaluate health queries with our AI Health Assistant. <br />
                <span className="text-gray-500 text-sm mt-2 block leading-relaxed font-sans font-medium">خان میڈیکیئر کلینک میں خوش آمدید، جہاں بہترین طبی سہولیات اور جدید ٹیکنالوجی ایک ساتھ میسر ہیں۔ گھر بیٹھے ڈاکٹر کی اپوائنٹمنٹ لیں، نسخہ دیکھیں اور اے آئی علامات تجزیہ کار سے رہنمائی حاصل کریں۔</span>
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
            >
              <button
                onClick={onBookClick}
                className="flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-blue-600 text-white font-sans text-base font-semibold shadow-lg shadow-blue-100 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 hover:-translate-y-0.5 transition-all cursor-pointer"
                id="btn-hero-book"
              >
                <Calendar className="w-5 h-5" />
                <span>Book Appointment / اپوائنٹمنٹ لیں</span>
              </button>

              <button
                onClick={onSymptomClick}
                className="flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-emerald-50 text-emerald-800 font-sans text-base font-semibold hover:bg-emerald-100 hover:-translate-y-0.5 transition-all border border-emerald-100 cursor-pointer"
                id="btn-hero-symptom"
              >
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <span>AI Symptom Checker / اے آئی جانچ</span>
              </button>
            </motion.div>

            {/* Why Choose Us Minimal highlights */}
            <motion.div 
              variants={itemVariants}
              className="pt-6 border-t border-gray-100 flex flex-wrap gap-x-8 gap-y-3"
            >
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Instant confirmation / فوری تصدیق</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>E-Prescriptions & Reports / ڈیجیٹل نسخے</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>No hidden charges / کوئی پوشیدہ فیس نہیں</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero Right: Premium Visual Display */}
          <motion.div 
            className="lg:col-span-5 relative"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 80, damping: 20, delay: 0.2 }}
          >
            {/* Bento Box Layout mock for Clinic Portal */}
            <div className="relative z-10 grid grid-cols-12 gap-4">
              
              {/* Doctor Display Card */}
              <div className="col-span-12 rounded-2xl overflow-hidden shadow-xl border border-white/60 bg-white/80 backdrop-blur-md p-6 relative">
                <div className="absolute top-4 right-4 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-100">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>5.0 (140+ reviews)</span>
                </div>
                <div className="flex items-center space-x-4">
                  <img 
                    src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop" 
                    alt="Senior Cardiologist" 
                    className="w-16 h-16 rounded-xl object-cover border border-gray-100"
                  />
                  <div>
                    <h3 className="font-sans font-bold text-lg text-gray-900">Dr. Faisal Khan</h3>
                    <p className="text-sm font-semibold text-blue-600">Senior Medical Consultant / ماہر امراض قلب</p>
                    <p className="text-xs text-gray-400 mt-0.5">MBBS, FCPS Cardiology</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100/80 flex items-center justify-between text-xs text-gray-500">
                  <span className="font-semibold text-emerald-600">● Available Today / آج دستیاب ہیں</span>
                  <span>Next slot: 11:30 AM / وقت 11:30</span>
                </div>
              </div>

              {/* Patient Insight Pill Card */}
              <div className="col-span-6 rounded-2xl shadow-lg border border-white/60 bg-white/80 backdrop-blur-md p-4 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-wider font-mono font-semibold text-gray-400">Security / سیکیورٹی</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">ISO 27001 Certified Secure Data / محفوظ ریکارڈز</p>
                </div>
              </div>

              {/* AI Diagnosis Indicator */}
              <div className="col-span-6 rounded-2xl shadow-lg border border-white/60 bg-white/80 backdrop-blur-md p-4 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center animate-pulse">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-wider font-mono font-semibold text-emerald-600">Active Agent / اے آئی ایجنٹ</p>
                  <p className="text-sm font-bold text-gray-900 mt-1">Symptom Checker & Health Assistant / طبی مشیر</p>
                </div>
              </div>
            </div>

            {/* Glowing background highlights behind bento */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-blue-400/20 blur-3xl pointer-events-none z-0" />
          </motion.div>
        </div>

        {/* Counter & Stats Section */}
        <div className="mt-16 pt-12 border-t border-gray-100/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="flex flex-col items-center space-y-2 p-4 rounded-2xl hover:bg-gray-50/50 transition-colors"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-sans font-extrabold text-2xl text-gray-900">{stat.value}</span>
                <span className="font-sans font-bold text-blue-600 text-lg">{stat.suffix}</span>
              </div>
              <span className="font-sans text-xs font-semibold text-gray-500">{stat.label}</span>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
