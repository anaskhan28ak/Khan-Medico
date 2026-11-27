import { motion } from 'motion/react';
import { Star, Award, Calendar, GraduationCap, ChevronRight } from 'lucide-react';
import { Doctor } from '../types';
import { doctors } from '../data/doctors';

interface DoctorCardProps {
  onBookDoctor: (docId: string) => void;
}

export default function DoctorCard({ onBookDoctor }: DoctorCardProps) {
  return (
    <section className="py-16 bg-gray-50/50" id="doctors-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="font-sans text-xs font-bold uppercase tracking-wider">Expert medical team / طبی ماہرین کی ٹیم</span>
          </div>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-gray-900 tracking-tight leading-none">
            Meet Our Senior Medical Panel <br />
            <span className="text-xl sm:text-2xl text-emerald-600 block mt-1.5 font-bold">ہمارے سینئر ڈاکٹرز پینل سے ملیں</span>
          </h2>
          <p className="font-sans text-base text-gray-500">
            Highly certified medical specialists dedicated to bringing advanced clinical care with empathy and respect. <br />
            <span className="text-sm text-gray-400 block mt-1 font-medium">پیشہ ورانہ مہارت اور ہمدردی کے ساتھ اعلیٰ تعلیم یافتہ میڈیکل اسپیشلسٹس آپ کے علاج کے لیے ہر وقت کوشاں ہیں۔</span>
          </p>
        </div>

        {/* Doctors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {doctors.map((doc, idx) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: idx * 0.1, type: 'spring', stiffness: 80, damping: 15 }}
              className="bg-white rounded-3xl border border-gray-100/80 shadow-md shadow-gray-100/30 overflow-hidden hover:shadow-xl hover:shadow-blue-50/20 transition-all duration-300 p-6 flex flex-col sm:flex-row gap-6"
            >
              {/* Profile Image Column */}
              <div className="sm:w-1/3 space-y-3 shrink-0">
                <div className="relative rounded-2xl overflow-hidden aspect-square sm:aspect-auto sm:h-44 border border-gray-100">
                  <img src={doc.image} alt={doc.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-2.5 left-2.5 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-amber-700 text-xs font-bold border border-gray-100">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{doc.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="bg-blue-50/40 border border-blue-50 text-center rounded-xl p-2.5">
                  <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest font-mono">Experience / تجربہ</span>
                  <span className="font-extrabold text-blue-700 text-sm">{doc.experience}</span>
                </div>
              </div>

              {/* Profile Bio details Column */}
              <div className="sm:w-2/3 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div>
                    <h3 className="font-sans font-extrabold text-xl text-gray-900">{doc.name}</h3>
                    <p className="text-xs font-semibold text-blue-600 leading-normal">{doc.specialty}</p>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-500 leading-relaxed italic">
                    "{doc.bio}"
                  </p>

                  <div className="space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="font-medium text-gray-700">{doc.education}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>Available on / دستیاب دن: <span className="font-semibold text-blue-600">{doc.availability.join(', ')}</span></span>
                    </div>
                  </div>
                </div>

                {/* Book direct slot */}
                <button
                  onClick={() => onBookDoctor(doc.id)}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                  id={`btn-book-doctor-${doc.id}`}
                >
                  <span>Book Slot / وقت بک کریں</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
