export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  experience: string;
  availability: string[];
  image: string;
  bio: string;
  education: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  duration: string;
  price?: string;
  iconName: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName: string;
  date: string;
  medications: Medication[];
  instructions: string;
  patientAge?: string;
  disease?: string;
  diet?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  service: string;
  date: string;
  time: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  symptoms?: string;
  consultationNotes?: string;
  prescription?: Prescription;
  aiDisease?: string;
  aiCauses?: string;
  aiAdvice?: string;
  aiUrgency?: string;
  isManualPatient?: boolean;
  patientAge?: string;
  disease?: string;
  diet?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor' | 'admin' | 'receptionist';
  phone?: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isDisclaimer?: boolean;
}
