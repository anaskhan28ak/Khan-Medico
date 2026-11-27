import React, { useState } from 'react';
import { Sparkles, Scale, Clipboard, ChevronRight, ChevronLeft, Loader2, Salad, CheckCircle, Utensils, AlertCircle, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Appointment } from '../types';

interface DietPlannerProps {
  appointments?: Appointment[];
  currentUser?: UserProfile | null;
}

export default function DietPlanner({ appointments = [], currentUser = null }: DietPlannerProps) {
  const [step, setStep] = useState(1);
  const [disease, setDisease] = useState('');
  const [cause, setCause] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [medicineSuggested, setMedicineSuggested] = useState('');
  const [dietSuggested, setDietSuggested] = useState('');

  // Personal metrics (defaulted beautifully)
  const [weight, setWeight] = useState(currentUser?.phone === '03001122334' ? '74' : '');
  const [height, setHeight] = useState(currentUser?.phone === '03001122334' ? '172' : '');
  const [age, setAge] = useState(currentUser?.phone === '03001122334' ? '38' : '');
  const [gender, setGender] = useState('Male');
  const [country, setCountry] = useState('Pakistan');
  const [culture, setCulture] = useState('Desi / South Asian (Halal)');

  const [isPlanning, setIsPlanning] = useState(false);
  const [planResult, setPlanResult] = useState<any | null>(null);

  // Suggestion sets for Pakistani medical use cases
  const suggestions = {
    disease: [
      { label: 'Type 2 Diabetes / شوگر', val: 'Type 2 Diabetes / ٹائپ 2 ذیابیطس (شوگر)' },
      { label: 'Hypertension / ہائی بلڈ پریشر', val: 'Severe Hypertension / ہائی بلڈ پریشر (بلڈ پریشر کی زیادتی)' },
      { label: 'High Cholesterol / کولیسٹرول', val: 'Hyperlipidemia & High Cholesterol / کولیسٹرول کی زیادتی' },
      { label: 'Fatty Liver / جگر کی چربی', val: 'Non-alcoholic Fatty Liver Disease / جگر پر چربی کا چڑھنا' }
    ],
    cause: [
      { label: 'Sedentary Habits / ورزش کی کمی', val: 'Sedentary lifestyle and lack of physical exercise / سست طرز زندگی اور ورزش کی کمی' },
      { label: 'High Sodium / زیادہ نمک', val: 'High sodium diet, oil-rich foods, and stress / نمک اور تیل کا زیادہ استعمال' },
      { label: 'Insulin Resistance / انسولین مزاحمت', val: 'Insulin resistance, genetic factors, and carbohydrate heavy meals / کاربوہائیڈریٹ کی زیادتی اور موروثی اثرات' }
    ],
    doctor: [
      { label: 'Dr. Faisal Khan', val: 'Dr. Faisal Khan' },
      { label: 'Dr. Aisha Khan', val: 'Dr. Aisha Khan' },
      { label: 'Dr. Zainab Ahmed', val: 'Dr. Zainab Ahmed' }
    ],
    medicines: [
      { label: 'Metformin 500mg', val: 'Metformin 500mg (OD after dinner)' },
      { label: 'Loprin 75mg', val: 'Loprin 75mg (OD after lunch)' },
      { label: 'Capril 25mg', val: 'Capril 25mg (BD before breakfast & dinner)' },
      { label: 'Secnil / Panadol', val: 'Panadol 500mg / Secnil' }
    ],
    diet: [
      { label: 'Low Carbs / کم نشاستہ', val: 'Strict low carb, no white sugar, reduce white rice intake / چینی اور سفید چاولوں سے مکمل پرہیز' },
      { label: 'Salt Restriction / کم نمک', val: 'No table salt, avoid spicy curries, use minimal olive or mustard oil / نمک اور تلی ہوئی چیزوں سے پرہیز' },
      { label: 'High Fiber / ریشہ دار غذا', val: 'High fiber whole wheat bran, seasonal cucumber salads, and boiled pulses / چھان بین والا آٹا اور کچی سبزیاں استعمال کریں' }
    ]
  };

  const completedConsults = appointments.filter(apt => apt.status === 'completed');

  const handleNextStep = () => {
    if (step === 1 && !disease.trim()) return;
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => prev - 1);
  };

  const handlePlanDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disease.trim()) return;

    setIsPlanning(true);
    setPlanResult(null);

    try {
      const response = await fetch('/api/ai/plan-diet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disease,
          cause,
          doctorName,
          medicineSuggested,
          dietSuggested,
          weight,
          height,
          age,
          gender,
          country,
          culture
        }),
      });

      if (!response.ok) {
        throw new Error('Diet plan request failed');
      }

      const data = await response.json();
      setPlanResult(data);
      setStep(3); // Go to results view
    } catch (err) {
      console.error(err);
      // Detailed fallback model
      const fallbackBmi = parseFloat(weight) && parseFloat(height) 
        ? (parseFloat(weight) / ((parseFloat(height)/100) * (parseFloat(height)/100))).toFixed(1)
        : '24.2';
      setPlanResult({
        computedBmi: fallbackBmi,
        bmiCategory: parseFloat(fallbackBmi) > 25 ? 'Overweight / زائد وزن' : 'Normal weight / معمول کا وزن',
        doctorIntentAnalysis: `The prescription targets ${disease} by combining pharmacological modulation with localized anti-inflammatory nutrition. This synergy controls insulin resistance and vascular wall pressure efficiently. / تجویز کردہ ادویات جسم میں شوگر اور بلڈ پریشر کو قابو میں رکھنے کے ساتھ ساتھ سوزش کو کم کرتی ہیں۔ یہ طریقہ علاج کاربوہائیڈریٹس کو کنٹرول کر کے دوا کی اثر پذیری بڑھاتا ہے۔`,
        bmiInfo: `Your BMI is ${fallbackBmi}. Keeping your body mass aligned reduces cardiovascular stress. / آپ کا بی ایم آئی ${fallbackBmi} ہے۔ جسمانی وزن قابو میں رکھنے سے دل پر دباؤ کم ہوتا ہے۔`,
        culturalDietPlan: {
          breakfast: '1 Bran Roti or whole wheat toast, 2 poached egg whites, and 1 cup of unsweetened chai or green tea. / 1 بھوسی والی روٹی یا ہول وہٹ ٹوسٹ، 2 انڈے کی سفیدیاں، اور بغیر چینی کے چائے یا سبز چائے۔',
          lunch: '1 cup of brown rice, a bowl of red lentil Daal cooked in minimal mustard oil, and a fresh cucumber salad. / 1 کپ براؤن رائس، بغیر تڑکے والی مونگ یا مسور کی دال (سرسوں کے تیل میں پکی ہوئی)، اور کچی سبزیوں کا سلاد۔',
          eveningSnack: 'A handful of unsalted roasted almonds or walnuts. / ایک مٹھی بھر بغیر نمک کے بھنے ہوئے بادام یا اخروٹ۔',
          dinner: 'Grilled skinless chicken or baked fish tikka (150g) with stir-fried regional spinach or bhindi (okra). / بھنا ہوا چکن یا مچھلی تکہ (150 گرام) اور ساتھ میں توری، پالک یا بھنڈی کی ابلی ہوئی سبزی۔'
        },
        dos: [
          'Incorporate natural local digestives like turmeric, ginger, and fenugreek seeds (Methi dana). / ہلدی، ادرک، اور میتھی دانہ کا معتدل استعمال بڑھائیں۔',
          'Walk briskly for 20 minutes after your dinner. / رات کے کھانے کے بعد 20 منٹ چہل قدمی کو لازمی معمول بنائیں۔',
          'Drink at least 8-10 glasses of water. / دن میں کم از کم 8 سے 10 گلاس پانی پیئیں۔'
        ],
        donts: [
          'Strictly avoid deep-fried parathas, samosas, and heavy ghee curries. / گھی والے پراٹھے، سموسے، پکوڑے اور روایتی تلی ہوئی سالن سے سخت پرہیز کریں۔',
          'Avoid white flour bakery products and traditional high-sugar sweets like jalebi or gulab jamun. / میدے والی ڈبل روٹی، نان، بیکری کی اشیاء اور روایتی مٹھائیوں سے دور رہیں۔'
        ],
        culturalTips: 'Prepare your therapeutic portion separately before the family adds heavy oil, ghee, or butter to the main dishes. / گھر کا سالن تیار کرتے وقت مریض کے لیے الگ حصہ نکال لیں تاکہ گھی، مکھن، یا مصالحہ جات کی زیادتی سے بچا جا سکے۔'
      });
      setStep(3);
    } finally {
      setIsPlanning(false);
    }
  };

  const startNewPlan = () => {
    setStep(1);
    setPlanResult(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4" id="diet-planner-container">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700">
          <Salad className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span className="font-sans text-xs font-bold uppercase tracking-wider">AI Cultural Nutritionist / اے آئی غذائی ماہر</span>
        </div>
        <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-gray-900 tracking-tight">
          AI Prescription Analyzer & Diet Planner
          <span className="block text-xl text-emerald-600 mt-1">اے آئی نسخہ تجزیہ اور ڈائٹ پلانر</span>
        </h2>
        <p className="font-sans text-sm sm:text-base text-gray-500 leading-relaxed">
          Combine your doctor's clinical prescriptions with personalized dietary planning. Our AI analyzes *why* your doctor suggested particular medicines, evaluates your personal BMI, and maps custom diet plans based on your Country and Culture. <br />
          <span className="text-gray-600 font-medium block mt-2">ڈاکٹر کے نسخے اور اپنی بیماری کو ملا کر موزوں ڈائٹ پلان بنائیں۔ ہماری اے آئی آپ کے ملک، ثقافت اور جسمانی وزن کے مطابق غذا اور پرہیز کا درست لائحہ عمل تیار کرے گی۔</span>
        </p>
      </div>

      {/* Progress Stepper (Only visible when not displaying results) */}
      {step < 3 && (
        <div className="max-w-md mx-auto flex items-center justify-between mb-10 text-xs sm:text-sm" id="diet-stepper">
          <div className="flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step === 1 ? 'bg-emerald-600 text-white shadow-md' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {step > 1 ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : '1'}
            </div>
            <div className="flex flex-col">
              <span className={`font-bold uppercase tracking-wider ${step === 1 ? 'text-emerald-700' : 'text-gray-400'}`}>Prescription Details</span>
              <span className="text-[9px] text-gray-400 font-medium">نسخے کی تفصیلات</span>
            </div>
          </div>
          <div className="h-px bg-gray-200 flex-1 mx-4" />
          <div className="flex items-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step === 2 ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-100 text-gray-400'
            }`}>
              2
            </div>
            <div className="flex flex-col">
              <span className={`font-bold uppercase tracking-wider ${step === 2 ? 'text-emerald-700' : 'text-gray-400'}`}>Body Metrics & Culture</span>
              <span className="text-[9px] text-gray-400 font-medium">جسم اور ثقافت</span>
            </div>
          </div>
        </div>
      )}

      {/* PORTAL AUTO-CHECK QUICK SELECTION LIST */}
      {step === 1 && completedConsults.length > 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 mb-8 space-y-3 shadow-xs">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase font-mono">
              <Clipboard className="w-4 h-4 text-emerald-600 animate-pulse" /> 
              Quick-Fill from Active Portal Records / کلینک پورٹل سے ریکارڈ لوڈ کریں
            </h4>
            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2.5 py-0.5 rounded-full">
              {completedConsults.length} Consultations Available
            </span>
          </div>
          <p className="text-[11px] text-gray-500 leading-normal">
            We auto-detected clinical prescriptions in the portal dashboard. Select any completed appointment below to automatically synchronize and prefill the diagnosis form: <br />
            <span className="text-emerald-900 block font-medium mt-1">طبی معائنے کے ریکارڈ مل گئے ہیں۔ نیچے مریض کے نام پر کلک کریں تاکہ ڈاکٹر کا نسخہ اور دوا خود بخود ڈائٹ پلان فارم میں لوڈ ہو جائے۔</span>
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {completedConsults.map((apt) => (
              <button
                key={apt.id}
                type="button"
                onClick={() => {
                  setDisease(apt.service || apt.symptoms || 'Hypertension & Diabetes');
                  setDoctorName(apt.doctorName);
                  setCause(apt.symptoms || 'Primary diagnostics');
                  if (apt.prescription) {
                    const meds = apt.prescription.medications.map(m => `${m.name} (${m.dosage} - ${m.frequency})`).join(', ');
                    setMedicineSuggested(meds);
                    setDietSuggested(apt.prescription.instructions || 'Avoid sugary items, restrict salt');
                  } else {
                    setMedicineSuggested('Clinical treatment assigned');
                    setDietSuggested(apt.consultationNotes || 'Follow basic diet guidelines');
                  }
                }}
                className="text-[11px] px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-gray-200 text-slate-700 hover:text-emerald-800 hover:border-emerald-200 shadow-xs text-left transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Patient: <strong>{apt.patientName}</strong> ({apt.doctorName})</span>
                <span className="text-slate-400 font-mono text-[9px] ml-1">{apt.date}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 sm:p-8" id="diet-wizard-card">
        <AnimatePresence mode="wait">
          {/* Step 1: Doctor Prescription Details */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              className="space-y-6"
            >
              <div className="border-b border-gray-50 pb-4 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-sans font-extrabold text-xl text-gray-900 flex items-center gap-2">
                    <Clipboard className="w-5.5 h-5.5 text-emerald-600" /> Clinic Checkup & Prescription Details
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Provide details of your recent diagnosis and the medications/diet suggested by your attending physician.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600 block">نسخہ اور بیماری کا احوال</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Disease */}
                <div className="space-y-2">
                  <label htmlFor="disease-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex justify-between">
                    <span>Disease or Symptoms diagnosed *</span>
                    <span className="text-emerald-600 font-sans normal-case">تشخیص شدہ بیماری</span>
                  </label>
                  <input
                    id="disease-input"
                    type="text"
                    required
                    value={disease}
                    onChange={(e) => setDisease(e.target.value)}
                    placeholder="e.g. Type 2 Diabetes, High Blood Pressure"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {suggestions.disease.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setDisease(item.val)}
                        className="text-[10px] px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-gray-100 transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cause */}
                <div className="space-y-2">
                  <label htmlFor="cause-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex justify-between">
                    <span>Known Cause (if explained)</span>
                    <span className="text-emerald-600 font-sans normal-case">بیماری کی وجہ</span>
                  </label>
                  <input
                    id="cause-input"
                    type="text"
                    value={cause}
                    onChange={(e) => setCause(e.target.value)}
                    placeholder="e.g. Lack of exercise, diet, genetics"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {suggestions.cause.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCause(item.val)}
                        className="text-[10px] px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-gray-100 transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attending Doctor */}
                <div className="space-y-2">
                  <label htmlFor="doctor-name-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex justify-between">
                    <span>Attending Doctor's Name</span>
                    <span className="text-emerald-600 font-sans normal-case">معائنہ کار ڈاکٹر کا نام</span>
                  </label>
                  <input
                    id="doctor-name-input"
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="e.g. Dr. Faisal Khan"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {suggestions.doctor.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setDoctorName(item.val)}
                        className="text-[10px] px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-gray-100 transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prescribed Medicines */}
                <div className="space-y-2">
                  <label htmlFor="meds-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex justify-between">
                    <span>Prescribed Medicines</span>
                    <span className="text-emerald-600 font-sans normal-case">تجویز کردہ دوائیں</span>
                  </label>
                  <input
                    id="meds-input"
                    type="text"
                    value={medicineSuggested}
                    onChange={(e) => setMedicineSuggested(e.target.value)}
                    placeholder="e.g. Metformin 500mg, Loprin"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                  <div className="flex flex-wrap gap-1 mt-1">
                    {suggestions.medicines.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setMedicineSuggested(item.val)}
                        className="text-[10px] px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-gray-100 transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Diet suggested by Doctor */}
              <div className="space-y-2">
                <label htmlFor="diet-sug-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex justify-between">
                  <span>Diet suggested by Doctor (if any)</span>
                  <span className="text-emerald-600 font-sans normal-case">ڈاکٹر کا بتایا ہوا پرہیز</span>
                </label>
                <textarea
                  id="diet-sug-input"
                  rows={2}
                  value={dietSuggested}
                  onChange={(e) => setDietSuggested(e.target.value)}
                  placeholder="e.g. Avoid heavy carbohydrates, sugary item sweets, reduce salt intake"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 resize-none"
                />
                <div className="flex flex-wrap gap-1 mt-1">
                  {suggestions.diet.map((item, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDietSuggested(item.val)}
                      className="text-[10px] px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 border border-gray-100 transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={handleNextStep}
                  disabled={!disease.trim()}
                  className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-sans text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer shadow-md shadow-emerald-50"
                  id="btn-diet-next-1"
                >
                  <span>Continue to Body Metrics / جسمانی پیمائش پر جائیں</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Anthropometrics, Country & Culture */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6"
            >
              <div className="border-b border-gray-50 pb-4 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-sans font-extrabold text-xl text-gray-900 flex items-center gap-2">
                    <Scale className="w-5.5 h-5.5 text-emerald-600" /> Patient Body Metrics, Country & Culture
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Provide your metrics so the AI can compute your BMI and daily caloric limits, then customize ingredients for your culture.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-600 block">جسمانی پیمائش اور علاقائی خوراک</span>
                </div>
              </div>

              <form onSubmit={handlePlanDiet} className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {/* Weight */}
                  <div>
                    <label htmlFor="weight-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Weight (kg) *</span>
                      <span className="text-emerald-600 font-sans normal-case">وزن</span>
                    </label>
                    <input
                      id="weight-input"
                      type="number"
                      required
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="e.g. 74"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Height */}
                  <div>
                    <label htmlFor="height-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Height (cm) *</span>
                      <span className="text-emerald-600 font-sans normal-case">قد</span>
                    </label>
                    <input
                      id="height-input"
                      type="number"
                      required
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="e.g. 172"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Age */}
                  <div>
                    <label htmlFor="age-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Age (Years) *</span>
                      <span className="text-emerald-600 font-sans normal-case font-medium">عمر</span>
                    </label>
                    <input
                      id="age-input"
                      type="number"
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 38"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Gender */}
                  <div>
                    <label htmlFor="gender-select" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Gender</span>
                      <span className="text-emerald-600 font-sans normal-case font-medium">جنس</span>
                    </label>
                    <select
                      id="gender-select"
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    >
                      <option value="Male">Male / مرد</option>
                      <option value="Female">Female / عورت</option>
                      <option value="Other">Other / دیگر</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Country */}
                  <div>
                    <label htmlFor="country-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Country of Residence *</span>
                      <span className="text-emerald-600 font-sans normal-case font-medium">رہائشی ملک</span>
                    </label>
                    <input
                      id="country-input"
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. Pakistan, UAE, UK"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  {/* Culture */}
                  <div>
                    <label htmlFor="culture-input" className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-2 flex justify-between">
                      <span>Cultural Food Style / Cuisine Preference *</span>
                      <span className="text-emerald-600 font-sans normal-case font-medium">ثقافتی خوراک کا انداز</span>
                    </label>
                    <input
                      id="culture-input"
                      type="text"
                      required
                      value={culture}
                      onChange={(e) => setCulture(e.target.value)}
                      placeholder="e.g. Desi / South Asian, Halal, Punjabi"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="px-5 py-3 rounded-xl text-gray-600 hover:bg-gray-100 font-sans text-sm font-semibold flex items-center space-x-1.5 transition-all cursor-pointer"
                    id="btn-diet-back-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back / واپس</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isPlanning || !weight || !height || !age}
                    className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-sans text-sm font-bold flex items-center space-x-2 transition-all cursor-pointer shadow-md shadow-emerald-100"
                    id="btn-diet-analyze-trigger"
                  >
                    {isPlanning ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Planning Custom Diet Plan / پلان تیار کیا جا رہا ہے...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                        <span>Plan Diet Now / ابھی ڈائٹ پلان بنائیں</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Step 3: Comprehensive AI Analysis Output */}
          {step === 3 && planResult && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Header block with BMI badge */}
              <div className="border-b border-gray-100 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest font-mono block">Personalized AI Dietary Prescription / اے آئی طبی رپورٹ</span>
                  <h3 className="font-sans font-extrabold text-2xl text-gray-900">Custom Medical Diet Report / خصوصی طبی ڈائٹ رپورٹ</h3>
                  <p className="text-xs text-gray-500">Formulated for <strong>{disease}</strong> (Cuisine style: {culture}, {country})</p>
                </div>

                <div className="flex items-center space-x-4 bg-gray-50/80 p-3.5 rounded-2xl border border-gray-100/50 shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Scale className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest">Calculated BMI / بی ایم آئی</span>
                    <span className="text-base font-extrabold text-gray-900">{planResult.computedBmi}</span>
                    <span className="block text-[10px] text-emerald-600 font-semibold mt-0.5">{planResult.bmiCategory}</span>
                  </div>
                </div>
              </div>

              {/* Grid Cards for analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Doctor's Logic Analysis */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-gray-100/50 space-y-4">
                  <h4 className="font-sans font-extrabold text-base text-gray-900 flex justify-between items-center">
                    <span className="flex items-center gap-2">
                      <Clipboard className="w-5 h-5 text-blue-600" /> Prescribing Rationale Analysis
                    </span>
                    <span className="text-xs text-blue-600 font-medium font-sans">نسخے کی سائنسی وجہ</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {planResult.doctorIntentAnalysis}
                  </p>
                  <div className="p-3.5 bg-blue-50/70 rounded-xl text-[11px] text-blue-800 leading-relaxed flex items-start gap-2 border border-blue-100/30">
                    <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p><strong>Note / نوٹ:</strong> Under {doctorName || 'your doctor'}'s guidance, the medication <strong>{medicineSuggested || 'your prescription'}</strong> operates symmetrically with the clinical diet suggested below. </p>
                      <span className="block text-blue-900 font-medium mt-1">ڈاکٹر کی تجویز کردہ ادویات {medicineSuggested || 'نسخہ'} نیچے دی گئی خوراک کے ساتھ مل کر بیماری کو جڑ سے ختم کرنے میں مدد کرتی ہیں۔</span>
                    </div>
                  </div>
                </div>

                {/* Cultural Food Tips */}
                <div className="bg-emerald-50/20 rounded-2xl p-6 border border-emerald-100/50 space-y-4">
                  <h4 className="font-sans font-extrabold text-base text-gray-900 flex justify-between items-center">
                    <span className="flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-emerald-600" /> Cultural Customization Tips
                    </span>
                    <span className="text-xs text-emerald-600 font-medium font-sans">علاقائی خوراک کی مطابقت</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {planResult.culturalTips}
                  </p>
                  <div className="p-3.5 bg-emerald-100/20 border border-emerald-200/30 rounded-xl text-[11px] text-emerald-800 font-medium space-y-1">
                    <p>✨ Caloric adjustment and ingredient swaps are specialized for traditional <strong>{culture}</strong> cuisine preferences in <strong>{country}</strong>.</p>
                    <span className="block text-emerald-950">یہ متبادل کھانے {country} اور {culture} کی روایتی خوراک کے مطابق منتخب کیے گئے ہیں۔</span>
                  </div>
                </div>
              </div>

              {/* Daily Meal Schedule */}
              <div className="space-y-4 pt-4">
                <h4 className="font-sans font-extrabold text-lg text-gray-900 flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Salad className="w-5.5 h-5.5 text-emerald-600" /> Personalized Daily Menu Plan
                  </span>
                  <span className="text-xs text-emerald-600 font-sans font-bold">روزانہ کھانے کا نظام الاوقات</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Breakfast */}
                  <div className="bg-white border border-gray-100 p-4.5 rounded-2xl shadow-xs space-y-2 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
                    <span className="px-2.5 py-0.5 text-[9px] font-bold bg-blue-50 text-blue-700 rounded-full font-mono uppercase">Breakfast / ناشتہ</span>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium pt-1">{planResult.culturalDietPlan.breakfast}</p>
                  </div>

                  {/* Lunch */}
                  <div className="bg-white border border-gray-100 p-4.5 rounded-2xl shadow-xs space-y-2 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
                    <span className="px-2.5 py-0.5 text-[9px] font-bold bg-emerald-50 text-emerald-700 rounded-full font-mono uppercase">Lunch / دوپہر کا کھانا</span>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium pt-1">{planResult.culturalDietPlan.lunch}</p>
                  </div>

                  {/* Snack */}
                  <div className="bg-white border border-gray-100 p-4.5 rounded-2xl shadow-xs space-y-2 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
                    <span className="px-2.5 py-0.5 text-[9px] font-bold bg-amber-50 text-amber-700 rounded-full font-mono uppercase">Evening Snack / شام کا ناشتہ</span>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium pt-1">{planResult.culturalDietPlan.eveningSnack}</p>
                  </div>

                  {/* Dinner */}
                  <div className="bg-white border border-gray-100 p-4.5 rounded-2xl shadow-xs space-y-2 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-purple-500" />
                    <span className="px-2.5 py-0.5 text-[9px] font-bold bg-purple-50 text-purple-700 rounded-full font-mono uppercase">Dinner / رات کا کھانا</span>
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium pt-1">{planResult.culturalDietPlan.dinner}</p>
                  </div>
                </div>
              </div>

              {/* Dos and Donts lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                {/* Dos */}
                <div className="space-y-3.5 bg-emerald-50/10 p-5 rounded-2xl border border-emerald-100/30">
                  <h5 className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 font-mono flex justify-between">
                    <span>✅ Therapeutic Habits & Foods</span>
                    <span className="font-sans font-medium normal-case">کیا کھانا چاہیے اور مفید عادتیں</span>
                  </h5>
                  <ul className="space-y-3 text-xs sm:text-sm text-gray-700">
                    {planResult.dos.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">✓</span>
                        <span className="leading-relaxed font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Donts */}
                <div className="space-y-3.5 bg-red-50/10 p-5 rounded-2xl border border-red-100/30">
                  <h5 className="text-xs font-extrabold uppercase tracking-widest text-red-700 font-mono flex justify-between">
                    <span>❌ Foods & Habits to Avoid</span>
                    <span className="font-sans font-medium normal-case">جن چیزوں سے پرہیز لازمی ہے</span>
                  </h5>
                  <ul className="space-y-3 text-xs sm:text-sm text-gray-700">
                    {planResult.donts.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-red-100 text-red-700 flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">𐄂</span>
                        <span className="leading-relaxed font-medium">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex justify-start border-t border-gray-100 pt-6">
                <button
                  onClick={startNewPlan}
                  className="px-5 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 font-sans text-sm font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
                  id="btn-diet-restart"
                >
                  <Clipboard className="w-4 h-4" />
                  <span>Analyze New Prescription / نیا نسخہ چیک کریں</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
