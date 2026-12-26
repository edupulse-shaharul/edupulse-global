"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAIL = "edupulseshaharul@proton.me";
const ADMIN_SECRET_PIN = "454912";

const DEFAULT_RESOURCES = [
  { id: 1, category: "Engineering (Diploma & BSc)", dept: "EEE", authority: "BUET Pattern", coverColor: "#0f4c81", title: "Electrical Technology (Vol 1-4) - B.L. Theraja", chapter_title: "Chapter 1: DC Network Theorems (Thevenin, Norton & Superposition)", bangla_summary: "ওহমের সূত্র, কার্শফের সূত্র এবং থেভেনিন থিওরেমের বাংলা ও ইংরেজি উভয় ভার্সনে সিলেবাসভিত্তিক MCQ ও গাণিতিক সমাধান।", english_summary: "Complete BUET/PGCB/BPDB syllabus-based MCQ & analytical solutions on Ohm's Law, KCL/KVL, and Thevenin's Theorem.", full_notes: "মূল সূত্র: Vth = Open Circuit Voltage, Rth = Equivalent Resistance across load terminals.", video_embed_url: "https://youtube.com", pdf_url: "https://archive.org", is_free: true },
  { id: 2, category: "Engineering (Diploma & BSc)", dept: "EEE", authority: "BUET / DUET", coverColor: "#0f4c81", title: "Electrical Technology (Vol 1-4) - B.L. Theraja", chapter_title: "Chapter 2: AC Fundamentals, RLC Resonance & Power Factor", bangla_summary: "সাইন ওয়েভ, RMS ভ্যালু, সিরিজ ও প্যারালাল রেজোন্যান্স এবং পাওয়ার ফ্যাক্টর ইম্প্রুভমেন্টের MCQ ও লিখিত সমাধান।", english_summary: "AC circuit analysis, RMS/Average values, Series-Parallel Resonance, and Power Factor improvement math.", full_notes: "Resonant Frequency fr = 1 / (2π√LC). Quality Factor Q = (1/R)√(L/C).", video_embed_url: "https://youtube.com", pdf_url: "https://archive.org", is_free: true },
  { id: 3, category: "Engineering (Diploma & BSc)", dept: "EEE", authority: "BUET / MIST", coverColor: "#0f4c81", title: "Electrical Machines & Transformer - B.L. Theraja", chapter_title: "Chapter 3: Single & Three-Phase Transformer, Induction Motor", bangla_summary: "ট্রান্সফরমারের ভোল্টেজ রেগুলেশন, ইফিসিয়েন্সি, ওপেন ও শর্ট সার্কিট টেস্ট এবং ইনডাকশন মোটরের স্লিপ ও টর্ক।", english_summary: "Transformer efficiency, OC/SC tests, Three-phase Induction Motor slip, and synchronous speed equations.", full_notes: "Synchronous Speed Ns = 120f / P. Slip s = (Ns - N) / Ns.", video_embed_url: "https://youtube.com", pdf_url: "https://archive.org", is_free: false },
  { id: 4, category: "Engineering (Diploma & BSc)", dept: "Civil", authority: "BUET / DUET", coverColor: "#065f46", title: "Strength of Materials & Structural Analysis (R.S. Khurmi)", chapter_title: "Chapter 1: Shear Force & Bending Moment Diagram (SFD/BMD)", bangla_summary: "BUET, LGED, RHD ও PWD জব পরীক্ষার জন্য বাংলা ও ইংরেজি ভার্সনে SFD ও BMD অঙ্কনের শর্টকাট নিয়মাবলি ও MCQ।", english_summary: "Bilingual MCQ & written guide on Shear Force, Bending Moment, and Beam deflection for LGED, RHD, and PWD.", full_notes: "Point Load-এর জন্য Shear Force আয়তাকার এবং Bending Moment ত্রিভুজাকার হয়।", pdf_url: "https://archive.org", is_free: true },
  { id: 5, category: "Engineering (Diploma & BSc)", dept: "Civil", authority: "BUET Pattern", coverColor: "#065f46", title: "Reinforced Concrete Design (RCC) & Geotechnical Engg", chapter_title: "Chapter 2: Beam, Column Design, Water-Cement Ratio & Soil Bearing", bangla_summary: "কংক্রিট মিক্স ডিজাইন, স্ল্যাব ও কলাম রড ক্যালকুলেশন এবং সয়েল মেকানিক্সের অধ্যায়ভিত্তিক প্রস্তুতি।", english_summary: "RCC Beam/Column design, water-cement ratio, and soil bearing capacity for civil engineering exams.", full_notes: "Standard water-cement ratio for hydration: 0.35 to 0.40.", pdf_url: "https://archive.org", is_free: false },
  { id: 6, category: "Engineering (Diploma & BSc)", dept: "Mechanical", authority: "BUET / MIST", coverColor: "#9a3412", title: "Thermodynamics & Fluid Mechanics (R.S. Khurmi / Cengel)", chapter_title: "Chapter 1: Laws of Thermodynamics, Carnot Cycle & Rankine Cycle", bangla_summary: "PetroBangla, BPC ও BTEB ডিপ্লোমা/বিএসসি মেকানিক্যাল সিলেবাস অনুযায়ী বাংলা ও ইংরেজি MCQ ও লিখিত সমাধান।", english_summary: "Syllabus-oriented Thermodynamics MCQ & written guide for PetroBangla, BPC, and MIST/BUET pattern exams.", full_notes: "Carnot Efficiency η = 1 - (T2/T1).", pdf_url: "https://archive.org", is_free: true },
  { id: 7, category: "Engineering (Diploma & BSc)", dept: "CSE", authority: "BUET / BPSC", coverColor: "#3730a3", title: "Data Structures, Algorithms, DBMS & Operating Systems", chapter_title: "Chapter 1: Time Complexity, SQL Normalization & OSI 7 Layers", bangla_summary: "সহকারী প্রোগ্রামার ও আইটি অফিসার নিয়োগ পরীক্ষার জন্য বাংলা ও ইংরেজি উভয় ভার্সনে অধ্যায়ভিত্তিক MCQ ও কোডিং সমাধান।", english_summary: "Assistant Programmer & IT Officer exam preparation covering DS, Algo, Normalization, and Networking.", full_notes: "Binary Search Time Complexity: O(log n). OSI Model has 7 layers.", pdf_url: "https://archive.org", is_free: true },
  { id: 8, category: "Engineering (Diploma & BSc)", dept: "Power", authority: "BUET Pattern", coverColor: "#1e3a8a", title: "Power System Analysis, Substation & Industrial Electronics", chapter_title: "Chapter 1: Per-Unit System, Fault Analysis, Circuit Breaker & PLC", bangla_summary: "DESCO, NESCO, BREB ও পলিটেকনিক পাওয়ার/ইলেকট্রনিক্স ডিপার্টমেন্টের বাংলা ও ইংরেজি MCQ গাইড।", english_summary: "Power & Electronics department dual-language MCQ and written preparation for DESCO, NESCO, and BREB.", full_notes: "Zpu(new) = Zpu(old) × (kV_old / kV_new)² × (MVA_new / MVA_old).", pdf_url: "https://archive.org", is_free: true },
];
const EXTRA_RESOURCES = [
  { id: 9, category: "Medical & Nursing", dept: "Medical", authority: "BPSC / Govt", coverColor: "#be123c", title: "Human Anatomy, Physiology & Clinical Nursing Master Guide", chapter_title: "Chapter 1: Cardiovascular System, ECG & Emergency Patient Care", bangla_summary: "হৃৎপিণ্ডের গঠন, রক্ত সঞ্চালন এবং BCS Health ও সিনিয়র স্টাফ নার্স নিয়োগ পরীক্ষার প্রশ্ন সমাধান।", english_summary: "Complete Anatomy & Clinical Nursing guide for BCS Health Cadre and Senior Staff Nurse recruitment exams.", full_notes: "স্বাভাবিক রক্তচাপ: 120/80 mmHg। হৃদস্পন্দন: প্রতি মিনিটে ৭২ বার।", is_free: true },
  { id: 10, category: "BCS & Govt Job (All 10 Subjects)", dept: "BCS", authority: "BPSC / Govt", coverColor: "#047857", title: "বিসিএস প্রিলিমিনারি ১০ বিষয় ও ব্যাংক জব মাস্টার গাইড", chapter_title: "অধ্যায় ১: সংবিধান, নৈতিকতা ও সুশাসন, ভূগোল ও দুর্যোগ ব্যবস্থাপনা, ICT ও গণিত", bangla_summary: "বিসিএস সিলেবাসের ১০টি বিষয়ের (বাংলা, ইংরেজি, গণিত, ICT, বিজ্ঞান, নৈতিকতা ও ভূগোল) অধ্যায়ভিত্তিক পূর্ণাঙ্গ প্রস্তুতি।", english_summary: "All 10 subjects of BCS Preliminary & Combined Bank recruitment chapter-wise preparation.", full_notes: "সংবিধানের ৩৯ অনুচ্ছেদ: চিন্তা ও বিবেকের স্বাধীনতা। সুশাসনের মূল ভিত্তি: আইনের শাসন।", is_free: false },
  { id: 11, category: "Religious & Literature (Free)", dept: "All Religions", authority: "Open Archive", coverColor: "#065f46", title: "আল-কুরআনুল কারীম (আরবি উচ্চারণ ও বাংলা অর্থসহ) ও সহিহ হাদিস", chapter_title: "পর্ব ১: সূরা আল-ফাতিহা, সূরা আল-বাকারা ও নির্বাচিত সহিহ হাদিস সংকলন", bangla_summary: "সবার জন্য সম্পূর্ণ ফ্রি আরবি উচ্চারণ ও বাংলা অনুবাদসহ কুরআন ও সহিহ বুখারি/মুসলিম হাদিস।", english_summary: "Free Al-Quran with pronunciation and Bengali translation along with Sahih Hadith.", full_notes: "সকল মানুষের জন্য সম্পূর্ণ উন্মুক্ত ও ফ্রি।", is_free: true },
  { id: 12, category: "Religious & Literature (Free)", dept: "All Religions", authority: "Open Archive", coverColor: "#065f46", title: "গীতা, ত্রিপিটক, বাইবেল, ডা. জাকির নায়েক লেকচার ও বাংলা সাহিত্য", chapter_title: "পর্ব ২: তুলনামূলক ধর্মতত্ত্ব, ডা. জাকির নায়েক প্রশ্নোত্তর ও রবীন্দ্র-নজরুল সাহিত্য", bangla_summary: "হিন্দু, বৌদ্ধ ও খ্রিস্টান ধর্মগ্রন্থের বাংলা অনুবাদ, ডা. জাকির নায়েক লেকচার এবং কালজয়ী বাংলা সাহিত্য।", english_summary: "Gita, Tripitaka, Bible, Dr. Zakir Naik comparative religion lectures, and Bangla Literature.", full_notes: "জ্ঞান ও মানবতার সেবায় সবার জন্য উন্মুক্ত।", is_free: true },
  { id: 13, category: "Agriculture, Law, Teaching & Defense", dept: "All Professions", authority: "BPSC / Govt", coverColor: "#4338ca", title: "কৃষি, আইন (BJS/Bar), NTRCA শিক্ষক নিবন্ধন, ISSB ও ক্লাস ১-PhD গাইড", chapter_title: "অধ্যায় ১: NCTB ক্লাস ১-১২ বোর্ড বই, BJS আইন, NTRCA, ISSB ও PhD রিসার্চ", bangla_summary: "কৃষি ক্যাডার, সহকারী জজ, প্রাইমারি/NTRCA, প্রতিরক্ষা বাহিনী এবং ক্লাস ১ থেকে PhD ও AutoCAD/PLC স্কিল।", english_summary: "Agriculture, Judiciary, NTRCA, ISSB defense prep, NCTB Class 1-12 books, and PhD research.", full_notes: "পেনাল কোড ১৮৬০, NTRCA সিলেবাস এবং IEEE গবেষণা পত্র লেখার নিয়মাবলি।", pdf_url: "https://nctb.gov.bd", is_free: true },
];

