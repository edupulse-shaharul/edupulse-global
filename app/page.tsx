"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAIL = "edupulseshaharul@proton.me";

const DEFAULT_RESOURCES = [
  { id: 1, category: "Engineering", title: "Electrical Technology - B.L. Theraja (Vol-1)", chapter_title: "Chapter 1: DC Network Theorems (Thevenin & Norton)", bangla_summary: "ওহমের সূত্র, কার্শফের সূত্র এবং থেভেনিন থিওরেমের সহজ বাংলা ব্যাখ্যা ও BUET/DUET গাণিতিক সমাধান।", video_embed_url: "https://youtube.com", is_free: true },
  { id: 2, category: "Engineering", title: "Strength of Materials & SFD/BMD Master Guide", chapter_title: "Chapter 1: Shear Force & Bending Moment Diagram", bangla_summary: "BUET ও LGED জব পরীক্ষার জন্য SFD ও BMD অঙ্কনের শর্টকাট নিয়মাবলি।", is_free: true },
  { id: 3, category: "Medical & Nursing", title: "Human Anatomy & Clinical Nursing Guide", chapter_title: "Chapter 1: Cardiovascular System & Emergency Care", bangla_summary: "হৃৎপিণ্ডের গঠন, রক্ত সঞ্চালন এবং সিনিয়র স্টাফ নার্স নিয়োগ পরীক্ষার প্রশ্ন সমাধান।", is_free: true },
  { id: 4, category: "BCS & Govt Job", title: "বিসিএস প্রিলিমিনারি ১০ বিষয় মাস্টার গাইড", chapter_title: "অধ্যায় ১: সংবিধান, নৈতিকতা ও সুশাসন, ভূগোল ও দুর্যোগ ব্যবস্থাপনা", bangla_summary: "বিসিএস সিলেবাসের ১০টি বিষয়ের (বাংলা, ইংরেজি, গণিত, ICT, বিজ্ঞান, নৈতিকতা ও ভূগোল) অধ্যায়ভিত্তিক প্রস্তুতি।", is_free: false },
  { id: 5, category: "Religious & Literature", title: "আল-কুরআনুল কারীম (আরবি উচ্চারণ ও বাংলা অর্থসহ)", chapter_title: "সূরা আল-ফাতিহা ও সূরা আল-বাকারা (অর্থ ও তাফসির)", bangla_summary: "সবার জন্য সম্পূর্ণ ফ্রি আরবি উচ্চারণ ও সহজ বাংলা অনুবাদসহ কুরআন ও সহিহ হাদিস।", is_free: true },
  { id: 6, category: "Religious & Literature", title: "গীতা, ত্রিপিটক, বাইবেল ও ডা. জাকির নায়েক লেকচার সিরিজ", chapter_title: "পর্ব ১: সকল ধর্মের মূল বাণী ও তুলনামূলক ধর্মতত্ত্ব", bangla_summary: "হিন্দু, বৌদ্ধ ও খ্রিস্টান ধর্মগ্রন্থের বাংলা অনুবাদ এবং ডা. জাকির নায়েকের প্রশ্নোত্তর লেকচার।", is_free: true },
  { id: 7, category: "Religious & Literature", title: "বাংলা সাহিত্যের কালজয়ী উপন্যাস ও কবিতা সংকলন", chapter_title: "পর্ব ১: রবীন্দ্রনাথ, কাজী নজরুল ও জীবনানন্দ দাশের শ্রেষ্ঠ রচনা", bangla_summary: "সবার জন্য উন্মুক্ত বাংলা সাহিত্যের নির্বাচিত কবিতা, ছোটগল্প ও উপন্যাস।", is_free: true },
];

const DEFAULT_QUESTIONS = [
  { id: 1, question_text: "If a 220V, 50Hz AC supply is connected to a pure inductor of 0.1H, what is the inductive reactance (XL)?", options: ["31.42 Ω", "15.71 Ω", "62.83 Ω", "50.00 Ω"], correct_index: 0, bangla_explanation: "ব্যাখ্যা: XL = 2πfL = 2 × 3.1416 × 50 × 0.1 = 31.42 Ω।" },
  { id: 2, question_text: "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতা নিশ্চিত করা হয়েছে?", options: ["অনুচ্ছেদ ৩৬", "অনুচ্ছেদ ৩৭", "অনুচ্ছেদ ৩৯", "অনুচ্ছেদ ৪১"], correct_index: 2, bangla_explanation: "ব্যাখ্যা: সংবিধানের ৩৯(১) অনুচ্ছেদে চিন্তা ও বিবেকের স্বাধীনতার নিশ্চয়তা দেওয়া হয়েছে।" },
  { id: 3, question_text: "সুশাসনের মূল ভিত্তি কোনটি? (বিসিএস নৈতিকতা ও সুশাসন)", options: ["আইনের শাসন", "আমলাতন্ত্র", "সামরিক শাসন", "একদলীয় শাসন"], correct_index: 0, bangla_explanation: "ব্যাখ্যা: আইনের শাসন (Rule of Law) হলো সুশাসনের অন্যতম প্রধান ভিত্তি।" },
];

export default function EduPulseGlobalApp() {
  const [activeTab, setActiveTab] = useState("library");
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(30);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const [resources, setResources] = useState<any[]>(DEFAULT_RESOURCES);
  const [selectedCat, setSelectedCat] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [questions, setQuestions] = useState<any[]>(DEFAULT_QUESTIONS);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examScore, setExamScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600);
  const [leaderboard, setLeaderboard] = useState<any[]>([
    { user_name: "Tanvir Ahmed (BUET)", score: 2.75, total: 3 },
    { user_name: "Nusrat Jahan (BCS)", score: 2.50, total: 3 },
  ]);

  const [talents, setTalents] = useState<any[]>([
    { id: 1, student_name: "Arifur Rahman", talent_title: "কাজী নজরুল ইসলামের 'বিদ্রোহী' কবিতা আবৃত্তি", category: "আবৃত্তি", video_url: "https://youtube.com" },
    { id: 2, student_name: "Sumaiya Akter", talent_title: "দেশাত্মবোধক গান ও গিটার পরিবেশনা", category: "সংগীত", video_url: "https://youtube.com" },
  ]);
  const [talentForm, setTalentForm] = useState({ name: "", title: "", category: "সংগীত / আবৃত্তি", url: "" });

  const [donors, setDonors] = useState<any[]>([]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("All");
  const [donorForm, setDonorForm] = useState({ name: "", group: "O+", district: "", phone: "" });
  const [foundationForm, setFoundationForm] = useState({ type: "Ambulance", name: "", phone: "", district: "", details: "" });
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [adminForm, setAdminForm] = useState({ category: "Engineering", title: "", chapter_title: "", bangla_summary: "", video_embed_url: "", official_apply_link: "", is_free: true });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
