import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Baby, HeartHandshake, Droplet, Heart, ShieldAlert, 
  ClipboardList, Scissors, CheckSquare, Layers, Clock, DollarSign, X, Calendar 
} from 'lucide-react';
import { Service } from '../types';
import { services } from '../data/services';

const iconMap: { [key: string]: any } = {
  Activity,
  Baby,
  HeartHandshake,
  Droplet,
  Heart,
  ShieldAlert,
  ClipboardList,
  Scissors,
  CheckSquare,
  Layers
};

interface ServicesSectionProps {
  onBookService: (serviceName: string) => void;
}

export default function ServicesSection({ onBookService }: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  };

  return (
    <section className="py-16 bg-white" id="services-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="font-sans text-xs font-bold uppercase tracking-wider">Clinical Specializations / کلینکل مہارتیں</span>
          </div>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-gray-900 tracking-tight leading-none">
            Comprehensive Medical Care <br />
            <span className="text-xl sm:text-2xl text-blue-600 block mt-1.5 font-bold">ہمہ جہت طبی سہولیات</span>
          </h2>
          <p className="font-sans text-base text-gray-500">
            Khan MediCare Clinic delivers board-certified treatment plans tailored to individuals and families in a modern clinical setup. <br />
            <span className="text-sm text-gray-400 block mt-1 font-medium">خان میڈیکیئر کلینک جدید ترین ماحول میں مقتدر ڈاکٹرز کے زیر سایہ مریضوں کی صحت کی بہترین دیکھ بھال کو یقینی بناتا ہے۔</span>
          </p>
        </div>

        {/* Services Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {services.map((srv) => {
            const IconComponent = iconMap[srv.iconName] || Activity;
            return (
              <motion.div
                key={srv.id}
                variants={cardVariants}
                onClick={() => setSelectedService(srv)}
                className="group p-6 rounded-3xl border border-gray-100/80 bg-gray-50/30 hover:bg-white hover:border-blue-100 hover:shadow-xl hover:shadow-blue-50/50 transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-all">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  
                  {/* Description */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">{srv.category}</span>
                    <h4 className="font-sans font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">{srv.name}</h4>
                    <p className="font-sans text-xs text-gray-500 line-clamp-2 leading-relaxed">{srv.description}</p>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-4 mt-6 border-t border-gray-100/80 flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center space-x-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{srv.duration}</span>
                  </span>
                  {srv.price && (
                    <span className="font-bold text-blue-600 text-sm">{srv.price}</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Dynamic Detail Modal pop-up overlay */}
        <AnimatePresence>
          {selectedService && (
            <>
              {/* Blur backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedService(null)}
                className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4"
              >
                {/* Modal Container */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 p-6 sm:p-8 space-y-6 relative"
                >
                  {/* Close btn */}
                  <button 
                    onClick={() => setSelectedService(null)}
                    className="absolute top-5 right-5 p-1.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        {(() => {
                          const IconComponent = iconMap[selectedService.iconName] || Activity;
                          return <IconComponent className="w-6 h-6" />;
                        })()}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">{selectedService.category}</span>
                        <h3 className="font-sans font-extrabold text-xl text-gray-900">{selectedService.name}</h3>
                      </div>
                    </div>

                    <p className="font-sans text-sm text-gray-600 leading-relaxed pt-2">
                      {selectedService.description}
                    </p>

                    {/* Meta specifics info */}
                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100/80 text-xs">
                      <div className="space-y-1">
                        <span className="text-gray-400 font-medium">Session Duration / دورانیہ</span>
                        <p className="font-bold text-gray-900 flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-gray-400" /> {selectedService.duration}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-gray-400 font-medium">Consultation Price / فیس</span>
                        <p className="font-bold text-blue-600 text-sm flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-blue-500" /> {selectedService.price || 'Varies by Case / معائنہ کے مطابق'}
                        </p>
                      </div>
                    </div>

                    {/* Booking guidance info */}
                    <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => {
                          onBookService(selectedService.name);
                          setSelectedService(null);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-sm font-semibold transition-colors shadow-md"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Book slot for this / وقت بک کریں</span>
                      </button>
                      <button
                        onClick={() => setSelectedService(null)}
                        className="px-6 py-3.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition-colors"
                      >
                        Close / بند کریں
                      </button>
                    </div>

                  </div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