const DEFAULT_QUESTIONS = [
  { id: 1, dept: "EEE", question_text_bn: "০.১ হেনরি (0.1H) ইনডাক্টরকে ২২০ ভোল্ট, ৫০ হার্জ এসি সাপ্লাইয়ে যুক্ত করলে ইনডাক্টিভ রিয়্যাক্ট্যান্স (XL) কত হবে?", question_text_en: "If a 220V, 50Hz AC supply is connected to a pure inductor of 0.1H, what is the inductive reactance (XL)?", options: ["31.42 Ω", "15.71 Ω", "62.83 Ω", "50.00 Ω"], correct_index: 0, bangla_explanation: "ব্যাখ্যা: XL = 2πfL = 2 × 3.1416 × 50 × 0.1 = 31.42 Ω।" },
  { id: 2, dept: "Civil", question_text_bn: "সিমেন্টের সম্পূর্ণ হাইড্রেশনের (Hydration) জন্য সাধারণত ওয়াটার-সিমেন্ট অনুপাত কত প্রয়োজন?", question_text_en: "What is the standard water-cement ratio generally required for complete hydration of cement?", options: ["0.20 to 0.25", "0.35 to 0.40", "0.55 to 0.65", "0.70 to 0.80"], correct_index: 1, bangla_explanation: "ব্যাখ্যা: সিমেন্টের সম্পূর্ণ হাইড্রেশনের জন্য ০.৩৫ থেকে ০.৪০ ওয়াটার-সিমেন্ট অনুপাত প্রয়োজন।" },
  { id: 3, dept: "BCS & Non-Dept", question_text_bn: "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতা নিশ্চিত করা হয়েছে?", question_text_en: "Which article of the Constitution of Bangladesh guarantees freedom of thought and conscience?", options: ["অনুচ্ছেদ ৩৬ (Article 36)", "অনুচ্ছেদ ৩৭ (Article 37)", "অনুচ্ছেদ ৩৯ (Article 39)", "অনুচ্ছেদ ৪১ (Article 41)"], correct_index: 2, bangla_explanation: "ব্যাখ্যা: সংবিধানের ৩৯(১) অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতার নিশ্চয়তা দেওয়া হয়েছে।" },
  { id: 4, dept: "BCS & Non-Dept", question_text_bn: "সুশাসনের মূল ভিত্তি কোনটি? (বিসিএস নৈতিকতা ও সুশাসন)", question_text_en: "What is the core foundation of Good Governance?", options: ["আইনের শাসন (Rule of Law)", "আমলাতন্ত্র (Bureaucracy)", "সামরিক শাসন (Martial Law)", "একদলীয় শাসন (One-party Rule)"], correct_index: 0, bangla_explanation: "ব্যাখ্যা: আইনের শাসন (Rule of Law) হলো সুশাসনের অন্যতম প্রধান ভিত্তি।" },
];

