import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, HelpCircle, Activity } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: "What are the clinic operational hours? / کلینک کے اوقات کار کیا ہیں؟",
      answer: "Khan MediCare Clinic is open from Monday through Saturday, 09:00 AM to 08:30 PM. We are closed on Sundays and National holidays. Emergency queries can be navigated via phone consulting. / خان میڈیکیئر کلینک پیر سے ہفتہ صبح 09:00 بجے سے رات 08:30 بجے تک کھلا رہتا ہے۔ اتوار اور سرکاری تعطیلات پر کلینک بند ہوتا ہے۔ ہنگامی صورتحال میں آپ فون پر رابطہ کر سکتے ہیں۔"
    },
    {
      question: "Do you support on-site laboratory testing? / کیا کلینک پر لیبارٹری ٹیسٹ کی سہولت موجود ہے؟",
      answer: "Yes, we offer on-site pathology services including complete blood profiles, fasting blood sugar, HbA1c, lipid panels, liver profiles, thyroid assays, and routine urine assays. Reports are signed and loaded directly to your online Patient Portal. / جی ہاں، ہمارے پاس خون کے تمام ٹیسٹ، شوگر ٹیسٹ، کولیسٹرول اور دیگر تمام لیبارٹری ٹیسٹ کی سہولت موجود ہے۔ رپورٹس ڈاکٹر کی تصدیق کے بعد براہ راست آپ کے پیشنٹ پورٹل پر اپ لوڈ کر دی جاتی ہیں۔"
    },
    {
      question: "Can I reschedule or cancel my appointment? / کیا میں اپنی اپوائنٹمنٹ منسوخ یا تبدیل کر سکتا ہوں؟",
      answer: "Absolutely. You can log in to your Patient Portal at any time to reschedule or cancel any booked consultation slot without penalty. We encourage giving at least 2 hours notice. / جی بالکل، آپ کسی بھی وقت اپنے پیشنٹ پورٹل میں لاگ ان ہو کر اپنی بکنگ تبدیل یا منسوخ کر سکتے ہیں۔ ہم درخواست کرتے ہیں کہ تبدیلی کم از کم 2 گھنٹے پہلے کی جائے۔"
    },
    {
      question: "How does the AI Symptom Checker work? / اے آئی علامات کی جانچ کا نظام کیسے کام کرتا ہے؟",
      answer: "The AI Symptom Checker uses advanced Gemini models. You describe your symptoms in simple language, and the assistant cross-references general medical guidelines to recommend potential non-emergency assessments and matches you to our panel specialists. / اے آئی علامات جانچنے کا نظام جدید جیمنی ماڈلز کا استعمال کرتا ہے۔ آپ سادہ الفاظ میں اپنی علامات لکھتے ہیں اور اے آئی ان کا جائزہ لے کر مناسب مشورہ اور متعلقہ ڈاکٹر تجویز کرتا ہے۔"
    },
    {
      question: "Is my medical data and patient profile secure? / کیا میری طبی معلومات اور پروفائل محفوظ ہے؟",
      answer: "Patient confidentiality is our absolute priority. All patient demographics, clinical notes, and e-prescriptions are locked securely. Only you and your specific prescribing doctor can read documents. / مریضوں کی معلومات کی حفاظت ہماری اولین ترجیح ہے۔ تمام معلومات اور ڈاکٹر کے نسخے مکمل طور پر محفوظ رکھے جاتے ہیں جنہیں صرف آپ اور آپ کے تجویز کردہ ڈاکٹر ہی دیکھ سکتے ہیں۔"
    },
    {
      question: "Do you offer vaccination packages for children? / کیا آپ بچوں کی ویکسینیشن بھی کرتے ہیں؟",
      answer: "Yes, we have a complete immunization center managed by Dr. Aisha Khan (Consultant Pediatrician). We stock all EPI vaccines, flu boosters, typhoid boosters, and major travel vaccinations. / جی ہاں، ڈاکٹر عائشہ خان (ماہرِ اطفال) کی زیرِ نگرانی ہمارے پاس بچوں کے حفاظتی ٹیکوں کا مکمل مرکز قائم ہے جہاں تمام بنیادی ویکسینز دستیاب ہیں۔"
    }
  ];

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="py-16 bg-white" id="faq-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center space-y-4 mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span className="font-sans text-xs font-bold uppercase tracking-wider">Patient Support / مریضوں کی مدد</span>
          </div>
          <h2 className="font-sans font-extrabold text-3xl text-gray-900 tracking-tight leading-none">
            Frequently Asked Questions / عام پوچھے جانے والے سوالات
          </h2>
          <p className="font-sans text-xs sm:text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
            Find answers to common patient questions about scheduling, lab pathology, portal security, and child immunizations. <br />
            <span className="text-xs text-gray-400 mt-1 block">کلینک کے اوقات، لیبارٹری ٹیسٹ، اور بچوں کے حفاظتی ٹیکوں کے متعلق عام سوالات کے جوابات حاصل کریں۔</span>
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div 
                key={index} 
                className={`rounded-2xl border transition-all ${
                  isOpen 
                    ? 'border-blue-100 bg-blue-50/10' 
                    : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                {/* Question Trigger */}
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer"
                  id={`faq-trigger-${index}`}
                >
                  <span className="font-sans font-bold text-sm sm:text-base text-gray-900 leading-normal">
                    {faq.question}
                  </span>
                  <div className={`p-1.5 rounded-lg shrink-0 ${isOpen ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'}`}>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Animated Answer Body */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100/60">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
