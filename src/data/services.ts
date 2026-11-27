import { Service } from '../types';

export const services: Service[] = [
  {
    id: 'srv-gen',
    name: 'General Consultation / عام معائنہ',
    category: 'General Medicine / عام طب',
    description: 'Comprehensive evaluation, diagnosis, and treatment for a wide range of acute and chronic health conditions. / مختلف قسم کی عام اور پرانی بیماریوں کا تفصیلی معائنہ، تشخیص اور علاج۔',
    duration: '20 mins / ۲۰ منٹ',
    price: 'Rs. 1,500',
    iconName: 'Activity'
  },
  {
    id: 'srv-child',
    name: 'Child Health / بچوں کی صحت',
    category: 'Pediatrics / بچوں کے امراض',
    description: 'Development tracking, pediatric consultations, nutritional planning, and general health management for infants, children, and teens. / نوزائیدہ بچوں کی نشوونما، رہنمائی، غذائی منصوبہ بندی اور مکمل علاج۔',
    duration: '30 mins / ۳۰ منٹ',
    price: 'Rs. 2,000',
    iconName: 'Baby'
  },
  {
    id: 'srv-women',
    name: 'Women\'s Health / خواتین کی صحت',
    category: 'Gynecology / امراض نسواں',
    description: 'Routine checkups, prenatal care, fertility consultation, gynecological screening, and hormonal health management. / حمل کے دوران دیکھ بھال، امراض نسواں کا معائنہ اور ہارمونز کا علاج۔',
    duration: '30 mins / ۳۰ منٹ',
    price: 'Rs. 2,500',
    iconName: 'HeartHandshake'
  },
  {
    id: 'srv-diab',
    name: 'Diabetes Care / ذیابیطس (شوگر) کا علاج',
    category: 'Endocrinology / غدود اور شوگر',
    description: 'Intelligent glycemic management, insulin counseling, lifestyle modifications, and diabetic neuropathy/retinopathy screenings. / خون میں شوگر کنٹرول کرنا، انسولین کی رہنمائی اور پیچیدگیوں سے بچاؤ۔',
    duration: '25 mins / ۲۵ منٹ',
    price: 'Rs. 1,800',
    iconName: 'Droplet'
  },
  {
    id: 'srv-bp',
    name: 'Blood Pressure Management / بلڈ پریشر کنٹرول',
    category: 'Cardiology / امراض قلب',
    description: 'Hypertension screening, dynamic monitoring, cardiac health check, and customized pharmacotherapy plans. / ہائی بلڈ پریشر کا مستقل معائنہ، نگرانی اور دل کی صحت کا باقاعدہ چیک اپ۔',
    duration: '20 mins / ۲۰ منٹ',
    price: 'Rs. 1,500',
    iconName: 'Heart'
  },
  {
    id: 'srv-vacc',
    name: 'Vaccination / حفاظتی ٹیکے',
    category: 'Immunology / قوت مدافعت',
    description: 'Essential child immunizations, adult booster shots, travel vaccines, and annual flu vaccination campaigns. / بچوں کی حفاظتی ویکسینیشن، بڑوں کے ٹیکے اور فلو سے بچاؤ کے قطرے۔',
    duration: '15 mins / ۱۵ منٹ',
    price: 'Rs. 1,000 + Vaccine Cost',
    iconName: 'ShieldAlert'
  },
  {
    id: 'srv-lab',
    name: 'Laboratory Services / لیبارٹری ٹیسٹ',
    category: 'Diagnostics / تشخیصی ٹیسٹ',
    description: 'On-site blood collection, lipid panels, HbA1c, complete blood counts (CBC), liver function tests, and urinalysis. / کلینک میں خون کے نمونے، شوگر ٹیسٹ (HbA1c)، جگر اور گردوں کا معائنہ۔',
    duration: '10 mins / ۱۰ منٹ',
    price: 'Varies by Test',
    iconName: 'ClipboardList'
  },
  {
    id: 'srv-minor',
    name: 'Minor Procedures / چھوٹے آپریشن',
    category: 'Clinical Procedures / کلینکل سرجری',
    description: 'Wound dressing, abscess drainage, minor suturing, foreign body removal, and ear syringing carried out under sterile conditions. / زخموں کی پٹی، چھوٹے ٹانکے، کان کی صفائی اور جسم سے باہر کی چیزیں نکالنا۔',
    duration: '45 mins / ۴۵ منٹ',
    price: 'Rs. 3,000+',
    iconName: 'Scissors'
  },
  {
    id: 'srv-checkup',
    name: 'Executive Health Checkups / مکمل باڈی چیک اپ',
    category: 'Diagnostics / تشخیصی ٹیسٹ',
    description: 'A complete diagnostic battery including blood assays, ECG, lifestyle consultations, and preventive disease screening. / خون کے تفصیلی تجزیے، ای سی جی، اور احتیاطی تدابیر کی تفصیلی رپورٹ۔',
    duration: '60 mins / ۶۰ منٹ',
    price: 'Rs. 5,000',
    iconName: 'CheckSquare'
  },
  {
    id: 'srv-chronic',
    name: 'Chronic Disease Management / دیرینہ بیماریوں کا انتظام',
    category: 'General Medicine / عام طب',
    description: 'Structured follow-ups, medication reviews, and health tracking for chronic illnesses like asthma, COPD, arthritis, and thyroid disorders. / دمہ، جوڑوں کا درد، تھائرائڈ اور دیگر پرانی بیماریوں کا مستقل اور منظم علاج۔',
    duration: '30 mins / ۳۰ منٹ',
    price: 'Rs. 1,800',
    iconName: 'Layers'
  }
];
