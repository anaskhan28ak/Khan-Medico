import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn('GEMINI_API_KEY is not configured or is a placeholder. AI features will fallback to deterministic simulated responses.');
}

// Helper function to handle Gemini API calls with retries and stable fallback models
async function generateContentWithFallback(
  aiClient: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    primaryModel?: string;
  }
) {
  const primaryModel = params.primaryModel || 'gemini-3.5-flash';
  const fallbackModels = ['gemini-3.1-flash-lite', 'gemini-flash-latest'];
  const maxRetries = 2;
  const baseDelayMs = 1000;

  const modelsToTry = [primaryModel, ...fallbackModels];

  for (const model of modelsToTry) {
    let attempts = 0;
    while (attempts < maxRetries) {
      try {
        const response = await aiClient.models.generateContent({
          model: model,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (error: any) {
        attempts++;
        const errMsg = error?.message || (typeof error === 'object' ? JSON.stringify(error) : String(error));
        const isUnavailable = errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('demand') || errMsg.includes('overloaded');
        
        console.log(`[AI-Status] Model "${model}" is temporarily busy/unavailable (attempt ${attempts}/${maxRetries}).`);
        
        if (isUnavailable) {
          // Immediately try next model in the list on service overload/503
          break;
        }

        if (attempts >= maxRetries) {
          break;
        }

        const delay = baseDelayMs * Math.pow(2, attempts - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error('All primary and fallback Gemini models are currently under heavy load');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());

  // API endpoints
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Proxy endpoint for AI Symptom Checker & Health Assistant
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const { prompt, mode, history } = req.body;

    if (!prompt) {
      res.status(400).json({ error: 'Prompt is required' });
      return;
    }

    // Determine system instructions based on the mode
    let systemInstruction = 'You are a compassionate, highly professional medical assistant for Khan MediCare Clinic. ';
    
    if (mode === 'symptom-checker') {
      systemInstruction += 
        'Task: Evaluate the user\'s symptoms and provide an informational assessment. ' +
        'CRITICAL RULE: You MUST begin your response with a highly prominent medical disclaimer in bold. ' +
        'Disclaimer: "DISCLAIMER: This symptom checker is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Please consult a qualified doctor at Khan MediCare Clinic or your nearest healthcare facility immediately for any medical concerns." ' +
        'Provide potential, common non-emergency causes of the symptoms in a comforting and easy-to-understand manner. ' +
        'Based on the symptoms, recommend one of the following specialists at Khan MediCare Clinic: ' +
        '1. Dr. Faisal Khan (Senior Cardiologist & General Medicine) - for heart issues, high BP, chest pain, overall wellness. ' +
        '2. Dr. Aisha Khan (Consultant Pediatrician) - for children\'s symptoms, infant growth, child vaccination, child development. ' +
        '3. Dr. Sarah Malik (OB/GYN) - for women\'s health, pregnancy, fertility, prenatal concerns. ' +
        '4. Dr. Zainab Ahmed (Consultant Diabetologist & Endocrinologist) - for blood sugar, diabetes, hormones, thyroid. ' +
        'Advise the user to book an appointment with this doctor via our appointment booker. ' +
        'Structure your response beautifully with bullet points and clean paragraphs.';
    } else if (mode === 'health-assistant') {
      systemInstruction += 
        'Task: Answer general health questions and provide clinic information about Khan MediCare Clinic. ' +
        'Clinic details: Phone: 03002416897, Google Rating: 5.0, Address: Google Maps link provided on the contact page. ' +
        'If asked about booking, explain that patients can book appointments directly using the "Book Appointment" tab, register on the Patient Portal to view records, or visit us. ' +
        'Provide evidence-based health tips and general answers. ' +
        'Always end with a gentle disclaimer that this is informational and they should see our clinic doctors for physical checkups.';
    } else if (mode === 'health-tips') {
      systemInstruction += 
        'Task: Generate 3 short, actionable, interesting health and wellness tips of the day under the title "Daily Wellness Booster". ' +
        'Keep them concise, highly encouraging, and relevant to modern active lifestyles.';
    }

    // Helper function to get the fallback chat reply
    const getFallbackReply = (mode: string) => {
      if (mode === 'symptom-checker') {
        return (
          '**DISCLAIMER: This symptom checker is for informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.**\n\n' +
          'Based on your inputs (and because the AI Service is currently running in local offline demo mode), here is a general analysis:\n\n' +
          '1. **Potential Causes**: Minor body aches, mild fever, or respiratory symptoms often relate to seasonal viral infections or fatigue.\n' +
          '2. **Self-Care Tips**: Ensure generous hydration, adequate bed rest, and monitor your body temperature.\n' +
          '3. **Recommended Specialist**: For standard symptoms, we suggest booking an appointment with **Dr. Faisal Khan** (Senior Cardiologist & General Medicine) or **Dr. Aisha Khan** (Pediatrician) if this is for a child.\n\n' +
          'Please use the **Book Appointment** tab above to secure a slot, or call us directly at **03002416897** for urgent bookings.'
        );
      } else if (mode === 'health-tips') {
        return (
          '### Daily Wellness Booster\n' +
          '- **Hydration First**: Start your day with a glass of warm water to stimulate digestion and boost energy.\n' +
          '- **The 20-20-20 Rule**: For eye-health during computer use, look away every 20 minutes at something 20 feet away for 20 seconds.\n' +
          '- **Mindful Breathing**: Take 3 deep, slow breaths before starting your tasks to lower stress hormones immediately.'
        );
      } else {
        return (
          'Welcome to the Khan MediCare Clinic Virtual Assistant (Demo Mode).\n\n' +
          'We are fully open and ready to assist you. Here are some quick things you can ask or do:\n' +
          '- Navigate to the **Book Appointment** tab to schedule a physical checkup with one of our specialized doctors.\n' +
          '- Register or log in to the **Patient Portal** to manage your appointments, view clinic documents, or review clinical notes.\n' +
          '- Contact us directly at **03002416897** for emergency assistance or direct telephone bookings.'
        );
      }
    };

    try {
      if (ai) {
        try {
          // Construct standard chat or simple prompt
          let response;
          if (history && history.length > 0) {
            // Format chat history for the Gemini API
            const contents = history.map((msg: any) => ({
              role: msg.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: msg.content }]
            }));
            // Append the current prompt
            contents.push({
              role: 'user',
              parts: [{ text: prompt }]
            });

            response = await generateContentWithFallback(ai, {
              contents: contents,
              config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
              }
            });
          } else {
            response = await generateContentWithFallback(ai, {
              contents: prompt,
              config: {
                systemInstruction: systemInstruction,
                temperature: 0.7,
              }
            });
          }

          const reply = response.text || 'I am sorry, I could not process your request at this time.';
          res.json({ text: reply });
        } catch (apiError: any) {
          console.log('[Chat] Gemini API is currently offline or busy. Using clinical smart simulator.');
          const reply = getFallbackReply(mode);
          res.json({ text: reply });
        }
      } else {
        const reply = getFallbackReply(mode);
        res.json({ text: reply });
      }
    } catch (error: any) {
      console.error('Unexpected error in chat endpoint:', error);
      res.status(500).json({ 
        error: 'An unexpected error occurred', 
        details: error.message 
      });
    }
  });

  // Dedicated AI Symptom Analysis Endpoint
  app.post('/api/ai/analyze-symptoms', async (req: Request, res: Response) => {
    const { symptoms, duration, severity } = req.body;
    
    if (!symptoms) {
      res.status(400).json({ error: 'Symptoms are required' });
      return;
    }
    
    const systemInstruction = 
      'You are a senior medical triage assistant for Khan MediCare Clinic in Pakistan. ' +
      'Analyze the patient symptoms and return a JSON object with: ' +
      '"disease" (estimated non-emergency condition), ' +
      '"causes" (explanation of causes), ' +
      '"recommendedDoctorId" (MUST be exactly one of: "doc-faisal" for cardiology/general medicine, "doc-aisha" for pediatrics/children, "doc-sarah" for OB/GYN/women health, "doc-zainab" for diabetologist/endocrinologist), ' +
      '"recommendedDoctorName" (the name of the selected doctor), ' +
      '"suggestedDate" (suggest an upcoming date in YYYY-MM-DD format, e.g. next available clinic day), ' +
      '"suggestedTimeSlot" (suggest a realistic slot like "10:30 AM", "03:00 PM"), ' +
      '"urgency" ("low" | "medium" | "high"), ' +
      '"clinicalAdvice" (actionable self-care and advice). ' +
      'CRITICAL: All patient-facing fields ("disease", "causes", and "clinicalAdvice") MUST be written bilingually in English and Urdu, formatted as "English text / اردو ترجمہ" so both languages are clearly visible to Pakistani patients. For example: "High Blood Pressure / ہائی بلڈ پریشر" or "Drink warm water and rest / گرم پانی پیئیں اور آرام کریں۔". ' +
      'Response MUST be strictly valid JSON. Do not write any markdown codeblock backticks outside the JSON.';
      
    const prompt = `Symptoms: ${symptoms}\nDuration: ${duration || 'Not specified'}\nSeverity: ${severity || 'Moderate'}`;
    
    let parsedResult = null;

    if (ai) {
      try {
        const response = await generateContentWithFallback(ai, {
          contents: prompt,
          config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.3,
          }
        });
        
        let text = response.text?.trim() || '{}';
        if (text.startsWith('```')) {
          text = text.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        }
        parsedResult = JSON.parse(text);
      } catch (apiError) {
        console.log('[SymptomChecker] Using clinic offline diagnostic simulator.');
      }
    }

    if (parsedResult) {
      res.json(parsedResult);
      return;
    }

    // Offline fallback simulator (runs if ai is missing/disabled, or if API throws/fails!)
    const symLower = symptoms.toLowerCase();
    let docId = 'doc-faisal';
    let docName = 'Dr. Faisal Khan';
    let disease = 'General Triage & Metabolic Optimization / عام معائنہ اور صحت کی جانچ';
    let causes = 'Mild physical exhaustion, minor nutritional gaps, or transient metabolic fatigue. / جسمانی تھکاوٹ، غذا کی عارضی کمی، یا روزمرہ کے کاموں کا دباؤ ہو سکتا ہے۔';
    let suggestedDate = '2026-07-16';
    let suggestedTimeSlot = '11:00 AM';
    let urgency = 'low';
    let advice = 'Ensure balanced local meals, drink at least 8-10 glasses of water daily, and schedule a physical wellness screen. / متوازن غذا کا استعمال کریں، روزانہ 8 سے 10 گلاس پانی پیئیں، اور کلینک پر معائنے کے لیے تشریف لائیں۔';

    // 1. Diabetes / Sugar
    if (
      symLower.includes('sugar') || 
      symLower.includes('diabet') || 
      symLower.includes('glucose') || 
      symLower.includes('thyroid') || 
      symLower.includes('hormone') || 
      symLower.includes('insulin') || 
      symLower.includes('shugar') || 
      symLower.includes('ziabetus') || 
      symptoms.includes('شوگر') || 
      symptoms.includes('ذیابیطس') || 
      symptoms.includes('انسولین') || 
      symptoms.includes('تھائرائڈ')
    ) {
      docId = 'doc-zainab';
      docName = 'Dr. Zainab Ahmed';
      disease = 'Diabetes Mellitus / Blood Sugar Fluctuation / ذیابیطس اور شوگر کا اتار چڑھاؤ';
      causes = 'Fluctuating blood glucose levels, insulin resistance, or endocrine hormone imbalances. / خون میں شوگر کی مقدار کا غیر مستحکم ہونا، انسولین کی مزاحمت، یا ہارمونز کا بگاڑ ہو سکتا ہے۔';
      suggestedDate = '2026-07-16';
      suggestedTimeSlot = '03:15 PM';
      urgency = 'medium';
      advice = 'Avoid refined carbohydrates and sugars immediately. Check fasting and post-meal glucose levels and record them. / میٹھی چیزیں اور سادہ کاربوہائیڈریٹس (جیسے میدہ، سفید چاول) فوراً بند کریں۔ نہار منہ اور کھانے کے بعد شوگر چیک کر کے لکھیں۔';
    } 
    // 2. Pediatric / Children
    else if (
      symLower.includes('child') || 
      symLower.includes('baby') || 
      symLower.includes('kid') || 
      symLower.includes('pediatric') || 
      symLower.includes('vaccin') || 
      symLower.includes('infant') || 
      symLower.includes('son') || 
      symLower.includes('daughter') || 
      symLower.includes('baccha') || 
      symLower.includes('bacha') || 
      symLower.includes('bache') || 
      symLower.includes('bachon') || 
      symLower.includes('beti') || 
      symLower.includes('beta') || 
      symptoms.includes('بچہ') || 
      symptoms.includes('بچے') || 
      symptoms.includes('بیٹا') || 
      symptoms.includes('بیٹی') || 
      symptoms.includes('بچوں')
    ) {
      docId = 'doc-aisha';
      docName = 'Dr. Aisha Khan';
      disease = 'Pediatric Seasonal Illness & Vaccination / بچوں کی موسمی بیماری اور حفاظتی ٹیکے';
      causes = 'Immune system response to common childhood seasonal viruses or scheduled vaccine adjustments. / عام بچوں کے وائرس یا شیڈول کے مطابق حفاظتی ٹیکوں کے بعد جسمانی ردعمل ہو سکتا ہے۔';
      suggestedDate = '2026-07-16';
      suggestedTimeSlot = '02:30 PM';
      urgency = 'low';
      advice = 'Keep the child well hydrated, monitor fever spikes, and keep them cool and comfortable. / بچے کو پانی اور مائعات زیادہ دیں، بخار پر نظر رکھیں، اور ٹھنڈی اور آرام دہ جگہ پر رکھیں۔';
    } 
    // 3. OB/GYN / Pregnancy
    else if (
      symLower.includes('preg') || 
      symLower.includes('period') || 
      symLower.includes('women') || 
      symLower.includes('gyn') || 
      symLower.includes('fertility') || 
      symLower.includes('menstru') || 
      symLower.includes('pregnancy') || 
      symLower.includes('maternity') || 
      symLower.includes('delivery') || 
      symLower.includes('pregnant') || 
      symLower.includes('hamal') || 
      symLower.includes('khawateen') || 
      symLower.includes('aurat') || 
      symptoms.includes('حمل') || 
      symptoms.includes('پریگننٹ') || 
      symptoms.includes('خواتین') || 
      symptoms.includes('حیض')
    ) {
      docId = 'doc-sarah';
      docName = 'Dr. Sarah Malik';
      disease = 'Obstetric & Gynecological Consult / زچگی اور خواتین کی صحت کا معائنہ';
      causes = 'Hormonal cycle changes, gestational transitions, or prenatal muscular adaptations. / ہارمونز کے دورانیے میں تبدیلیاں، حمل کی ابتدائی تبدیلیاں، یا پٹھوں کا کھنچاؤ ہو سکتا ہے۔';
      suggestedDate = '2026-07-15';
      suggestedTimeSlot = '01:00 PM';
      urgency = 'low';
      advice = 'Focus on light stretching, maintain steady folic acid intake, and record any menstrual tracking dates. / ہلکی ورزش کریں، فولک ایسڈ کا باقاعدہ استعمال جاری رکھیں، اور تاریخیں نوٹ کر کے رکھیں۔';
    } 
    // 4. Cardiology & Hypertension / Chest pain
    else if (
      symLower.includes('chest') || 
      symLower.includes('heart') || 
      symLower.includes('breathing') || 
      symLower.includes('pressure') || 
      symLower.includes('bp') || 
      symLower.includes('dil') || 
      symLower.includes('chati') || 
      symptoms.includes('دل') || 
      symptoms.includes('بلڈ پریشر') || 
      symptoms.includes('بی پی') || 
      symptoms.includes('ہائی بی پی')
    ) {
      docId = 'doc-faisal';
      docName = 'Dr. Faisal Khan';
      disease = 'Cardiovascular Strain & Hypertension / بلڈ پریشر اور دل کا تناؤ';
      causes = 'Elevated arterial pressure, vascular tension, or stress-induced cardiac workload. / زیادہ بلڈ پریشر، خون کی نالیوں میں کھنچاؤ، یا ذہنی دباؤ کی وجہ سے دل پر دباؤ ہو سکتا ہے۔';
      suggestedDate = '2026-07-17';
      suggestedTimeSlot = '10:30 AM';
      urgency = 'medium';
      advice = 'Avoid excessive sodium (salt), rest in a quiet space, and monitor your blood pressure. / نمک کا استعمال بالکل کم کریں، پرسکون جگہ پر آرام کریں، اور بلڈ پریشر چیک کرتے رہیں۔';
    } 
    // 5. Seasonal Fever & Cold
    else if (
      symLower.includes('fever') || 
      symLower.includes('flu') || 
      symLower.includes('cold') || 
      symLower.includes('cough') || 
      symLower.includes('pain') || 
      symLower.includes('headache') || 
      symLower.includes('weakness') || 
      symLower.includes('throat') || 
      symLower.includes('bukhar') || 
      symLower.includes('sardard') || 
      symLower.includes('sar dard') || 
      symLower.includes('jism dard') || 
      symLower.includes('dard') || 
      symLower.includes('khansi') || 
      symLower.includes('gala') || 
      symLower.includes('kamzori') || 
      symptoms.includes('بخار') || 
      symptoms.includes('سر درد') || 
      symptoms.includes('درد') || 
      symptoms.includes('کھانسی') || 
      symptoms.includes('گلا')
    ) {
      docId = 'doc-faisal';
      docName = 'Dr. Faisal Khan';
      disease = 'Seasonal Viral Fever & Upper Respiratory Tract Infection / موسمی بخار اور گلے کا انفیکشن';
      causes = 'Seasonal viral replication, environmental temperature shift, or acute inflammatory immune response. / موسمی وائرس، درجہ حرارت کی اچانک تبدیلی، یا سوزش کے خلاف مدافعت کا ردعمل۔';
      suggestedDate = '2026-07-16';
      suggestedTimeSlot = '11:00 AM';
      urgency = 'low';
      advice = 'Stay well-hydrated with warm fluids, take paracetamol for body aches/fever under supervision, and rest. / نیم گرم پانی اور مائعات کا زیادہ استعمال کریں، ڈاکٹر کے مشورے سے پیراسیٹامول لیں، اور مکمل آرام کریں۔';
    }

    res.json({
      disease,
      causes,
      recommendedDoctorId: docId,
      recommendedDoctorName: docName,
      suggestedDate,
      suggestedTimeSlot,
      urgency,
      clinicalAdvice: advice
    });
  });

  // Dedicated AI Diet Planning Endpoint
  app.post('/api/ai/plan-diet', async (req: Request, res: Response) => {
    const { 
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
    } = req.body;
    
    if (!disease) {
      res.status(400).json({ error: 'Disease/Condition is required' });
      return;
    }
    
    // Calculate BMI
    const w = parseFloat(weight) || 70;
    const h = parseFloat(height) || 170;
    const bmi = w / ((h / 100) * (h / 100));
    let bmiCategory = 'Normal';
    if (bmi < 18.5) bmiCategory = 'Underweight';
    else if (bmi < 25) bmiCategory = 'Normal weight';
    else if (bmi < 30) bmiCategory = 'Overweight';
    else bmiCategory = 'Obese';

    const systemInstruction = 
      'You are an expert AI Dietitian and Clinical Pharmacologist specializing in regional cultural nutrition in Pakistan. ' +
      'Your task is to analyze a patient\'s diagnosis, the doctor\'s prescribed treatment, and provide a comprehensive report in JSON. ' +
      'The JSON MUST contain: ' +
      '"doctorIntentAnalysis" (Explain in deep clinical yet understandable terms why the doctor prescribed this specific medicine and diet for this disease, and the pharmacological synergy), ' +
      `"bmiInfo" (A text summary of their BMI of ${bmi.toFixed(1)} which places them in the "${bmiCategory}" category, with custom guidance), ` +
      `"culturalDietPlan" (A highly specific daily menu: "breakfast", "lunch", "eveningSnack", "dinner" customized specifically for their country: "${country || 'Pakistan'}" and culture/cuisine: "${culture || 'Desi/Halal'}". Recommend healthy portion-controlled versions of their traditional foods, e.g. for South Asia suggest whole-wheat roti instead of naan, daal cooked in minimal olive oil, high protein raita, etc.), ` +
      '"dos" (Array of foods/habits to actively adopt), ' +
      '"donts" (Array of foods/habits to strictly avoid), ' +
      '"culturalTips" (Tips on how to adapt traditional family cooking style to meet this medical requirement). ' +
      'CRITICAL: All patient-facing fields ("doctorIntentAnalysis", "bmiInfo", "culturalTips", all keys inside "culturalDietPlan", and every item in the "dos" and "donts" arrays) MUST be written bilingually in English and Urdu, formatted as "English explanation / اردو ترجمہ اور وضاحت" so both languages are clearly visible to Pakistani patients. ' +
      'Response MUST be strictly valid JSON. Do not write any markdown codeblock backticks outside the JSON.';
      
    const prompt = 
      `Diagnosis: ${disease}\n` +
      `Known Cause: ${cause || 'Not specified'}\n` +
      `Prescribing Doctor: ${doctorName || 'Not specified'}\n` +
      `Suggested Medicine: ${medicineSuggested || 'Not specified'}\n` +
      `Suggested Diet by Doctor: ${dietSuggested || 'Not specified'}\n` +
      `Patient Profile: Age ${age || 'Not specified'}, Gender ${gender || 'Not specified'}, Weight ${weight || '70'} kg, Height ${height || '170'} cm, Country ${country || 'Pakistan'}, Culture ${culture || 'Desi/Halal'}`;

    let parsedResult = null;

    if (ai) {
      try {
        const response = await generateContentWithFallback(ai, {
          contents: prompt,
          config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.4,
          }
        });
        
        let text = response.text?.trim() || '{}';
        if (text.startsWith('```')) {
          text = text.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        }
        parsedResult = JSON.parse(text);
      } catch (apiError) {
        console.log('[DietPlanner] Using regional offline nutritionist simulator.');
      }
    }

    if (parsedResult) {
      res.json({
        ...parsedResult,
        computedBmi: bmi.toFixed(1),
        bmiCategory
      });
      return;
    }

    // Offline fallback simulator for diet planning (used if ai is null or if Gemini fails!)
    const disLower = disease.toLowerCase();
    
    // Default Fallback values
    let doctorIntentAnalysis = `The prescription by ${doctorName || 'your doctor'} targets ${disease} by combining active pharmaceutical management (${medicineSuggested || 'prescribed medicines'}) with therapeutic nutrition (${dietSuggested || 'prescribed diet'}). The chosen medicine helps regulate key metabolic pathways, while the suggested diet reduces glycemic and cardiovascular load on your system, allowing the medication to work at optimal efficacy. / ${doctorName || 'آپ کے ڈاکٹر'} کا یہ نسخہ ${disease} کے علاج کے لیے ادویات اور غذائی پرہیز کا بہترین ملاپ ہے۔ تجویز کردہ دوا جسم میں میٹابولک عمل کو منظم کرتی ہے جبکہ پرہیز دل اور شوگر پر دباؤ کو کم کرتا ہے، جس سے دوا زیادہ اثر کرتی ہے۔`;
    
    let bmiInfo = `Your computed Body Mass Index (BMI) is ${bmi.toFixed(1)}, which falls into the ${bmiCategory} category for a ${age || 30}-year-old. Keeping your BMI in check is a key metric in managing the underlying causes of ${disease}. / آپ کا بی ایم آئی (BMI) ${bmi.toFixed(1)} ہے، جو کہ ${age || 30} سالہ عمر کے لیے ${bmiCategory} کے زمرے میں آتا ہے۔ بی ایم آئی کو قابو میں رکھنا ${disease} کی بنیادی وجوہات کو ٹھیک کرنے کے لیے بہت ضروری ہے۔`;
    
    let breakfast = '1 Medium Bran Roti or Multi-grain Toast, 2 Egg Whites, and 1 cup of unsweetened Green Tea. / ایک چوکڑی دار بران روٹی یا ملٹی گرین ٹوسٹ، دو انڈوں کی سفیدی (کم تیل)، اور ایک کپ بغیر چینی کے سبز چائے۔';
    let lunch = '1 cup of Boiled Brown Rice or 1 thin Whole Wheat Chapati, a generous bowl of mixed vegetable Daal (cooked in minimal oil), and fresh salad. / ایک کپ ابلے ہوئے بھورے چاول یا ایک پتلی گندم کی روٹی، مکس سبزیوں والی دال کا پیالہ (بہت کم تیل)، اور سلاد۔';
    let eveningSnack = 'A handful of dry roasted almonds and walnuts (un-salted). / ایک مٹھی خشک بھنے ہوئے بادام اور اخروٹ (بغیر نمک کے)۔';
    let dinner = 'Grilled or baked fish/chicken tikka (150g, skinless), 1 cup of steamed seasonal vegetables (gourd, okra, or spinach), and clear soup. / بغیر چربی کے گرل یا سینکا ہوا چکن یا مچھلی تکہ (150 گرام)، ایک کپ بھاپ میں پکی ہوئی موسمی سبزیاں (جیسے لوکی، بھنڈی یا پالک) اور سوپ۔';
    
    let dos = [
      'Use cold-pressed olive oil, mustard oil, or canola oil in extremely controlled amounts. / سرسوں، زیتون یا کینولا کا تیل انتہائی کم مقدار میں استعمال کریں۔',
      'Incorporate anti-inflammatory traditional spices like turmeric, garlic, ginger, and fenugreek (methi) in your cooking. / کھانے میں ہلدی، لہسن، ادرک، اور میتھی دانہ جیسی سوزش کش روایتی جڑی بوٹیوں اور مصالحوں کا استعمال بڑھائیں۔',
      'Aim to drink at least 10-12 glasses of clean filtered water daily. / روزانہ کم از کم 10 سے 12 گلاس صاف پانی پینے کی عادت بنائیں۔',
      'Take a brisk 20-minute walk post-dinner to aid digestion and lower glucose levels. / رات کے کھانے کے بعد ہاضمے اور شوگر کو قابو کرنے کے لیے 20 منٹ تیز چہل قدمی کریں۔'
    ];
    
    let donts = [
      'Strictly avoid deep-fried traditional delicacies like Parathas, Samosas, and Pakoras. / سموسے، پکوڑے، کچوریاں اور گھی والے پراٹھے کھانے سے سخت پرہیز کریں۔',
      'Minimize refined sugar, carbonated soft drinks, and white flour (Maida) baked items. / چینی، بوتل (کولڈ ڈرنکس)، مٹھائیاں، اور میدے سے بنی بیکری اشیاء سے مکمل پرہیز کریں۔',
      'Avoid heavy late-night dinners. Finish your final meal at least 3 hours before going to bed. / دیر رات بھاری کھانا کھانے سے بچیں۔ سونے سے کم از کم 3 گھنٹے پہلے رات کا کھانا لازمی کھا لیں۔'
    ];
    
    let culturalTips = 'When preparing food for the family, portion out your serving *before* any extra ghee, butter, or heavy oils are added to the main dish. Emphasize baking, grilling, or steaming traditional protein sources instead of pan-frying. / جب پورے خاندان کے لیے کھانا بن رہا ہو، تو اپنے لیے سالن یا ہانڈی علیحدہ نکال لیں اس سے پہلے کہ اس میں اضافی گھی یا مکھن ڈالا جائے۔ روایتی کھانوں کو ڈیپ فرائی کرنے کی بجائے ابالنے، بھاپ دینے یا گرل کرنے کو ترجیح دیں۔';

    // 1. Diabetes / Sugar
    if (
      disLower.includes('sugar') || 
      disLower.includes('diabet') || 
      disLower.includes('insulin') || 
      disLower.includes('glucose') || 
      disease.includes('شوگر') || 
      disease.includes('ذیابیطس')
    ) {
      doctorIntentAnalysis = "The prescription targets Type 2 Diabetes by combining pharmacological management to regulate insulin sensitivity with a low-glycemic cultural diet. This synergy lowers the glucose workload on your pancreas. / ڈاکٹر کا یہ نسخہ انسولین کی حساسیت کو بہتر بنانے والی دوا اور کم کاربوہائیڈریٹ والی غذا کے ملاپ سے شوگر کو قابو کرتا ہے، جس سے لبلبے پر بوجھ کم ہوتا۔";
      bmiInfo = `Your BMI is computed at ${bmi.toFixed(1)}. Controlling body weight is the single most effective way to reverse insulin resistance and manage long-term blood sugar. / آپ کا بی ایم آئی ${bmi.toFixed(1)} ہے۔ جسمانی وزن کو قابو میں رکھنا انسولین کی مزاحمت کو ختم کرنے اور شوگر کو کنٹرول کرنے کا سب سے مؤثر طریقہ ہے۔`;
      breakfast = "1 Bran Roti or multi-grain toast, 2 egg whites, and 1 cup of unsweetened black tea or green tea. / 1 چوکر والی روٹی یا ملٹی گرین ٹوسٹ، 2 انڈے کی سفیدیاں، اور بغیر چینی کے چائے یا سبز چائے۔";
      lunch = "1 thin Whole Wheat Chapati, a bowl of mixed vegetable Daal (cooked in minimal mustard oil), and a fresh seasonal cucumber salad. / 1 پتلی گندم کی روٹی، مکس سبزیوں والی دال کا پیالہ (سرسوں کے تیل میں پکی ہوئی)، اور کچی سبزیوں کا سلاد۔";
      eveningSnack = "A handful of dry roasted unsalted almonds or pumpkin seeds. / ایک مٹھی خشک بھنے ہوئے بغیر نمک کے بادام یا کدو کے بیج۔";
      dinner = "Grilled or baked chicken tikka (150g, skinless) with stir-fried regional tinda, gourd, or okra (bhindi). / بھنا ہوا چکن تکہ (150 گرام) اور ساتھ میں لوکی، توری یا بھنڈی کی بھاپ میں پکی ہوئی سبزی۔";
      dos = [
        "Strictly monitor daily blood glucose levels (both fasting and post-meals). / روزانہ شوگر کی مقدار (نہار منہ اور کھانے کے بعد) لازمی چیک کر کے نوٹ کریں۔",
        "Incorporate soluble fiber from local sources like Ispaghol (psyllium husk). / اسپغول کا چھلکا یا ریشہ دار مقامی غذاؤں کا استعمال بڑھائیں۔",
        "Take a brisk 25-minute walk post-dinner. / رات کے کھانے کے بعد 25 منٹ تیز چہل قدمی کو معمول بنائیں۔"
      ];
      donts = [
        "Strictly avoid traditional desserts like Jalebi, Barfi, Halwa, or carbonated drinks. / مٹھائیاں (جیسے جلیبی، برفی، حلوا) اور بوتل (کولڈ ڈرنکس) سے سخت پرہیز کریں۔",
        "Do not consume high-glycemic white flour products (Maida, Naan, or Bakery breads). / سفید میدے سے بنی اشیاء، خمیری نان اور بیکری کی چیزوں سے مکمل پرہیز کریں۔",
        "Avoid eating large portions of white rice or potatoes. / سفید چاول اور آلو کا کثرت سے استعمال بند کریں۔"
      ];
    }
    // 2. Hypertension / High BP / Heart
    else if (
      disLower.includes('bp') || 
      disLower.includes('pressure') || 
      disLower.includes('heart') || 
      disLower.includes('cardio') || 
      disLower.includes('hypertension') || 
      disease.includes('بلڈ پریشر') || 
      disease.includes('دل')
    ) {
      doctorIntentAnalysis = "The treatment is designed to lower arterial pressure and relieve cardiac workload. Restricting sodium while optimizing potassium acts synergistically with your cardiovascular medication. / یہ نسخہ بلڈ پریشر کو کم کرنے اور دل پر بوجھ ہلکا کرنے کے لیے ہے۔ نمک کی سخت کٹوتی اور پوٹاشیم والی غذا کا استعمال دوا کے ساتھ مل کر خون کے بہاؤ کو متوازن کرتا ہے۔";
      bmiInfo = `Your BMI is ${bmi.toFixed(1)}. Reducing weight by even 3-5 kg can dramatically lower blood pressure and decrease cardiovascular strain. / آپ کا بی ایم آئی ${bmi.toFixed(1)} ہے۔ صرف 3 سے 5 کلو وزن کم کرنے سے بلڈ پریشر اور دل پر دباؤ نمایاں حد تک کم ہو جاتا ہے۔`;
      breakfast = "1 Whole wheat chapati (without ghee), 2 boiled egg whites, and 1 cup of green tea or skimmed milk. / 1 بغیر گھی کی سادہ روٹی، 2 ابلے ہوئے انڈوں کی سفیدی، اور ایک کپ سبز چائے یا ملائی کے بغیر دودھ۔";
      lunch = "1 cup of brown rice, a bowl of yellow split-lentil Daal (cooked with zero table salt, using garlic and lemon for flavor), and cabbage salad. / 1 کپ ابلے ہوئے بھورے چاول، پیلی دال (بغیر نمک، ذائقے کے لیے لیموں اور لہسن کا استعمال کریں)، اور بند گوبھی کا سلاد۔";
      eveningSnack = "1 medium apple or a small bowl of pomegranate seeds. / ایک درمیانہ سیب یا انار کے دانے۔";
      dinner = "Grilled local fish (150g, prepared with minimal canola oil, garlic, and vinegar) and steamed zucchini/spinach. / گرل یا سٹیم کی ہوئی مچھلی (لہسن اور لیموں کے ساتھ) اور ساتھ میں بھاپ میں پکی ہوئی پالک یا توری۔";
      dos = [
        "Use garlic, ginger, and lemon juice generously to flavor foods instead of adding salt. / نمک کے متبادل کے طور پر کھانوں میں لہسن، ادرک اور لیموں کے رس کا فراخ دلی سے استعمال کریں۔",
        "Focus on potassium-rich fresh fruits and leafy vegetables. / پوٹاشیم سے بھرپور ہری سبزیوں اور تازہ پھلوں کو اپنی خوراک کا حصہ بنائیں۔",
        "Check your blood pressure daily and maintain a record. / روزانہ اپنا بلڈ پریشر چیک کریں اور ڈائری میں لکھیں۔"
      ];
      donts = [
        "Avoid table salt, pickles (Achar), papad, and highly processed salty chips. / کھانے کے اوپر نمک ڈالنے، اچار، پاپڑ اور نمکین چپس سے مکمل پرہیز کریں۔",
        "Strictly avoid saturated fats like heavy ghee, butter, and red meat. / ڈالڈا گھی، مکھن اور بڑے گوشت (بیف) کے کثرت سے استعمال سے سخت پرہیز کریں۔",
        "Do not consume high-sodium commercial sauces or canned foods. / بازار کے بنے ہوئے سوسز (جیسے سویا سوس، کیچپ) اور ڈبہ بند خوراک سے بچیں۔"
      ];
    }
    // 3. High Cholesterol / Fatty Liver
    else if (
      disLower.includes('cholesterol') || 
      disLower.includes('fat') || 
      disLower.includes('lipid') || 
      disLower.includes('liver') || 
      disease.includes('چربی')
    ) {
      doctorIntentAnalysis = "The pharmacological and dietary regimen is aimed at reducing circulating low-density lipids (LDL) and optimizing hepatic metabolism. This helps clear fatty deposits in the liver. / اس علاج کا مقصد خون میں نقصان دہ کولیسٹرول (LDL) کو کم کرنا اور جگر کے افعال کو درست کرنا ہے تاکہ جگر پر چڑھی ہوئی چربی ختم ہو سکے۔";
      bmiInfo = `Your BMI is ${bmi.toFixed(1)}. Reaching a normal BMI category is vital for reversing fatty liver disease and avoiding permanent strain on your liver. / آپ کا بی ایم آئی ${bmi.toFixed(1)} ہے۔ جگر کی چربی اور مستقل سوزش سے بچنے کے لیے صحت مند بی ایم آئی حاصل کرنا انتہائی ضروری ہے۔`;
      breakfast = "1 bowl of oatmeal cooked in skimmed water/milk, with 1 teaspoon of flaxseed or chia seeds, and 5 almonds. / پانی یا بغیر بالائی کے دودھ میں پکا ہوا دلیہ، ایک چمچ السی کے بیج اور 5 عدد بادام۔";
      lunch = "1 thin multi-grain roti, a bowl of leafy green vegetables (like palak or sarson cooked in 1 teaspoon of olive oil), and sliced beets. / 1 ملٹی گرین روٹی، زیتون کے تیل میں بنی ہوئی پالک یا ساگ، اور چقندر کا سلاد۔";
      eveningSnack = "1 cup of fresh unsweetened grapefruit juice or green tea. / ایک کپ مالٹے یا گریپ فروٹ کا تازہ جوس یا سبز چائے۔";
      dinner = "Grilled chicken breast (150g) seasoned with turmeric and black pepper, served with baked gourd (Lauki). / ہلدی اور کالی مرچ میں تیار کردہ گرل چکن کا سینہ (150 گرام) اور ابلی ہوئی لوکی۔";
      dos = [
        "Use heart-healthy monounsaturated fats like olive oil or mustard oil in strict moderation. / کھانا پکانے کے لیے صرف زیتون یا سرسوں کا تیل انتہائی کم مقدار میں استعمال کریں۔",
        "Increase soluble fiber intake to bind and excrete cholesterol. / دلیہ اور اسپغول جیسے ریشہ دار کھانوں کا استعمال کریں جو کولیسٹرول کو خارج کرنے میں مدد دیتے ہیں۔",
        "Incorporate omega-3 rich walnuts and seeds. / اومیگا 3 سے بھرپور اخروٹ اور السی کے بیجوں کو خوراک میں شامل کریں۔"
      ];
      donts = [
        "Strictly avoid deep-fried foods like samosas, pakoras, French fries, and parathas. / سموسے، پکوڑے، پراٹھے اور ڈیپ فرائیڈ چیزوں سے مکمل پرہیز کریں۔",
        "Avoid processed meat, sausages, organ meats (brain, liver, paye), and egg yolks. / بڑے گوشت، سری پائے، مغز، جگر اور انڈے کی زردی کھانے سے بچیں۔",
        "Avoid high-fructose corn syrups, sweets, and bakery fats. / مٹھائیوں، بیکری کے بسکٹ اور ڈبل روٹی کا استعمال بند کریں۔"
      ];
    }
    // 4. Pregnancy & Women's Health
    else if (
      disLower.includes('preg') || 
      disLower.includes('period') || 
      disLower.includes('women') || 
      disLower.includes('gyn') || 
      disLower.includes('pregnancy') || 
      disease.includes('حمل') || 
      disease.includes('زچگی')
    ) {
      doctorIntentAnalysis = "The nutrition plan supports prenatal growth, maternal mineral balance, and hormonal stability. Maximizing folate, iron, and calcium intake is vital for maternal-fetal health. / یہ ڈائٹ پلان حمل کے دوران ماں کی صحت، ہارمونز کے توازن اور بچے کی نشوونما کے لیے ضروری فولک ایسڈ، آئرن اور کیلشیم فراہم کرتا ہے۔";
      bmiInfo = `Your BMI is ${bmi.toFixed(1)}. Managing steady, healthy weight gain during this cycle is important for safe delivery and gestational health. / آپ کا بی ایم آئی ${bmi.toFixed(1)} ہے۔ حمل کے دوران وزن کے مناسب اور متوازن اضافے پر نظر رکھنا زچگی کی آسانی کے لیے لازمی ہے۔`;
      breakfast = "1 whole wheat paratha prepared with minimal olive oil, 1 whole egg (cooked), and 1 glass of pasteurized warm milk. / زیتون کے تیل میں پکا ہوا ہلکا پراٹھا، ایک پورا پکا ہوا انڈا، اور ایک گلاس نیم گرم خالص دودھ۔";
      lunch = "1 plate of chicken and spinach curry (cooked in canola oil) with 1 whole-wheat chapati, and a cup of fresh yogurt (Dahi). / مرغی اور پالک کا سالن، ایک گندم کی روٹی، اور ایک پیالی تازہ دہی۔";
      eveningSnack = "A handful of mixed figs (Anjeer), almonds, and raisins. / ایک مٹھی خشک انجیر، بادام اور کشمش۔";
      dinner = "Baked or pan-seared mutton/chicken kabab (2 pieces), steamed regional squash, and 1 bowl of clear bone broth (Yakhni). / دو عدد سینکے ہوئے کباب، ابلے ہوئے کدو یا توری، اور ایک پیالہ مقوی ہڈیوں کی یخنی۔";
      dos = [
        "Ensure adequate intake of folic acid, iron supplements, and vitamin D as prescribed. / ڈاکٹر کی ہدایت کے مطابق فولک ایسڈ، آئرن اور وٹامن ڈی کا استعمال جاری رکھیں۔",
        "Consume calcium-rich dairy products like milk, dahi, and paneer daily. / کیلشیم سے بھرپور دہی، دودھ اور پنیر کا روزانہ استعمال یقینی بنائیں۔",
        "Stay well hydrated by drinking 10-12 glasses of clean water. / روزانہ کم از کم 10 سے 12 گلاس صاف پانی پیئیں۔"
      ];
      donts = [
        "Avoid raw or undercooked eggs, fish, or meat to prevent foodborne infections. / کچے یا ادھ پکے انڈے، مچھلی اور گوشت کھانے سے سخت پرہیز کریں تا کہ انفیکشن سے بچا جا سکے۔",
        "Minimize caffeine intake from tea, coffee, or green tea. / چائے، کافی اور سبز چائے کا استعمال بالکل کم کریں۔",
        "Strictly avoid unpasteurized dairy and processed high-preservative foods. / بغیر ابلے ہوئے دودھ اور بازار کے ڈبہ بند کھانوں سے پرہیز کریں۔"
      ];
    }
    // 5. Seasonal Fever & Infection
    else if (
      disLower.includes('fever') || 
      disLower.includes('flu') || 
      disLower.includes('cold') || 
      disLower.includes('cough') || 
      disLower.includes('infection') || 
      disease.includes('بخار')
    ) {
      doctorIntentAnalysis = "The plan is tailored to combat active immune inflammation, replenish lost electrolytes, and provide high-density easy-to-digest energy for quick cellular recovery. / یہ منصوبہ جسمانی مدافعت کو مضبوط کرنے، پانی کی کمی کو دور کرنے اور ہضم کرنے میں آسان غذا فراہم کرنے کے لیے ہے تاکہ بیماری کے بعد جسم جلدی بحال ہو سکے۔";
      bmiInfo = `Your BMI is ${bmi.toFixed(1)}. Maintaining adequate nutritional intake during recovery prevents lean muscle loss and boosts your defense mechanism. / آپ کا بی ایم آئی ${bmi.toFixed(1)} ہے۔ بیماری کے دوران ہلکی لیکن مقوی غذا کھانے سے جسمانی کمزوری دور ہوتی ہے اور جراثیم کے خلاف قوت مدافعت بڑھتی ہے۔`;
      breakfast = "2 slices of soft white/brown bread toasted, 1 poached egg, and 1 cup of warm cardamom tea. / دو نرم ٹوسٹ، ایک ہاف بوائل یا ابلا ہوا انڈا، اور الائچی والی گرم چائے۔";
      lunch = "Rice and lentil gruel (Khichdi) cooked with cumin and ghee in tiny amounts, served with 2 tablespoons of fresh yogurt. / زیرے اور ہلکے گھی میں پکی ہوئی نرم اور گرم کھچڑی، اور دو چمچ دہی۔";
      eveningSnack = "Warm chicken or vegetable clear soup broth (Yakhni) with a pinch of black pepper. / کالی مرچ اور ہلدی والی مرغی یا سبزیوں کی گرم یخنی۔";
      dinner = "1 bowl of boiled oats or vermicelli cooked in milk (Seviyan), or a soft boiled chicken chapati. / ایک پیالہ دودھ میں پکا ہوا دلیہ، سویاں، یا شوربے والا نرم چکن اور آدھی روٹی۔";
      dos = [
        "Drink warm fluids like herbal tea, yakhni, and warm water frequently. / نیم گرم پانی، یخنی اور سونف یا ادرک کا قہوہ بار بار پیئیں۔",
        "Eat light, semi-solid, easy-to-digest meals in small intervals. / ہضم کرنے میں آسان، نرم اور ہلکی غذا تھوڑے تھوڑے وقفے سے کھائیں۔",
        "Get complete physical rest to support recovery. / جسم کو جراثیم سے لڑنے کے لیے زیادہ سے زیادہ آرام دیں۔"
      ];
      donts = [
        "Strictly avoid cold water, ice creams, and chilled beverages. / ٹھنڈا پانی، قلفی، آئس کریم اور کولڈ ڈرنکس سے مکمل پرہیز کریں۔",
        "Avoid oily, spicy, heavy traditional curries or fried snacks. / تلی ہوئی چیزوں، تیز مصالحے والے سالن اور سموسوں پکوڑوں سے دور رہیں۔",
        "Do not force yourself to eat heavy meals if appetite is low; focus on hydrating. / بھوک کم ہونے کی صورت میں زبردستی بھاری کھانا نہ کھائیں، بلکہ یخنی اور مائعات پر توجہ دیں۔"
      ];
    }

    res.json({
      computedBmi: bmi.toFixed(1),
      bmiCategory,
      doctorIntentAnalysis,
      bmiInfo,
      culturalDietPlan: {
        breakfast,
        lunch,
        eveningSnack,
        dinner
      },
      dos,
      donts,
      culturalTips
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development middleware integrated');
  } else {
    // In production, serve built static assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production build from:', distPath);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khan MediCare Clinic server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
