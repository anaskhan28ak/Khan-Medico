import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, ShieldAlert, Heart, User, Bot, RefreshCw, Star, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage } from '../types';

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

interface SymptomCheckerProps {
  initialMode?: 'symptom-checker' | 'health-assistant';
}

export default function SymptomChecker({ initialMode = 'symptom-checker' }: SymptomCheckerProps) {
  const [activeMode, setActiveMode] = useState<'symptom-checker' | 'health-assistant'>(initialMode);
  const [inputMessage, setInputMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize conversations with specific starter prompts or messages
  useEffect(() => {
    if (activeMode === 'symptom-checker') {
      setChatHistory([
        {
          id: 'welcome-symptom',
          role: 'assistant',
          content: 'Hello! I am your AI Symptom Assistant. Tell me what symptoms you are experiencing, and I can suggest non-emergency causes and match you with the right specialist at Khan MediCare Clinic.\n\nہیلو! میں آپ کا اے آئی علامات اسسٹنٹ ہوں۔ مجھے اپنی علامات بتائیں، میں آپ کو ممکنہ وجوہات اور خان میڈیکیئر کلینک کے بہترین ڈاکٹر کے بارے میں بتاؤں گا۔',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDisclaimer: false
        },
        {
          id: 'disclaimer',
          role: 'assistant',
          content: '⚠️ **DISCLAIMER / اہم اعلان**: This is an informational triage system. It does not replace professional medical advice, clinical diagnosis, or a physical checkup. If you are experiencing a life-threatening emergency (like severe chest pain or sudden difficulty breathing), please go to the nearest emergency room immediately.\n\nیہ ایک معلوماتی نظام ہے۔ یہ کسی پیشہ ور ڈاکٹر کی طبی رائے یا علاج کا متبادل نہیں ہے۔ ایمرجنسی کی صورت میں فوری قریبی ہسپتال رجوع کریں۔',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDisclaimer: true
        }
      ]);
    } else {
      setChatHistory([
        {
          id: 'welcome-assistant',
          role: 'assistant',
          content: 'Hello! I am the Khan MediCare Virtual Health Assistant. Ask me anything about general wellness, preventive care, or our clinic schedules and departments!\n\nہیلو! میں خان میڈیکیئر کا ورچوئل ہیلتھ اسسٹنٹ ہوں۔ مجھ سے کلینک کے اوقات، ڈاکٹرز یا صحت کے متعلق کچھ بھی پوچھیں!',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDisclaimer: false
        }
      ]);
    }
  }, [activeMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = customPrompt || inputMessage;
    if (!promptToSend.trim() || isLoading) return;

    // Add user message to chat history
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: promptToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          mode: activeMode,
          history: chatHistory.filter(msg => !msg.isDisclaimer) // Filter out the static disclaimer
        }),
      });

      const data = await response.json();
      
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'I apologize, but I am currently experiencing technical difficulties connecting to the AI brain. Please check your internet connection or try again shortly.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const starterTags = activeMode === 'symptom-checker' 
    ? [
        'Persistent tension headaches / مستقل سر درد',
        'Seasonal flu symptoms with mild fever / زکام اور ہلکا بخار',
        'Frequent chest tightness and high BP / سینے میں جکڑن اور ہائی بلڈ پریشر',
        'High fasting blood glucose tracking / شوگر لیول کا بڑھنا'
      ]
    : [
        'What are your clinic hours? / کلینک کے اوقات کیا ہیں؟',
        'Who is your child specialist doctor? / بچوں کے ڈاکٹر کون ہیں؟',
        'Give me tips on diabetes prevention / شوگر سے بچاؤ کے طریقے',
        'How can I book an appointment? / اپوائنٹمنٹ کیسے بک کریں؟'
      ];

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden" id="symptom-checker-layout">
      
      {/* Side Control panel */}
      <div className="md:col-span-4 bg-gray-50 border-r border-gray-100 p-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <h3 className="font-sans font-extrabold text-lg text-gray-900 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" /> AI Health Console / اے آئی ہیلتھ ڈیسک
            </h3>
            <p className="text-xs text-gray-500 mt-1">Select your virtual medical service mode. / اپنا مطلوبہ اے آئی سروس موڈ منتخب کریں۔</p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => setActiveMode('symptom-checker')}
              className={`w-full text-left p-3.5 rounded-xl border flex items-center space-x-3 transition-all ${
                activeMode === 'symptom-checker'
                  ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-sm'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
              id="btn-mode-symptom"
            >
              <div className={`p-2 rounded-lg ${activeMode === 'symptom-checker' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">Symptom Checker / علامات کی جانچ</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Informational symptom triage / علامات کا تجزیہ</p>
              </div>
            </button>

            <button
              onClick={() => setActiveMode('health-assistant')}
              className={`w-full text-left p-3.5 rounded-xl border flex items-center space-x-3 transition-all ${
                activeMode === 'health-assistant'
                  ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-sm'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
              id="btn-mode-assistant"
            >
              <div className={`p-2 rounded-lg ${activeMode === 'health-assistant' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">Health Assistant / طبی مشیر</p>
                <p className="text-[10px] text-gray-400 mt-0.5">General clinic & wellness Q&A / صحت اور کلینک کے متعلق سوالات</p>
              </div>
            </button>
          </div>
        </div>

        {/* Safety Disclaimer sidebar stamp */}
        <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-[10px] text-amber-800 space-y-1.5 mt-6 font-sans">
          <p className="font-bold flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-amber-600" /> Professional Guard / اہم معلومات
          </p>
          <p className="leading-relaxed">
            All evaluations are driven by Gemini models. AI is not a physician and does not replace regular doctor diagnostics. <br />
            <span className="text-amber-700/80 mt-1 block">اے آئی کسی بھی ڈاکٹر کا نعم البدل نہیں ہے۔ ایمرجنسی کی صورت میں قریبی ہسپتال رجوع کریں۔</span>
          </p>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="md:col-span-8 flex flex-col h-[520px] bg-white">
        
        {/* Chat Messages Log */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          <AnimatePresence initial={false}>
            {chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2.5 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  
                  {/* Icon Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : msg.isDisclaimer 
                        ? 'bg-amber-50 text-amber-600' 
                        : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : msg.isDisclaimer ? <ShieldAlert className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Body Bubble */}
                  <div className={`p-4 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap leading-relaxed shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                      : msg.isDisclaimer
                        ? 'bg-amber-50/80 text-amber-900 border border-amber-100 rounded-tl-none font-medium'
                        : 'bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-none'
                  }`}>
                    {msg.content}
                    <span className={`block text-[9px] mt-2 text-right ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                      {msg.timestamp}
                    </span>
                  </div>

                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-start space-x-2.5 max-w-[85%]">
                {/* Icon Avatar */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600">
                  <Bot className="w-4 h-4" />
                </div>

                {/* Body Bubble with Typing Indicator */}
                <div className="p-4 rounded-2xl bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-none space-y-2 shadow-xs">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500 font-medium">Assistant is typing</span>
                    <motion.div
                      variants={typingContainerVariants}
                      initial="start"
                      animate="end"
                      className="flex items-center space-x-1.5 py-1"
                    >
                      <motion.span
                        variants={typingDotVariants}
                        transition={typingDotTransition}
                        className="w-1.5 h-1.5 bg-emerald-600 rounded-full inline-block"
                      />
                      <motion.span
                        variants={typingDotVariants}
                        transition={typingDotTransition}
                        className="w-1.5 h-1.5 bg-emerald-600 rounded-full inline-block"
                      />
                      <motion.span
                        variants={typingDotVariants}
                        transition={typingDotTransition}
                        className="w-1.5 h-1.5 bg-emerald-600 rounded-full inline-block"
                      />
                    </motion.div>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-[10px] text-gray-400">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                    <span>Evaluating database... / اے آئی معائنہ کر رہا ہے...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick starter tags */}
        <div className="px-6 py-2.5 bg-gray-50/60 border-t border-gray-100 flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold text-gray-400 mr-1 uppercase">Try asking / یہ پوچھیں:</span>
          {starterTags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(undefined, tag)}
              disabled={isLoading}
              className="text-[11px] font-semibold text-gray-600 bg-white hover:bg-blue-50 hover:text-blue-700 border border-gray-200/60 px-2.5 py-1 rounded-full transition-colors cursor-pointer font-sans"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Input form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white flex items-center space-x-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            placeholder={activeMode === 'symptom-checker' ? 'Type symptoms / علامات لکھیں (مثلاً سر درد، بلڈ پریشر)...' : 'Ask questions / سوال پوچھیں (مثلاً کلینک کے اوقات، ڈاکٹرز)...'}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 disabled:opacity-60 font-sans"
            id="chat-input-box"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 transition-colors shadow-md cursor-pointer"
            id="chat-send-btn"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
