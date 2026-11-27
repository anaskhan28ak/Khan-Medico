import React, { useState } from 'react';
import { 
  Phone, Mail, MapPin, Clock, MessageSquare, Landmark, 
  Car, Send, CheckCircle, ExternalLink, Star 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', msg: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setFormData({ name: '', email: '', phone: '', msg: '' });
    setTimeout(() => {
      setFormSubmitted(false);
    }, 5000);
  };

  const clinicPhone = "03002416897";
  const mapsLink = "https://maps.app.goo.gl/nykokw6zXWthU5QG8";
  
  // Prefilled WhatsApp message
  const whatsappUrl = `https://wa.me/${clinicPhone}?text=Hi%20Khan%20MediCare%20Clinic,%20I'd%20like%20to%20query%20about%20your%20services.`;

  return (
    <section className="py-16 bg-gray-50/40" id="contact-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="font-sans text-xs font-bold uppercase tracking-wider">Reach us anytime / ہم سے رابطہ کریں</span>
          </div>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-gray-900 tracking-tight leading-none">
            Contact & Location Directory / رابطہ اور پتہ
          </h2>
          <p className="font-sans text-base text-gray-500">
            Get directions, Dial directly, query on WhatsApp, or send an electronic helpdesk message. / ہماری لوکیشن تلاش کریں، براہ راست کال کریں، واٹس ایپ پر بات کریں یا ہمیں پیغام بھیجیں۔
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Direct info, Hours, Parking, Landmarks */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Quick dial card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-2xs space-y-4">
              <h4 className="font-sans font-extrabold text-lg text-gray-900">Direct Contact Details / رابطے کی تفصیلات</h4>
              
              <div className="space-y-3.5">
                <a 
                  href={`tel:${clinicPhone}`}
                  className="flex items-center space-x-3.5 p-3 rounded-2xl bg-blue-50/40 hover:bg-blue-50 text-blue-700 transition-colors cursor-pointer group"
                >
                  <div className="p-2 bg-blue-600 text-white rounded-xl group-hover:scale-105 transition-all">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 font-mono font-bold uppercase">Call Patient Desk / ہیلپ ڈیسک</span>
                    <span className="font-bold text-sm sm:text-base">{clinicPhone}</span>
                  </div>
                </a>

                <a 
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-3.5 p-3 rounded-2xl bg-emerald-50/40 hover:bg-emerald-50 text-emerald-800 transition-colors cursor-pointer group border border-emerald-100/60"
                >
                  <div className="p-2 bg-emerald-600 text-white rounded-xl group-hover:scale-105 transition-all">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-400 font-mono font-bold uppercase">WhatsApp Consulting / واٹس ایپ مشورہ</span>
                    <span className="font-bold text-sm sm:text-base">Click to Chat Live / بات کرنے کے لیے کلک کریں</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Business hours card */}
            <div className="bg-slate-950 text-white p-6 rounded-3xl space-y-4 relative overflow-hidden shadow-xl shadow-slate-900/10">
              <div className="absolute top-[-50%] right-[-30%] w-72 h-72 rounded-full bg-blue-600/10 blur-2xl pointer-events-none" />
              
              <h4 className="font-sans font-extrabold text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" /> Operational Hours / کلینک کے اوقات
              </h4>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-gray-400 font-semibold">Monday - Saturday / پیر سے ہفتہ</span>
                  <span className="font-bold text-emerald-400">09:00 AM - 08:30 PM</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-gray-400 font-semibold">Sunday / اتوار</span>
                  <span className="text-rose-400 font-bold">Closed (Emergencies Only) / بند (صرف ایمرجنسی)</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-gray-400 font-semibold">Laboratory Hours / لیبارٹری کے اوقات</span>
                  <span className="font-bold">09:00 AM - 07:00 PM</span>
                </div>
              </div>
            </div>

            {/* Parking & Landmarks */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-2xs space-y-4">
              <h4 className="font-sans font-extrabold text-lg text-gray-900">Visiting Guides / وزٹ گائیڈ</h4>
              
              <div className="space-y-3 text-xs text-gray-600">
                <div className="flex items-start space-x-3 p-2 rounded-xl bg-gray-50">
                  <Landmark className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-gray-700">Nearby Landmarks / قریبی مشہور جگہیں</p>
                    <p className="mt-0.5">Located near Bilal Mosque, Block-D, Main Boulevard. / بلال مسجد کے قریب، بلاک ڈی، مین بلیوارڈ۔</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-2 rounded-xl bg-gray-50">
                  <Car className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-gray-700">Parking Facility / پارکنگ کی سہولت</p>
                    <p className="mt-0.5">Free dedicated secure parking available directly in front of the clinic lobby. / کلینک لابی کے سامنے مفت اور محفوظ پارکنگ کی سہولت دستیاب ہے۔</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Google map and contact form */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Google maps frame */}
            <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span className="font-sans font-bold text-sm text-gray-800">Clinic Map Location / کلینک کا پتہ</span>
                </div>
                <a 
                  href={mapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline font-sans"
                >
                  <span>Open in Maps / نقشہ کھولیں</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Maps iframe */}
              <div className="rounded-2xl overflow-hidden h-48 bg-gray-100 border border-gray-100">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3408.083311681768!2d74.1953255!3d31.329158300000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3918ffa3ea80d0d1%3A0xc3cf3f99e3a39e8c!2sKhan%20Medicare%20Clinic%20(Dr%20Faisal%20Khan%20%26%20Dr%20Aisha%20Khan)!5e0!3m2!1sen!2s!4v1710000000000!5m2!1sen!2s" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen={false} 
                  loading="lazy" 
                  referrerPolicy="no-referrer"
                  title="Khan MediCare Clinic Location Map"
                />
              </div>
            </div>

            {/* Helpdesk Contact form */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-2xs space-y-4 font-sans">
              <h4 className="font-sans font-extrabold text-lg text-gray-900">Electronic Helpdesk Message / ہیلپ ڈیسک کو پیغام بھیجیں</h4>
              
              {formSubmitted ? (
                <div className="p-6 bg-emerald-50 rounded-2xl text-center space-y-3 border border-emerald-100">
                  <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h5 className="font-bold text-emerald-900">Message Received! / پیغام موصول ہو گیا ہے!</h5>
                  <p className="text-xs text-emerald-700">We have registered your inquiry. Our operations team will reach back via phone/email shortly. / ہم نے آپ کا پیغام درج کر لیا ہے۔ ہماری ٹیم جلد ہی آپ سے رابطہ کرے گی۔</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-400 font-semibold mb-1">Your Name / آپ کا نام</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 font-semibold mb-1">Phone Number / فون نمبر</label>
                      <input
                        type="tel"
                        required
                        placeholder="03002416897"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 font-semibold mb-1">Email Address / ای میل پتہ</label>
                    <input
                      type="email"
                      required
                      placeholder="john@care.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 font-semibold mb-1">Query Description / سوال کی تفصیل</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Ask about vaccination batches, particular lab pricing, or customized reports request... / یہاں اپنی تفصیلات لکھیں..."
                      value={formData.msg}
                      onChange={(e) => setFormData({ ...formData, msg: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-sans font-bold text-xs hover:bg-blue-700 transition-colors shadow-md flex items-center justify-center space-x-1.5"
                    id="btn-contact-submit"
                  >
                    <span>Send Secure Message / پیغام روانہ کریں</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