const OFFICIAL_PORTALS = [
  { group: "🇧🇩 দেশীয় ভর্তি ও চাকরি", title: "Teletalk All Govt Jobs & BPSC", desc: "বিসিএস, পিএসসি ও সকল সরকারি চাকরির সরাসরি আবেদন", url: "https://teletalk.com.bd" },
  { group: "🇧🇩 দেশীয় ভর্তি ও চাকরি", title: "Bdjobs.com & LinkedIn Jobs", desc: "দেশের সকল বেসরকারি, ইঞ্জিনিয়ারিং ও আন্তর্জাতিক চাকরি", url: "https://bdjobs.com" },
  { group: "🇧🇩 দেশীয় ভর্তি ও চাকরি", title: "BTEB পলিটেকনিক ও ভোকেশনাল ভর্তি", desc: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং ও কারিগরি ভর্তি পোর্টাল", url: "http://btebadmission.gov.bd" },
  { group: "🇧🇩 দেশীয় ভর্তি ও চাকরি", title: "XI Class, NU, DGME মেডিকেল ও GST গুচ্ছ ভর্তি", desc: "কলেজ, মেডিকেল, নার্সিং ও বিশ্ববিদ্যালয় ভর্তি পোর্টাল", url: "https://xiclassadmission.gov.bd" },
  { group: "🇧🇩 দেশীয় ভর্তি ও চাকরি", title: "Bangladesh Bank Recruitment", desc: "বাংলাদেশ ব্যাংক ও সমন্বিত সরকারি ব্যাংক নিয়োগ", url: "https://bb.org.bd" },
  { group: "🎓 সরকারি ও আন্তর্জাতিক বৃত্তি", title: "PMEAT, DTE, NST ও শিক্ষা মন্ত্রণালয় বৃত্তি", desc: "প্রধানমন্ত্রী শিক্ষা সহায়তা ট্রাস্ট, কারিগরি ও বৈদেশিক বৃত্তি", url: "https://shed.gov.bd" },
  { group: "🎓 সরকারি ও আন্তর্জাতিক বৃত্তি", title: "Commonwealth, Chevening (UK) & Fulbright (USA)", desc: "যুক্তরাজ্য ও আমেরিকায় ফুল-ফান্ডেড মাস্টার্স ও পিএইচডি", url: "https://fcdo.gov.uk" },
  { group: "🎓 সরকারি ও আন্তর্জাতিক বৃত্তি", title: "DAAD (Germany), Erasmus (Europe) & MEXT (Japan)", desc: "জার্মানি, ইউরোপ ও জাপান সরকারের সম্পূর্ণ ফ্রি বৃত্তি", url: "https://daad.de" },
  { group: "🎓 সরকারি ও আন্তর্জাতিক বৃত্তি", title: "Türkiye Bursları, Australia Awards & GKS Korea", desc: "তুরস্ক, অস্ট্রেলিয়া ও দক্ষিণ কোরিয়ায় ফুল-ফান্ডেড বৃত্তি", url: "https://turkiyeburslari.gov.tr" },
];
export default function EduPulseGlobalApp() {
  const [activeTab, setActiveTab] = useState("library");
  const [selectedChapter, setSelectedChapter] = useState<any>(null);
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedAuthority, setSelectedAuthority] = useState("All");
  const [langVersion, setLangVersion] = useState<"bn" | "en">("bn");

  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [trialDaysLeft, setTrialDaysLeft] = useState(30);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const [paymentInfo, setPaymentInfo] = useState({
    bkash: "01568092511 (Personal)",
    nagad: "Admin থেকে সেট করুন",
    rocket: "Admin থেকে সেট করুন",
    bank: "Midland Bank Savings A/C (Admin থেকে সেট করুন)",
    fee: "১৯৯ টাকা (৬ মাস প্যাক)",
  });

  const [resources, setResources] = useState<any[]>([...DEFAULT_RESOURCES, ...EXTRA_RESOURCES]);
  const [selectedCat, setSelectedCat] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [questions, setQuestions] = useState<any[]>(DEFAULT_QUESTIONS);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examScore, setExamScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600);
  const [leaderboard, setLeaderboard] = useState<any[]>([
    { user_name: "Tanvir Ahmed (BUET EEE)", score: 3.75, total: 4 },
    { user_name: "Nusrat Jahan (BCS)", score: 3.50, total: 4 },
  ]);

  const [talents, setTalents] = useState<any[]>([
    { id: 1, student_name: "Arifur Rahman", talent_title: "কাজী নজরুল ইসলামের 'বিদ্রোহী' কবিতা আবৃত্তি", category: "আবৃত্তি", video_url: "https://youtube.com" },
  ]);
  const [talentForm, setTalentForm] = useState({ name: "", title: "", category: "সংগীত / আবৃত্তি / উদ্ভাবন", url: "" });

  const [donors, setDonors] = useState<any[]>([
    { id: 1, donor_name: "Engr. Shaharul (Admin)", blood_group: "O+", district: "Dhaka / Savar", phone: "01568092511" }
  ]);
  const [bloodRequests, setBloodRequests] = useState<any[]>([
    { id: 1, patient_name: "জরুরি রোগী (ঢাকা মেডিকেল)", blood_group: "A+", bags: "২ ব্যাগ", hospital_address: "DMCH, Dhaka", phone: "01568092511" }
  ]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("All");
  const [donorForm, setDonorForm] = useState({ name: "", group: "O+", district: "", phone: "" });
  const [bloodReqForm, setBloodReqForm] = useState({ patient_name: "", group: "O+", bags: "১ ব্যাগ", address: "", phone: "" });

  const [foundationForm, setFoundationForm] = useState({ type: "Ambulance", name: "", phone: "", district: "", details: "" });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [foundationRequests, setFoundationRequests] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const [adminForm, setAdminForm] = useState({ category: "Engineering (Diploma & BSc)", dept: "EEE", authority: "BUET Pattern", title: "", chapter_title: "", bangla_summary: "", english_summary: "", full_notes: "", video_embed_url: "", pdf_url: "", is_free: true });
  const [qForm, setQForm] = useState({ dept: "EEE", question_bn: "", question_en: "", opt0: "", opt1: "", opt2: "", opt3: "", correct: 0, exp: "" });
  const [shaharulPhoto, setShaharulPhoto] = useState("");
  const [rabbaniPhoto, setRabbaniPhoto] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [trxId, setTrxId] = useState("");
  useEffect(() => {
    checkUserAndDevice();
    fetchAllData();
    const savedPay = localStorage.getItem("edupulse_payment_info");
    if (savedPay) setPaymentInfo(JSON.parse(savedPay));
    const sPhoto = localStorage.getItem("edupulse_shaharul_photo");
    if (sPhoto) setShaharulPhoto(sPhoto);
    const rPhoto = localStorage.getItem("edupulse_rabbani_photo");
    if (rPhoto) setRabbaniPhoto(rPhoto);
  }, []);

  useEffect(() => {
    if (activeTab === "exam" && !examSubmitted && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timer);
    }
    if (timeLeft === 0 && !examSubmitted) handleExamSubmit();
  }, [activeTab, examSubmitted, timeLeft]);

  async function checkUserAndDevice() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      setIsAdmin(session.user.email === ADMIN_EMAIL);
      const created = new Date(session.user.created_at || Date.now()).getTime();
      const daysPassed = Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24));
      setTrialDaysLeft(Math.max(0, 30 - daysPassed));
      if (localStorage.getItem("edupulse_sub_" + session.user.email) === "active") setIsSubscribed(true);
    }
  }

  async function fetchAllData() {
    const { data: resData } = await supabase.from("academic_resources").select("*").order("id", { ascending: false });
    if (resData && resData.length > 0) setResources([...resData, ...DEFAULT_RESOURCES, ...EXTRA_RESOURCES]);
    const { data: qData } = await supabase.from("exam_questions").select("*");
    if (qData && qData.length > 0) setQuestions([...qData, ...DEFAULT_QUESTIONS]);
    const { data: bData } = await supabase.from("blood_bank").select("*").order("id", { ascending: false });
    if (bData && bData.length > 0) setDonors(bData);
    const { data: cData } = await supabase.from("community_chat").select("*").order("id", { ascending: true }).limit(50);
    if (cData) setMessages(cData);
    const { data: tData } = await supabase.from("student_talents").select("*").order("id", { ascending: false });
    if (tData && tData.length > 0) setTalents(tData);
    const { data: fData } = await supabase.from("foundation_requests").select("*").order("id", { ascending: false });
    if (fData) setFoundationRequests(fData);
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    if (authMode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
      if (error) alert(error.message);
      else alert("অ্যাকাউন্ট তৈরি হয়েছে! এখন লগইন করুন (৩০ দিন ফ্রি ট্রায়াল চালু হয়েছে)।");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
      else if (data.user) {
        setUser(data.user);
        setIsAdmin(data.user.email === ADMIN_EMAIL);
        setActiveTab("library");
      }
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setPinVerified(false);
  }

  function handleSavePaymentSettings(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem("edupulse_payment_info", JSON.stringify(paymentInfo));
    alert("bKash, Nagad, Rocket ও Midland Bank অ্যাকাউন্ট তথ্য সফলভাবে আপডেট হয়েছে!");
  }

  async function handleAdminUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || !pinVerified) return alert("অ্যাডমিন পিন ভেরিফাই করুন!");
    setUploading(true);
    let finalPdfUrl = adminForm.pdf_url;
    if (pdfFile) {
      const fileName = `${Date.now()}_${pdfFile.name}`;
      const { error: uploadError } = await supabase.storage.from("books_pdfs").upload(fileName, pdfFile);
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from("books_pdfs").getPublicUrl(fileName);
        finalPdfUrl = urlData.publicUrl;
      }
    }
    const { error } = await supabase.from("academic_resources").insert([{
      category: adminForm.category, sub_category: adminForm.dept, title: adminForm.title,
      chapter_title: adminForm.chapter_title, bangla_summary: adminForm.bangla_summary,
      video_embed_url: adminForm.video_embed_url || null, pdf_url: finalPdfUrl || null, is_free: adminForm.is_free,
    }]);
    setUploading(false);
    if (error) alert("Error: " + error.message);
    else {
      alert("নতুন অধ্যায়, নোট ও ভিডিও সফলভাবে লাইভ হয়েছে!");
      setAdminForm({ category: "Engineering (Diploma & BSc)", dept: "EEE", authority: "BUET Pattern", title: "", chapter_title: "", bangla_summary: "", english_summary: "", full_notes: "", video_embed_url: "", pdf_url: "", is_free: true });
      setPdfFile(null);
      fetchAllData();
    }
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin || !pinVerified) return;
    const opts = [qForm.opt0, qForm.opt1, qForm.opt2, qForm.opt3];
    const { error } = await supabase.from("exam_questions").insert([{
      exam_category: qForm.dept, question_text: qForm.question_bn || qForm.question_en, options: opts, correct_index: Number(qForm.correct), bangla_explanation: qForm.exp,
    }]);
    if (!error) {
      alert("নতুন MCQ প্রশ্ন লাইভ এক্সামে যুক্ত হয়েছে!");
      setQForm({ dept: "EEE", question_bn: "", question_en: "", opt0: "", opt1: "", opt2: "", opt3: "", correct: 0, exp: "" });
      fetchAllData();
    }
  }

  async function handlePhotoUpload(file: File | null, target: "shaharul" | "rabbani") {
    if (!file || !isAdmin) return;
    const fileName = `tribute_${target}_${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from("books_pdfs").upload(fileName, file);
    if (!error) {
      const { data } = supabase.storage.from("books_pdfs").getPublicUrl(fileName);
      if (target === "shaharul") {
        setShaharulPhoto(data.publicUrl);
        localStorage.setItem("edupulse_shaharul_photo", data.publicUrl);
      } else {
        setRabbaniPhoto(data.publicUrl);
        localStorage.setItem("edupulse_rabbani_photo", data.publicUrl);
      }
      alert("ছবি সফলভাবে আপলোড হয়েছে!");
    }
  }

  function handleExamSubmit() {
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] !== undefined) {
        if (answers[idx] === q.correct_index) score += 1;
        else score -= 0.25;
      }
    });
    setExamScore(score);
    setExamSubmitted(true);
    const studentName = user ? user.email.split("@")[0] : "Guest Candidate";
    setLeaderboard([{ user_name: studentName, score, total: questions.length }, ...leaderboard]);
  }

  async function handleAddTalent(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("student_talents").insert([{ student_name: talentForm.name, talent_title: talentForm.title, category: talentForm.category, video_url: talentForm.url }]);
    setTalents([{ id: Date.now(), student_name: talentForm.name, talent_title: talentForm.title, category: talentForm.category, video_url: talentForm.url }, ...talents]);
    setTalentForm({ name: "", title: "", category: "সংগীত / আবৃত্তি / উদ্ভাবন", url: "" });
    alert("আপনার ট্যালেন্ট ভিডিও যুক্ত হয়েছে!");
  }

  async function handleAddDonor(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("blood_bank").insert([{ donor_name: donorForm.name, blood_group: donorForm.group, district: donorForm.district, phone: donorForm.phone, whatsapp_number: donorForm.phone, imo_number: donorForm.phone }]);
    setDonors([{ id: Date.now(), donor_name: donorForm.name, blood_group: donorForm.group, district: donorForm.district, phone: donorForm.phone }, ...donors]);
    setDonorForm({ name: "", group: "O+", district: "", phone: "" });
    if (!error) fetchAllData();
    alert("রক্তদাতা হিসেবে আপনার নাম যুক্ত হয়েছে!");
  }

  function handleAddBloodRequest(e: React.FormEvent) {
    e.preventDefault();
    setBloodRequests([{ id: Date.now(), patient_name: bloodReqForm.patient_name, blood_group: bloodReqForm.group, bags: bloodReqForm.bags, hospital_address: bloodReqForm.address, phone: bloodReqForm.phone }, ...bloodRequests]);
    setBloodReqForm({ patient_name: "", group: "O+", bags: "১ ব্যাগ", address: "", phone: "" });
    alert("জরুরি রক্তের আবেদন তালিকাভুক্ত হয়েছে!");
  }

  async function handleFoundationSubmit(e: React.FormEvent) {
    e.preventDefault();
    let uploadedDocUrl = "";
    if (docFile) {
      const fName = `doc_${Date.now()}_${docFile.name}`;
      const { error: uErr } = await supabase.storage.from("books_pdfs").upload(fName, docFile);
      if (!uErr) {
        const { data: uData } = supabase.storage.from("books_pdfs").getPublicUrl(fName);
        uploadedDocUrl = uData.publicUrl;
      }
    }
    const { error } = await supabase.from("foundation_requests").insert([{ request_type: foundationForm.type, applicant_name: foundationForm.name, phone: foundationForm.phone, district: foundationForm.district, details: foundationForm.details, document_url: uploadedDocUrl || null }]);
    if (!error) {
      alert("গোলাম রব্বানী ফাউন্ডেশনে আপনার আবেদন ও ডকুমেন্ট জমা হয়েছে!");
      setFoundationForm({ type: "Ambulance", name: "", phone: "", district: "", details: "" });
      setDocFile(null);
      fetchAllData();
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await supabase.from("community_chat").insert([{ sender_name: user ? user.email.split("@")[0] : "Guest Student", sender_email: user?.email || "", message: newMessage }]);
    setNewMessage("");
    fetchAllData();
  }

  const filteredResources = resources.filter((item) => {
    const matchCat = selectedCat === "All" || item.category === selectedCat;
    const matchDept = selectedDept === "All" || (item.dept || item.sub_category || "").toLowerCase().includes(selectedDept.toLowerCase());
    const matchAuth = selectedAuthority === "All" || (item.authority || "").toLowerCase().includes(selectedAuthority.toLowerCase());
    const matchSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || item.chapter_title?.toLowerCase().includes(searchQuery.toLowerCase()) || item.bangla_summary?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchDept && matchAuth && matchSearch;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", paddingBottom: "60px" }}>
      <header style={{ background: "linear-gradient(135deg, #064e3b, #047857)", color: "#fff", padding: "18px 16px" }}>
        <div style={{ maxWidth: "1150px", margin: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <span style={{ background: "#065f46", padding: "3px 10px", borderRadius: "99px", fontSize: "11px" }}>Shaharul Labs & Golam Rabbani Foundation</span>
            <h1 style={{ margin: "6px 0 2px", fontSize: "22px" }}>EduPulse Global — National Academy & Welfare Hub</h1>
            <p style={{ margin: 0, fontSize: "12px", color: "#a7f3d0" }}>Diploma & BSc (বাংলা/English) • BUET/BCS • ফ্রি ধর্মগ্রন্থ • ২৫+ ভর্তি/বৃত্তি • অ্যাম্বুলেন্স ও ব্লাড ব্যাংক</p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {user ? (
              <>
                <span className="badge">{isAdmin ? "👑 Admin: Shaharul" : `${user.email} (${isSubscribed ? "৬ মাস প্রো" : `${trialDaysLeft} দিন ফ্রি ট্রায়াল`})`}</span>
                <button onClick={handleLogout} style={{ background: "#dc2626", color: "#fff" }}>Logout</button>
              </>
            ) : (
              <button onClick={() => setActiveTab("auth")} style={{ background: "#f59e0b", color: "#0f172a" }}>Login / ৩০ দিন ফ্রি ট্রায়াল</button>
            )}
            <button onClick={() => alert("ব্রাউজারের থ্রি-ডট (⋮) মেনু থেকে 'Add to Home screen' বা 'Install App' চাপুন!")} style={{ background: "#065f46", color: "#fff", border: "1px solid #34d399" }}>
              📲 Install App
            </button>
          </div>
        </div>
      </header>

      <nav style={{ background: "#ffffff", padding: "10px 16px", boxShadow: "0 2px 6px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 20 }}>
        <div style={{ maxWidth: "1150px", margin: "auto", display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button onClick={() => { setActiveTab("library"); setSelectedChapter(null); }} style={{ background: activeTab === "library" ? "#065f46" : "#f1f5f9", color: activeTab === "library" ? "#fff" : "#1e293b" }}>📚 লাইব্রেরি, ধর্মগ্রন্থ ও ভিডিও</button>
          <button onClick={() => setActiveTab("jobs")} style={{ background: activeTab === "jobs" ? "#065f46" : "#f1f5f9", color: activeTab === "jobs" ? "#fff" : "#1e293b" }}>🌍 ২৫+ ভর্তি, চাকরি ও বৃত্তি পোর্টাল</button>
          <button onClick={() => setActiveTab("exam")} style={{ background: activeTab === "exam" ? "#065f46" : "#f1f5f9", color: activeTab === "exam" ? "#fff" : "#1e293b" }}>📝 Live MCQ (বাংলা/English)</button>
          <button onClick={() => setActiveTab("talent")} style={{ background: activeTab === "talent" ? "#065f46" : "#f1f5f9", color: activeTab === "talent" ? "#fff" : "#1e293b" }}>🎤 Talent Zone</button>
          <button onClick={() => setActiveTab("foundation")} style={{ background: activeTab === "foundation" ? "#065f46" : "#f1f5f9", color: activeTab === "foundation" ? "#fff" : "#1e293b" }}>🚑 ফাউন্ডেশন ও শ্রদ্ধাঞ্জলি</button>
          <button onClick={() => setActiveTab("blood")} style={{ background: activeTab === "blood" ? "#dc2626" : "#fee2e2", color: activeTab === "blood" ? "#fff" : "#b91c1c" }}>🩸 ব্লাড ব্যাংক (Donor + Request)</button>
          <button onClick={() => setActiveTab("chat")} style={{ background: activeTab === "chat" ? "#065f46" : "#f1f5f9", color: activeTab === "chat" ? "#fff" : "#1e293b" }}>💬 ইউজার চ্যাট</button>
          {isAdmin && <button onClick={() => setActiveTab("admin")} style={{ background: "#f59e0b", color: "#0f172a" }}>⚙️ Admin Super-Panel (PIN)</button>}
        </div>
      </nav>

      <main style={{ maxWidth: "1150px", margin: "18px auto", padding: "0 16px" }}>
        {activeTab === "library" && (
          <div>
            {selectedChapter ? (
              <div className="bg-white">
                <button onClick={() => setSelectedChapter(null)} style={{ background: "#1e293b", color: "#fff", marginBottom: "12px" }}>← অধ্যায় তালিকায় ফিরে যান</button>
                {user && <div style={{ fontSize: "11px", color: "#94a3b8", textAlign: "right" }}>In-App Secure Reader • Licensed to {user.email}</div>}
                <span className="badge">{selectedChapter.category} • {selectedChapter.dept}</span>
                <h2 style={{ margin: "8px 0 4px" }}>{selectedChapter.title}</h2>
                <h4 style={{ color: "#047857", margin: "0 0 12px" }}>{selectedChapter.chapter_title}</h4>

                {!selectedChapter.is_free && trialDaysLeft === 0 && !isSubscribed && !isAdmin ? (
                  <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "16px", borderRadius: "10px" }}>
                    <h3 style={{ color: "#b91c1c" }}>🔒 আপনার ৩০ দিনের ফ্রি ট্রায়াল শেষ হয়েছে!</h3>
                    <p style={{ fontSize: "13px" }}>৬ মাসের প্রিমিয়াম প্যাক আনলক করতে <strong>{paymentInfo.fee}</strong> নিচের নম্বরে Send Money করে Transaction ID দিন:</p>
                    <p style={{ fontSize: "13px", background: "#fff", padding: "10px", borderRadius: "8px" }}>
                      <strong>bKash:</strong> {paymentInfo.bkash} <br />
                      <strong>Nagad:</strong> {paymentInfo.nagad} | <strong>Rocket:</strong> {paymentInfo.rocket} <br />
                      <strong>Bank:</strong> {paymentInfo.bank}
                    </p>
                    <input placeholder="Transaction ID লিখুন..." value={trxId} onChange={(e) => setTrxId(e.target.value)} />
                    <button onClick={() => { if (trxId) { setIsSubscribed(true); if (user) localStorage.setItem("edupulse_sub_" + user.email, "active"); alert("অভিনন্দন! ৬ মাসের প্রো প্যাক আনলক হয়েছে!"); } }} style={{ background: "#065f46", color: "#fff" }}>
                      সাবস্ক্রিপশন আনলক করুন
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gap: "12px" }}>
                    <div style={{ background: "#f0fdf4", padding: "12px", borderRadius: "8px" }}>
                      <strong>১. সহজ বাংলা ও ইংরেজি ব্যাখ্যা:</strong>
                      <p style={{ fontSize: "13px", margin: "6px 0" }}>{langVersion === "bn" ? selectedChapter.bangla_summary : (selectedChapter.english_summary || selectedChapter.bangla_summary)}</p>
                    </div>
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "12px", borderRadius: "8px" }}>
                      <strong>২. মূল অধ্যায়ের নোট ও সূত্রাবলি (Download Blocked • Watermarked):</strong>
                      <p style={{ fontSize: "13px", margin: "6px 0" }}>{selectedChapter.full_notes || selectedChapter.bangla_summary}</p>
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {selectedChapter.pdf_url && <a href={`https://archive.org/search?query=${encodeURIComponent(selectedChapter.title)}`} target="_blank" rel="noreferrer" style={{ background: "#047857", color: "#fff", padding: "8px 14px" }}>📖 মূল বই / Archive PDF খুলুন ↗</a>}
                      {selectedChapter.video_embed_url && <a href={selectedChapter.video_embed_url} target="_blank" rel="noreferrer" style={{ background: "#dc2626", color: "#fff", padding: "8px 14px" }}>▶️ ভিডিও / অডিও লেকচার দেখুন ↗</a>}
                      <button onClick={() => setActiveTab("exam")} style={{ background: "#f59e0b", color: "#0f172a" }}>📝 এই অধ্যায়ের MCQ কুইজ দিন</button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="bg-white">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
                    <strong>সিলেবাস ভার্সন:</strong>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button onClick={() => setLangVersion("bn")} style={{ background: langVersion === "bn" ? "#065f46" : "#e2e8f0", color: langVersion === "bn" ? "#fff" : "#0f172a" }}>🇧🇩 বাংলা ভার্সন</button>
                      <button onClick={() => setLangVersion("en")} style={{ background: langVersion === "en" ? "#065f46" : "#e2e8f0", color: langVersion === "en" ? "#fff" : "#0f172a" }}>🇬🇧 English Version</button>
                    </div>
                  </div>
                  <input type="text" placeholder="🔍 বই, অধ্যায়, কুরআন, গীতা, Theraja বা BCS লিখে খুঁজুন..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                  <select value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)}>
                    <option value="All">সকল বিভাগ ও পেশা (All Sectors)</option>
                    <option value="Engineering (Diploma & BSc)">Engineering (Diploma & BSc)</option>
                    <option value="Medical & Nursing">Medical & Nursing</option>
                    <option value="BCS & Govt Job (All 10 Subjects)">BCS & Govt Job (All 10 Subjects)</option>
                    <option value="Religious & Literature (Free)">ধর্মগ্রন্থ (কুরআন, গীতা, ত্রিপিটক, বাইবেল) ও সাহিত্য (ফ্রি)</option>
                    <option value="Agriculture, Law, Teaching & Defense">কৃষি, আইন, শিক্ষক নিবন্ধন, ব্যাংক, ISSB ও ক্লাস ১-PhD</option>
                  </select>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "bold", paddingTop: "6px" }}>Department:</span>
                    {["All", "EEE", "Civil", "Mechanical", "CSE", "Power", "Medical", "BCS"].map((d) => (
                      <button key={d} onClick={() => setSelectedDept(d)} style={{ padding: "4px 10px", fontSize: "12px", background: selectedDept === d ? "#047857" : "#f1f5f9", color: selectedDept === d ? "#fff" : "#1e293b" }}>{d}</button>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "12px", fontWeight: "bold", paddingTop: "6px" }}>Exam Authority:</span>
                    {["All", "BUET", "DUET", "MIST", "BPSC", "Open Archive"].map((auth) => (
                      <button key={auth} onClick={() => setSelectedAuthority(auth)} style={{ padding: "4px 10px", fontSize: "12px", background: selectedAuthority === auth ? "#065f46" : "#f1f5f9", color: selectedAuthority === auth ? "#fff" : "#1e293b" }}>{auth}</button>
                    ))}
                  </div>
                </div>

                <div className="grid">
                  {filteredResources.map((item) => (
                    <div key={item.id} className="bg-white" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <div style={{ background: item.coverColor || "#0f4c81", color: "#fff", padding: "12px", borderRadius: "8px", marginBottom: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <div style={{ fontSize: "10px", opacity: 0.85, textTransform: "uppercase" }}>{item.dept} • {item.authority || "Standard Edition"}</div>
                            <div style={{ fontWeight: "bold", fontSize: "13px", marginTop: "2px" }}>{item.title}</div>
                          </div>
                          <span style={{ background: "rgba(255,255,255,0.2)", padding: "3px 8px", borderRadius: "6px", fontSize: "10px" }}>{item.is_free ? "FREE" : "PRO"}</span>
                        </div>
                        <p style={{ fontWeight: "bold", color: "#047857", fontSize: "13px", margin: 0 }}>{item.chapter_title}</p>
                        <p style={{ fontSize: "13px", color: "#475569", marginTop: "6px" }}>{langVersion === "bn" ? item.bangla_summary : (item.english_summary || item.bangla_summary)}</p>
                      </div>
                      <button onClick={() => setSelectedChapter(item)} style={{ background: "#065f46", color: "#fff", marginTop: "12px", width: "100%" }}>
                        🔒 অধ্যায়ের ভেতরে প্রবেশ করুন (নোট, ভিডিও ও কুইজ) →
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid" style={{ marginTop: "20px" }}>
                  <div className="bg-white">
                    <span className="badge">Scholarship & Welfare Fund</span>
                    <h3 style={{ margin: "8px 0 4px" }}>Merit Scholarship & Aid Fund</h3>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "bold", margin: "8px 0 4px" }}>
                      <span>Donation Progress</span><span>62% Funded</span>
                    </div>
                    <div style={{ width: "100%", height: "10px", background: "#dcfce7", borderRadius: "99px", overflow: "hidden", marginBottom: "10px" }}>
                      <div style={{ width: "62%", height: "100%", background: "#047857" }} />
                    </div>
                    <button onClick={() => setActiveTab("foundation")} style={{ background: "#047857", color: "#fff" }}>Donate Now / বৃত্তি আবেদন</button>
                  </div>

                  <div className="bg-white" style={{ borderLeft: "4px solid #dc2626" }}>
                    <span className="badge" style={{ background: "#fee2e2", color: "#b91c1c" }}>🩸 Blood Bank Direct Connect</span>
                    <h3 style={{ margin: "8px 0 4px" }}>{donors[0]?.blood_group || "O+"} Blood Donor - {donors[0]?.district || "Dhaka"}</h3>
                    <p style={{ fontSize: "12px", color: "#16a34a", margin: "0 0 8px" }}>● Available • জরুরি রক্তের প্রয়োজন বা রক্তদাতা হতে ক্লিক করুন</p>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <a href={`tel:${donors[0]?.phone || "01568092511"}`} style={{ background: "#047857", color: "#fff", padding: "6px 12px" }}>📞 Call</a>
                      <a href={`https://wa.me{donors[0]?.phone || "01568092511"}`} target="_blank" rel="noreferrer" style={{ background: "#16a34a", color: "#fff", padding: "6px 12px" }}>💬 WhatsApp</a>
                      <button onClick={() => setActiveTab("blood")} style={{ background: "#dc2626", color: "#fff" }}>🆘 জরুরি রক্ত লাগবে / সব দেখুন</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {activeTab === "jobs" && (
          <div className="grid">
            {OFFICIAL_PORTALS.map((p, idx) => (
              <a key={idx} href={p.url} target="_blank" rel="noreferrer">
                <span className="badge">{p.group}</span>
                <h3 style={{ margin: "8px 0 4px" }}>{p.title}</h3>
                <p style={{ fontSize: "13px", color: "#475569", margin: 0 }}>{p.desc} (সরাসরি অফিশিয়াল পোর্টাল ↗)</p>
              </a>
            ))}
          </div>
        )}

        {activeTab === "exam" && (
          <div className="bg-white">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <h2>লাইভ মডেল টেস্ট (Diploma, BSc, BUET & BCS প্যাটার্ন)</h2>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <button onClick={() => setLangVersion("bn")} style={{ padding: "4px 10px", fontSize: "12px", background: langVersion === "bn" ? "#065f46" : "#e2e8f0", color: langVersion === "bn" ? "#fff" : "#0f172a" }}>🇧🇩 বাংলা</button>
                <button onClick={() => setLangVersion("en")} style={{ padding: "4px 10px", fontSize: "12px", background: langVersion === "en" ? "#065f46" : "#e2e8f0", color: langVersion === "en" ? "#fff" : "#0f172a" }}>🇬🇧 English</button>
                <span className="badge" style={{ background: "#fee2e2", color: "#b91c1c" }}>⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}</span>
              </div>
            </div>
            <p style={{ color: "#dc2626", fontSize: "12px" }}>সতর্কতা: প্রতিটি ভুল উত্তরের জন্য ০.২৫ নম্বর কাটা যাবে।</p>
            {questions.map((q, idx) => {
              const opts = Array.isArray(q.options) ? q.options : JSON.parse(q.options);
              const qText = langVersion === "bn" ? (q.question_text_bn || q.question_text) : (q.question_text_en || q.question_text);
              return (
                <div key={q.id} style={{ border: "1px solid #e2e8f0", padding: "12px", borderRadius: "8px", marginBottom: "12px" }}>
                  <p style={{ fontWeight: "bold", fontSize: "14px" }}>{idx + 1}. {qText}</p>
                  <div className="grid">
                    {opts.map((opt: string, oIdx: number) => (
                      <button key={oIdx} onClick={() => !examSubmitted && setAnswers({ ...answers, [idx]: oIdx })} style={{ textAlign: "left", background: answers[idx] === oIdx ? "#065f46" : "#f1f5f9", color: answers[idx] === oIdx ? "#fff" : "#0f172a" }}>
                        {opt}
                      </button>
                    ))}
                  </div>
                  {examSubmitted && <p style={{ fontSize: "12px", color: "#065f46", background: "#d1fae5", padding: "8px", borderRadius: "6px", marginTop: "8px" }}>✅ সঠিক উত্তর: {opts[q.correct_index]} | {q.bangla_explanation}</p>}
                </div>
              );
            })}
            {!examSubmitted ? (
              <button onClick={handleExamSubmit} style={{ background: "#065f46", color: "#fff" }}>খাতা জমা দিন (Submit Exam)</button>
            ) : (
              <div style={{ padding: "12px", background: "#fef3c7", borderRadius: "8px", fontWeight: "bold" }}>আপনার প্রাপ্ত নম্বর: {examScore} / {questions.length}</div>
            )}
            <div style={{ marginTop: "20px", borderTop: "1px solid #e2e8f0", paddingTop: "12px" }}>
              <h3>🏆 জাতীয় লাইভ মেরিট লিস্ট (Leaderboard)</h3>
              {leaderboard.map((entry, i) => (
                <div key={i} style={{ padding: "6px 0", fontSize: "13px", borderBottom: "1px dashed #e2e8f0" }}>
                  <strong>#{i + 1} {entry.user_name}</strong> — নম্বর: {entry.score} / {entry.total}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "talent" && (
          <div>
            <form onSubmit={handleAddTalent} className="bg-white">
              <h3>🎤 স্টুডেন্ট ট্যালেন্ট শোকেস (আপনার গান, আবৃত্তি বা প্রতিভার ভিডিও যুক্ত করুন)</h3>
              <input required placeholder="শিক্ষার্থীর নাম" value={talentForm.name} onChange={(e) => setTalentForm({ ...talentForm, name: e.target.value })} />
              <input required placeholder="প্রতিভার শিরোনাম" value={talentForm.title} onChange={(e) => setTalentForm({ ...talentForm, title: e.target.value })} />
              <input required placeholder="YouTube বা Facebook ভিডিও লিংক" value={talentForm.url} onChange={(e) => setTalentForm({ ...talentForm, url: e.target.value })} />
              <button type="submit">ট্যালেন্ট পাবলিশ করুন</button>
            </form>
            <div className="grid">
              {talents.map((t) => (
                <div key={t.id} className="bg-white">
                  <span className="badge">{t.category}</span>
                  <h4 style={{ margin: "8px 0 4px" }}>{t.talent_title}</h4>
                  <p style={{ fontSize: "13px", color: "#475569" }}>শিল্পী: {t.student_name}</p>
                  <a href={t.video_url} target="_blank" rel="noreferrer" style={{ background: "#047857", color: "#fff", padding: "6px 12px" }}>▶️ ভিডিও দেখুন ↗</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "foundation" && (
          <div>
            <div className="bg-white" style={{ textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", gap: "24px", marginBottom: "12px" }}>
                <div>
                  {shaharulPhoto ? (
                    <img src={shaharulPhoto} alt="Shaharul" style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", border: "2px solid #047857" }} />
                  ) : (
                    <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#d1fae5", margin: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#065f46", border: "2px solid #047857" }}>Shaharul</div>
                  )}
                  <p style={{ fontWeight: "bold", fontSize: "12px", margin: "4px 0 0" }}>Engineer Md. Shaharul Islam</p>
                  <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>উদ্ভাবক ও প্রতিষ্ঠাতা</p>
                </div>
                <div>
                  {rabbaniPhoto ? (
                    <img src={rabbaniPhoto} alt="Golam Rabbani" style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover", border: "2px solid #d97706" }} />
                  ) : (
                    <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "#fef3c7", margin: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#92400e", border: "2px solid #d97706" }}>Rabbani</div>
                  )}
                  <p style={{ fontWeight: "bold", fontSize: "12px", margin: "4px 0 0" }}>Late Golam Rabbani</p>
                  <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>প্রিয় প্রয়াত ভাই</p>
                </div>
              </div>
              <span className="badge">ভালোবাসা ও শ্রদ্ধায় উৎসর্গীকৃত — Golam Rabbani Foundation</span>
              <h2>প্রিয় প্রয়াত ভাই গোলাম রব্বানীর পবিত্র স্মৃতির প্রতি উৎসর্গীকৃত</h2>
              <p style={{ fontSize: "13px", color: "#475569", lineHeight: "1.6" }}>
                এই প্ল্যাটফর্মটি আমার প্রিয় প্রয়াত ভাই গোলাম রব্বানী-এর স্মৃতির প্রতি উৎসর্গ করা হলো, যিনি অসুস্থ অবস্থায় অ্যাম্বুলেন্সের অভাবে চিকিৎসা কেন্দ্রে নেওয়ার পথে ইন্তেকাল করেন। পাশাপাশি আমার পরম শ্রদ্ধেয় পিতা মোঃ কাশেম আলী (Md. Kashem Ali), মাতা মোছাঃ সুলতানা রাজিয়া চৌধুরী (Most. Sultana Razia Chowdhury), বড় ভাই মোঃ সুলতানুল আরেফিন (Md. Sultanul Arefin), ছোট ভাই মাহফুজার রহমান (Mahafuzer Rahman) এবং ছোট বোন মোছাঃ ফাতেমাতুজ্জোহরা (Most. Fatematuzzohora) সহ পরিবারের সবার দোয়া ও অনুপ্রেরণায় মানুষের সেবায় এটি নিবেদিত।
              </p>
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "12px", borderRadius: "10px", marginTop: "12px", textAlign: "left" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>
                  <span>🚑 অ্যাম্বুলেন্স ও মেধাবৃত্তি তহবিল সংগ্রহ অগ্রগতি</span><span>62% Funded</span>
                </div>
                <div style={{ width: "100%", height: "10px", background: "#dcfce7", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ width: "62%", height: "100%", background: "#047857" }} />
                </div>
                <p style={{ fontSize: "12px", marginTop: "8px", color: "#065f46" }}>
                  <strong>অনুদান পাঠানোর মাধ্যম:</strong> bKash: {paymentInfo.bkash} | Nagad: {paymentInfo.nagad} | Rocket: {paymentInfo.rocket} | Bank: {paymentInfo.bank}
                </p>
              </div>
            </div>

            <form onSubmit={handleFoundationSubmit} className="bg-white">
              <h3>অ্যাম্বুলেন্স সেবা, ডকুমেন্টসহ মেধাবৃত্তি বা অনুদানের আবেদন ফর্ম</h3>
              <select value={foundationForm.type} onChange={(e) => setFoundationForm({ ...foundationForm, type: e.target.value })}>
                <option value="Ambulance">🚑 স্বল্প ভাড়ায় জরুরি অ্যাম্বুলেন্স প্রয়োজন</option>
                <option value="Scholarship">🎓 মেধাবৃত্তি / অসচ্ছল শিক্ষার্থী সাহায্য আবেদন (মার্কশিট/NID সহ)</option>
                <option value="Donation">🤝 ফাউন্ডেশনে অনুদান (Donation) দিতে চাই</option>
              </select>
              <input required placeholder="আপনার পূর্ণ নাম" value={foundationForm.name} onChange={(e) => setFoundationForm({ ...foundationForm, name: e.target.value })} />
              <input required placeholder="মোবাইল নম্বর" value={foundationForm.phone} onChange={(e) => setFoundationForm({ ...foundationForm, phone: e.target.value })} />
              <input required placeholder="জেলা ও ঠিকানা" value={foundationForm.district} onChange={(e) => setFoundationForm({ ...foundationForm, district: e.target.value })} />
              <textarea required placeholder="বিস্তারিত বিবরণ বা অনুদানের Transaction ID লিখুন..." value={foundationForm.details} onChange={(e) => setFoundationForm({ ...foundationForm, details: e.target.value })} />
              <div style={{ marginBottom: "10px", fontSize: "12px" }}>
                <strong>প্রমাণপত্র (Marksheet / NID / সার্টিফিকেট) আপলোড করুন (ঐচ্ছিক):</strong>
                <input type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
              </div>
              <button type="submit">আবেদন জমা দিন</button>
            </form>
          </div>
        )}

        {activeTab === "blood" && (
          <div>
            <div className="grid">
              {/* ১. রক্তদাতা নিবন্ধন ফর্ম */}
              <div className="bg-white" style={{ borderLeft: "4px solid #047857" }}>
                <h3 style={{ color: "#065f46" }}>🩸 রক্তদাতা হিসেবে নিবন্ধন করুন (Donor)</h3>
                <form onSubmit={handleAddDonor}>
                  <input required placeholder="রক্তদাতার নাম" value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} />
                  <select value={donorForm.group} onChange={(e) => setDonorForm({ ...donorForm, group: e.target.value })}>
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                  <input required placeholder="জেলা ও এলাকা (যেমন: সাভার, ঢাকা)" value={donorForm.district} onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })} />
                  <input required placeholder="মোবাইল নম্বর (Call / WhatsApp / IMO)" value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} />
                  <button type="submit" style={{ background: "#065f46", color: "#fff", width: "100%" }}>রক্তদাতা তালিকায় যুক্ত হোন</button>
                </form>
              </div>

              {/* ২. জরুরি রক্তের আবেদনকারী ফর্ম (Blood Requester) */}
              <div className="bg-white" style={{ borderLeft: "4px solid #dc2626" }}>
                <h3 style={{ color: "#b91c1c" }}>🆘 জরুরি রক্তের প্রয়োজন? আবেদন করুন</h3>
                <form onSubmit={handleAddBloodRequest}>
                  <input required placeholder="রোগী বা আবেদনকারীর নাম" value={bloodReqForm.patient_name} onChange={(e) => setBloodReqForm({ ...bloodReqForm, patient_name: e.target.value })} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <select value={bloodReqForm.group} onChange={(e) => setBloodReqForm({ ...bloodReqForm, group: e.target.value })}>
                      {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>গ্রুপ: {g}</option>)}
                    </select>
                    <select value={bloodReqForm.bags} onChange={(e) => setBloodReqForm({ ...bloodReqForm, bags: e.target.value })}>
                      {["১ ব্যাগ", "২ ব্যাগ", "৩ ব্যাগ", "৪+ ব্যাগ"].map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <input required placeholder="হাসপাতালের নাম ও পূর্ণ ঠিকানা" value={bloodReqForm.address} onChange={(e) => setBloodReqForm({ ...bloodReqForm, address: e.target.value })} />
                  <input required placeholder="যোগাযোগের মোবাইল নম্বর" value={bloodReqForm.phone} onChange={(e) => setBloodReqForm({ ...bloodReqForm, phone: e.target.value })} />
                  <button type="submit" style={{ background: "#dc2626", color: "#fff", width: "100%" }}>জরুরি রক্তের পোস্ট দিন</button>
                </form>
              </div>
            </div>

            <div className="bg-white" style={{ marginTop: "12px" }}>
              <select value={bloodGroupFilter} onChange={(e) => setBloodGroupFilter(e.target.value)} style={{ marginBottom: 0 }}>
                <option value="All">🔍 সকল রক্তের গ্রুপ অনুযায়ী ফিল্টার করুন (All Groups)</option>
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div className="grid">
              <div>
                <h3>🆘 জরুরি রক্তের আবেদনসমূহ (Emergency Requests)</h3>
                {bloodRequests.filter((r) => bloodGroupFilter === "All" || r.blood_group === bloodGroupFilter).map((r) => (
                  <div key={r.id} className="bg-white" style={{ borderLeft: "4px solid #dc2626" }}>
                    <span className="badge" style={{ background: "#fee2e2", color: "#b91c1c" }}>প্রয়োজন: {r.blood_group} ({r.bags})</span>
                    <h4 style={{ margin: "6px 0 2px" }}>{r.patient_name}</h4>
                    <p style={{ fontSize: "12px", color: "#475569", margin: "0 0 8px" }}>📍 {r.hospital_address}</p>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <a href={`tel:${r.phone}`} style={{ background: "#dc2626", color: "#fff", padding: "5px 10px" }}>📞 Call</a>
                      <a href={`https://wa.me{r.phone}`} target="_blank" rel="noreferrer" style={{ background: "#16a34a", color: "#fff", padding: "5px 10px" }}>💬 WhatsApp</a>
                      <a href={`imo://chat/${r.phone}`} style={{ background: "#2563eb", color: "#fff", padding: "5px 10px" }}>📱 IMO</a>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3>🩸 নিবন্ধিত রক্তদাতাবৃন্দ (Available Donors)</h3>
                {donors.filter((d) => bloodGroupFilter === "All" || d.blood_group === bloodGroupFilter).map((d) => (
                  <div key={d.id} className="bg-white">
                    <span className="badge" style={{ background: "#d1fae5", color: "#065f46" }}>গ্রুপ: {d.blood_group}</span>
                    <h4 style={{ margin: "6px 0 2px" }}>{d.donor_name}</h4>
                    <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 8px" }}>📍 জেলা: {d.district}</p>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <a href={`tel:${d.phone}`} style={{ background: "#047857", color: "#fff", padding: "5px 10px" }}>📞 Call</a>
                      <a href={`https://wa.me{d.phone}`} target="_blank" rel="noreferrer" style={{ background: "#16a34a", color: "#fff", padding: "5px 10px" }}>💬 WhatsApp</a>
                      <a href={`imo://chat/${d.phone}`} style={{ background: "#2563eb", color: "#fff", padding: "5px 10px" }}>📱 IMO</a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div className="bg-white">
            <h3>💬 শিক্ষার্থী ও চাকরিপ্রার্থীদের উন্মুক্ত আলোচনা</h3>
            <div style={{ height: "220px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px", marginBottom: "10px", background: "#f8fafc" }}>
              {messages.map((m) => (
                <div key={m.id} style={{ background: "#fff", padding: "6px 10px", borderRadius: "6px", marginBottom: "6px", fontSize: "13px" }}>
                  <strong style={{ color: "#065f46" }}>{m.sender_name}: </strong><span>{m.message}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "8px" }}>
              <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="আপনার প্রশ্ন বা বার্তা লিখুন..." style={{ marginBottom: 0 }} />
              <button type="submit">পাঠান</button>
            </form>
          </div>
        )}

        {activeTab === "admin" && isAdmin && (
          <div>
            {!pinVerified ? (
              <div className="bg-white" style={{ maxWidth: "400px", margin: "auto", border: "2px solid #f59e0b" }}>
                <h3>🔐 অ্যাডমিন সিকিউরিটি পিন লক</h3>
                <p style={{ fontSize: "12px", color: "#64748b" }}>আপনার ৬ ডিজিটের গোপন অ্যাডমিন পিন কোড দিন:</p>
                <input type="password" placeholder="Admin PIN লিখুন..." value={pinInput} onChange={(e) => setPinInput(e.target.value)} />
                <button onClick={() => { if (pinInput === ADMIN_SECRET_PIN) setPinVerified(true); else alert("ভুল পিন কোড!"); }} style={{ width: "100%" }}>
                  পিন আনলক করুন
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "16px" }}>
                <form onSubmit={handleSavePaymentSettings} className="bg-white" style={{ border: "2px solid #047857" }}>
                  <h3>💳 পেমেন্ট ও ব্যাংক অ্যাকাউন্ট সেটিংস (মোবাইল থেকে আপডেট করুন)</h3>
                  <input placeholder="bKash নম্বর" value={paymentInfo.bkash} onChange={(e) => setPaymentInfo({ ...paymentInfo, bkash: e.target.value })} />
                  <input placeholder="Nagad নম্বর" value={paymentInfo.nagad} onChange={(e) => setPaymentInfo({ ...paymentInfo, nagad: e.target.value })} />
                  <input placeholder="Rocket নম্বর" value={paymentInfo.rocket} onChange={(e) => setPaymentInfo({ ...paymentInfo, rocket: e.target.value })} />
                  <input placeholder="Midland Bank Savings Account তথ্য" value={paymentInfo.bank} onChange={(e) => setPaymentInfo({ ...paymentInfo, bank: e.target.value })} />
                  <input placeholder="সাবস্ক্রিপশন ফি" value={paymentInfo.fee} onChange={(e) => setPaymentInfo({ ...paymentInfo, fee: e.target.value })} />
                  <button type="submit">পেমেন্ট তথ্য সেভ করুন</button>
                </form>

                <div className="bg-white">
                  <h3>🖼️ শ্রদ্ধাঞ্জলি কার্ডের আসল ছবি আপলোড (ফোন থেকে সিলেক্ট করুন)</h3>
                  <div style={{ marginBottom: "8px", fontSize: "12px" }}>
                    <strong>Engineer Md. Shaharul Islam-এর ছবি:</strong>
                    <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null, "shaharul")} />
                  </div>
                  <div style={{ fontSize: "12px" }}>
                    <strong>Late Golam Rabbani-এর ছবি:</strong>
                    <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null, "rabbani")} />
                  </div>
                </div>

                <form onSubmit={handleAdminUpload} className="bg-white" style={{ border: "2px solid #f59e0b" }}>
                  <h3>📚 নতুন অধ্যায়, বই, ভিডিও ও PDF আপলোড (No-Code)</h3>
                  <select value={adminForm.category} onChange={(e) => setAdminForm({ ...adminForm, category: e.target.value })}>
                    <option value="Engineering (Diploma & BSc)">Engineering (Diploma & BSc)</option>
                    <option value="Medical & Nursing">Medical & Nursing</option>
                    <option value="BCS & Govt Job (All 10 Subjects)">BCS & Govt Job (All 10 Subjects)</option>
                    <option value="Religious & Literature (Free)">ধর্মগ্রন্থ ও সাহিত্য (সবার জন্য ফ্রি)</option>
                    <option value="Agriculture, Law, Teaching & Defense">কৃষি, আইন, শিক্ষক নিবন্ধন, ব্যাংক ও ক্লাস ১-PhD</option>
                  </select>
                  <input required placeholder="ডিপার্টমেন্ট (EEE, Civil, Mechanical, CSE, BCS)" value={adminForm.dept} onChange={(e) => setAdminForm({ ...adminForm, dept: e.target.value })} />
                  <input required placeholder="বই বা বিষয়ের নাম" value={adminForm.title} onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })} />
                  <input required placeholder="অধ্যায়ের নাম (Chapter Title)" value={adminForm.chapter_title} onChange={(e) => setAdminForm({ ...adminForm, chapter_title: e.target.value })} />
                  <textarea required placeholder="বাংলা সারসংক্ষেপ ও মূল নোট" value={adminForm.bangla_summary} onChange={(e) => setAdminForm({ ...adminForm, bangla_summary: e.target.value })} />
                  <input placeholder="YouTube ভিডিও লিংক (ঐচ্ছিক)" value={adminForm.video_embed_url} onChange={(e) => setAdminForm({ ...adminForm, video_embed_url: e.target.value })} />
                  <input placeholder="Archive.org / Google Drive লিংক (ঐচ্ছিক)" value={adminForm.pdf_url} onChange={(e) => setAdminForm({ ...adminForm, pdf_url: e.target.value })} />
                  <div style={{ marginBottom: "10px", fontSize: "12px" }}>
                    <strong>ফোন থেকে সরাসরি PDF আপলোড (ঐচ্ছিক):</strong>
                    <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
                  </div>
                  <button disabled={uploading} type="submit" style={{ width: "100%" }}>{uploading ? "আপলোড হচ্ছে..." : "পাবলিশ করুন (Live Now)"}</button>
                </form>

                <form onSubmit={handleAddQuestion} className="bg-white">
                  <h3>📝 নতুন Live MCQ প্রশ্ন ও ব্যাখ্যা যুক্ত করুন</h3>
                  <input required placeholder="ডিপার্টমেন্ট (EEE, Civil, BCS)" value={qForm.dept} onChange={(e) => setQForm({ ...qForm, dept: e.target.value })} />
                  <input required placeholder="প্রশ্ন (বাংলা ভার্সন)" value={qForm.question_bn} onChange={(e) => setQForm({ ...qForm, question_bn: e.target.value })} />
                  <input placeholder="Question (English Version)" value={qForm.question_en} onChange={(e) => setQForm({ ...qForm, question_en: e.target.value })} />
                  <input required placeholder="Option 1" value={qForm.opt0} onChange={(e) => setQForm({ ...qForm, opt0: e.target.value })} />
                  <input required placeholder="Option 2" value={qForm.opt1} onChange={(e) => setQForm({ ...qForm, opt1: e.target.value })} />
                  <input required placeholder="Option 3" value={qForm.opt2} onChange={(e) => setQForm({ ...qForm, opt2: e.target.value })} />
                  <input required placeholder="Option 4" value={qForm.opt3} onChange={(e) => setQForm({ ...qForm, opt3: e.target.value })} />
                  <select value={qForm.correct} onChange={(e) => setQForm({ ...qForm, correct: Number(e.target.value) })}>
                    <option value={0}>সঠিক উত্তর: Option 1</option>
                    <option value={1}>সঠিক উত্তর: Option 2</option>
                    <option value={2}>সঠিক উত্তর: Option 3</option>
                    <option value={3}>সঠিক উত্তর: Option 4</option>
                  </select>
                  <textarea required placeholder="সঠিক উত্তরের বাংলা ব্যাখ্যা" value={qForm.exp} onChange={(e) => setQForm({ ...qForm, exp: e.target.value })} />
                  <button type="submit" style={{ width: "100%" }}>প্রশ্ন ব্যাংকে যুক্ত করুন</button>
                </form>

                <div className="bg-white">
                  <h3>📋 ফাউন্ডেশন ও বৃত্তির জমাকৃত আবেদনসমূহ ({foundationRequests.length})</h3>
                  {foundationRequests.map((req) => (
                    <div key={req.id} style={{ borderBottom: "1px solid #e2e8f0", padding: "8px 0", fontSize: "13px" }}>
                      <strong>[{req.request_type}] {req.applicant_name}</strong> ({req.phone} - {req.district})
                      <p style={{ margin: "4px 0" }}>{req.details}</p>
                      {req.document_url && <a href={req.document_url} target="_blank" rel="noreferrer" style={{ padding: "2px 8px" }}>📄 ডকুমেন্ট দেখুন ↗</a>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "auth" && (
          <form onSubmit={handleAuth} className="bg-white" style={{ maxWidth: "420px", margin: "auto" }}>
            <h3>{authMode === "login" ? "লগইন করুন (Admin / Student)" : "নতুন অ্যাকাউন্ট (৩০ দিন ফ্রি ট্রায়াল)"}</h3>
            {authMode === "signup" && <input required placeholder="আপনার পূর্ণ নাম" value={fullName} onChange={(e) => setFullName(e.target.value)} />}
            <input required type="email" placeholder="ইমেইল অ্যাড্রেস" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input required type="password" placeholder="পাসওয়ার্ড" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="submit" style={{ width: "100%" }}>{authMode === "login" ? "লগইন করুন" : "অ্যাকাউন্ট খুলুন"}</button>
            <p onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")} style={{ fontSize: "12px", textAlign: "center", color: "#047857", cursor: "pointer", textDecoration: "underline", marginTop: "10px" }}>
              {authMode === "login" ? "নতুন অ্যাকাউন্ট খুলতে এখানে ক্লিক করুন" : "আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন"}
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
