import { Doctor } from '../types';

export const doctors: Doctor[] = [
  {
    id: 'doc-faisal',
    name: 'Dr. Faisal Khan / ڈاکٹر فیصل خان',
    specialty: 'Senior Cardiologist & General Medicine / سینئر ماہر امراض قلب اور جنرل میڈیسن',
    rating: 5.0,
    experience: '18 Years / ۱۸ سالہ تجربہ',
    availability: ['Monday / پیر', 'Wednesday / بدھ', 'Friday / جمعہ'],
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=600&auto=format&fit=crop',
    bio: 'Specializes in interventional cardiology, blood pressure control, and cardiovascular disease prevention. Dedicated to providing compassionate, evidence-based care. / دل کے بائی پاس، اینجیو پلاسٹی، بلڈ پریشر اور دل کی بیماریوں سے بچاؤ کے ماہر۔ وہ مریضوں کی دیکھ بھال اور علاج انتہائی ہمدردی اور جدید سائنسی تحقیق کے مطابق کرتے ہیں۔',
    education: 'MBBS, FCPS (Cardiology), FACC (USA)'
  },
  {
    id: 'doc-aisha',
    name: 'Dr. Aisha Khan / ڈاکٹر عائشہ خان',
    specialty: 'Consultant Pediatrician & Child Health / کنسلٹنٹ ماہرِ اطفال و امراضِ بچوں',
    rating: 5.0,
    experience: '12 Years / ۱۲ سالہ تجربہ',
    availability: ['Tuesday / منگل', 'Thursday / جمعرات', 'Saturday / ہفتہ'],
    image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=600&auto=format&fit=crop',
    bio: 'Expert in pediatric vaccinations, childhood development tracking, and chronic pediatric illnesses. Dr. Aisha is known for her warm, friendly approach with children. / بچوں کے حفاظتی ٹیکے، نشوونما کی نگرانی اور بچوں کے پیچیدہ امراض کی ماہر۔ ڈاکٹر عائشہ بچوں کے ساتھ اپنے انتہائی مشفقانہ اور دوستانہ رویے کے لیے جانی جاتی ہیں۔',
    education: 'MBBS, DCH, MCPS (Pediatrics)'
  },
  {
    id: 'doc-sarah',
    name: 'Dr. Sarah Malik / ڈاکٹر سارہ ملک',
    specialty: 'OB/GYN & Women\'s Health Specialist / ماہر امراضِ نسواں و زچگی',
    rating: 4.9,
    experience: '15 Years / ۱۵ سالہ تجربہ',
    availability: ['Monday / پیر', 'Tuesday / منگل', 'Thursday / جمعرات'],
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=600&auto=format&fit=crop',
    bio: 'Specialist in maternal-fetal medicine, infertility counseling, and comprehensive women\'s health. Promotes proactive, preventive care at every stage of life. / بانجھ پن کا علاج، زچگی کی دیکھ بھال اور خواتین کی صحت کے پوشیدہ مسائل کی ماہر۔ وہ عورتوں کے تمام پیچیدہ طبی مسائل کا باقاعدہ معائنہ اور علاج فراہم کرتی ہیں۔',
    education: 'MBBS, MS (Obstetrics & Gynecology)'
  },
  {
    id: 'doc-zainab',
    name: 'Dr. Zainab Ahmed / ڈاکٹر زینب احمد',
    specialty: 'Consultant Diabetologist & Endocrinologist / کنسلٹنٹ ماہرِ ذیابیطس و شوگر',
    rating: 5.0,
    experience: '10 Years / ۱۰ سالہ تجربہ',
    availability: ['Wednesday / بدھ', 'Thursday / جمعرات', 'Friday / جمعہ'],
    image: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?q=80&w=600&auto=format&fit=crop',
    bio: 'Specialist in Type 1 & Type 2 Diabetes management, hormonal imbalances, and thyroid disease care. Focused on lifestyle-led medical management. / ٹائپ 1 اور ٹائپ 2 ذیابیطس، تھائرائڈ اور ہارمونز کے عدم توازن کے علاج کی ماہر۔ وہ دوائیوں کے ساتھ طرزِ زندگی میں تبدیلیوں کے ذریعے شوگر کنٹرول کرنے پر توجہ مرکوز کرتی ہیں۔',
    education: 'MBBS, FCPS (Endocrinology)'
  }
];
