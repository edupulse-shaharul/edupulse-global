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
  useEffect(() => {
    checkUser();
    fetchAllData();
  }, []);

  useEffect(() => {
    if (activeTab === "exam" && !examSubmitted && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [activeTab, examSubmitted, timeLeft]);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      setIsAdmin(session.user.email === ADMIN_EMAIL);
      const created = new Date(session.user.created_at || Date.now()).getTime();
      const daysPassed = Math.floor((Date.now() - created) / (1000 * 60 * 60 * 24));
      setTrialDaysLeft(Math.max(0, 30 - daysPassed));
    }
  }

  async function fetchAllData() {
    const { data: resData } = await supabase.from("academic_resources").select("*").order("id", { ascending: false });
    if (resData && resData.length > 0) setResources(resData);
    const { data: qData } = await supabase.from("exam_questions").select("*");
    if (qData && qData.length > 0) setQuestions(qData);
    const { data: bData } = await supabase.from("blood_bank").select("*").order("id", { ascending: false });
    if (bData) setDonors(bData);
    const { data: cData } = await supabase.from("community_chat").select("*").order("id", { ascending: true }).limit(50);
    if (cData) setMessages(cData);
    const { data: tData } = await supabase.from("student_talents").select("*").order("id", { ascending: false });
    if (tData && tData.length > 0) setTalents(tData);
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
  }

  async function handleAdminUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdmin) return alert("শুধুমাত্র অ্যাডমিন এই পরিবর্তন করতে পারবেন!");
    setUploading(true);
    let uploadedPdfUrl = "";
    if (pdfFile) {
      const fileName = `${Date.now()}_${pdfFile.name}`;
      const { error: uploadError } = await supabase.storage.from("books_pdfs").upload(fileName, pdfFile);
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from("books_pdfs").getPublicUrl(fileName);
        uploadedPdfUrl = urlData.publicUrl;
      }
    }
    const { error } = await supabase.from("academic_resources").insert([{ ...adminForm, pdf_url: uploadedPdfUrl || null }]);
    setUploading(false);
    if (error) alert("Error: " + error.message);
    else {
      alert("নতুন বই/অধ্যায় ও ভিডিও সফলভাবে লাইভ হয়েছে!");
      setAdminForm({ category: "Engineering", title: "", chapter_title: "", bangla_summary: "", video_embed_url: "", official_apply_link: "", is_free: true });
      setPdfFile(null);
      fetchAllData();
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
    setTalentForm({ name: "", title: "", category: "সংগীত / আবৃত্তি", url: "" });
    alert("আপনার ট্যালেন্ট ভিডিও যুক্ত হয়েছে!");
  }

  async function handleAddDonor(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("blood_bank").insert([{ donor_name: donorForm.name, blood_group: donorForm.group, district: donorForm.district, phone: donorForm.phone, whatsapp_number: donorForm.phone, imo_number: donorForm.phone }]);
    if (!error) {
      alert("রক্তদাতা হিসেবে আপনার নাম যুক্ত হয়েছে!");
      setDonorForm({ name: "", group: "O+", district: "", phone: "" });
      fetchAllData();
    }
  }

  async function handleFoundationSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("foundation_requests").insert([{ request_type: foundationForm.type, applicant_name: foundationForm.name, phone: foundationForm.phone, district: foundationForm.district, details: foundationForm.details }]);
    if (!error) {
      alert("গোলাম রব্বানী ফাউন্ডেশনে আপনার আবেদন/তথ্য জমা হয়েছে!");
      setFoundationForm({ type: "Ambulance", name: "", phone: "", district: "", details: "" });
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
    const matchSearch = item.title?.toLowerCase().includes(searchQuery.toLowerCase()) || item.chapter_title?.toLowerCase().includes(searchQuery.toLowerCase()) || item.bangla_summary?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <div>
            <span>EduPulse Global & Golam Rabbani Foundation</span>
            <h1>জাতীয় ডিজিটাল লাইব্রেরি, ক্যারিয়ার ও মানবকল্যাণ পোর্টাল</h1>
            <p>BUET/BCS • ফ্রি ধর্মগ্রন্থ ও সাহিত্য • Teletalk/Bdjobs/LinkedIn • অ্যাম্বুলেন্স ও ব্লাড ব্যাংক</p>
          </div>
          <div style={{ marginTop: "10px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {user ? (
              <>
                <span className="badge">{isAdmin ? "👑 Admin: Shaharul" : `${user.email} (ফ্রি ট্রায়াল বাকি: ${trialDaysLeft} দিন)`}</span>
                <button onClick={handleLogout} className="bg-red-600 text-white">Logout</button>
              </>
            ) : (
              <button onClick={() => setActiveTab("auth")} className="bg-amber-500">Login / ৩০ দিন ফ্রি ট্রায়াল</button>
            )}
            <button onClick={() => alert("ব্রাউজারের থ্রি-ডট (⋮) মেনু থেকে 'Add to Home screen' বা 'Install App' চাপুন!")} style={{ background: "#065f46", color: "#fff" }}>
              📲 Install Mobile App
            </button>
          </div>
        </div>
      </header>

      <nav>
        <div>
          <button onClick={() => setActiveTab("library")} className={activeTab === "library" ? "bg-emerald-800" : ""}>📚 লাইব্রেরি, ধর্মগ্রন্থ ও ভিডিও</button>
          <button onClick={() => setActiveTab("jobs")} className={activeTab === "jobs" ? "bg-emerald-800" : ""}>💼 Teletalk, Bdjobs, LinkedIn ও বৃত্তি</button>
          <button onClick={() => setActiveTab("exam")} className={activeTab === "exam" ? "bg-emerald-800" : ""}>📝 Live MCQ ও মেরিট লিস্ট</button>
          <button onClick={() => setActiveTab("talent")} className={activeTab === "talent" ? "bg-emerald-800" : ""}>🎤 Talent Zone</button>
          <button onClick={() => setActiveTab("foundation")} className={activeTab === "foundation" ? "bg-emerald-800" : ""}>🚑 গোলাম রব্বানী ফাউন্ডেশন ও শ্রদ্ধাঞ্জলি</button>
          <button onClick={() => setActiveTab("blood")} className={activeTab === "blood" ? "bg-red-600" : ""}>🩸 সরাসরি ব্লাড ব্যাংক</button>
          <button onClick={() => setActiveTab("chat")} className={activeTab === "chat" ? "bg-emerald-800" : ""}>💬 ইউজার চ্যাট</button>
          {isAdmin && <button onClick={() => setActiveTab("admin")} className="bg-amber-500">⚙️ Admin Upload (No-Code)</button>}
        </div>
      </nav>

      <main>
        {activeTab === "library" && (
          <div>
            <div className="bg-white">
              <input type="text" placeholder="🔍 বই, অধ্যায়, কুরআন, গীতা, Theraja বা BCS লিখে খুঁজুন..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              <select value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)}>
                <option value="All">সকল বিভাগ (All)</option>
                <option value="Engineering">Engineering (BUET/DUET)</option>
                <option value="Medical & Nursing">Medical & Nursing</option>
                <option value="BCS & Govt Job">BCS & Govt Job (All 10 Subjects)</option>
                <option value="Religious & Literature">ধর্মগ্রন্থ (কুরআন, গীতা, ত্রিপিটক, বাইবেল) ও সাহিত্য</option>
              </select>
            </div>
            <div className="grid">
              {filteredResources.map((item) => (
                <div key={item.id} className="bg-white">
                  {user && <div style={{ fontSize: "10px", color: "#94a3b8", textAlign: "right" }}>Protected Reader • {user.email}</div>}
                  <span className="badge">{item.category} • {item.is_free ? "সম্পূর্ণ ফ্রি" : "৩০ দিন ফ্রি ট্রায়াল"}</span>
                  <h3 style={{ margin: "8px 0 4px" }}>{item.title}</h3>
                  <p style={{ fontWeight: "bold", color: "#047857", fontSize: "13px", margin: 0 }}>{item.chapter_title}</p>
                  <p style={{ fontSize: "13px", color: "#475569", marginTop: "6px" }}>{item.bangla_summary}</p>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
                    {item.pdf_url && <a href={item.pdf_url} target="_blank" rel="noreferrer" style={{ background: "#047857", color: "#fff", padding: "6px 12px" }}>📖 অধ্যায় পড়ুন (PDF)</a>}
                    {item.video_embed_url && <a href={item.video_embed_url} target="_blank" rel="noreferrer" style={{ background: "#dc2626", color: "#fff", padding: "6px 12px" }}>▶️ ভিডিও / অডিও ক্লাস দেখুন</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="grid">
            <a href="https://teletalk.com.bd" target="_blank" rel="noreferrer">
              <h3>🇧🇩 Teletalk All Jobs</h3>
              <p>বিসিএস, পিএসসি ও সকল সরকারি চাকরির সরাসরি আবেদন পোর্টাল। (ক্লিক করুন ↗)</p>
            </a>
            <a href="https://bdjobs.com" target="_blank" rel="noreferrer">
              <h3>💼 Bdjobs.com</h3>
              <p>দেশের সকল বেসরকারি, কর্পোরেট ও ইঞ্জিনিয়ারিং চাকরির পোর্টাল। (ক্লিক করুন ↗)</p>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">
              <h3>🌍 LinkedIn Jobs</h3>
              <p>আন্তর্জাতিক, রিমোট ও মাল্টিন্যাশনাল কোম্পানিতে চাকরির পোর্টাল। (ক্লিক করুন ↗)</p>
            </a>
            <a href="https://shed.gov.bd" target="_blank" rel="noreferrer">
              <h3>🎓 দেশি-বিদেশি বৃত্তি ও ভর্তি</h3>
              <p>Commonwealth, DAAD, MEXT, Fulbright ও সরকারি উপবৃত্তির অফিশিয়াল লিংক। (ক্লিক করুন ↗)</p>
            </a>
          </div>
        )}

        {activeTab === "exam" && (
          <div className="bg-white">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
              <h2>লাইভ মডেল টেস্ট (BUET, BCS ও মেডিকেল প্যাটার্ন)</h2>
              <span className="badge" style={{ background: "#fee2e2", color: "#b91c1c" }}>
                ⏱️ সময় বাকি: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
              </span>
            </div>
            <p style={{ color: "#dc2626", fontSize: "12px" }}>সতর্কতা: প্রতিটি ভুল উত্তরের জন্য ০.২৫ নম্বর কাটা যাবে।</p>
            {questions.map((q, idx) => {
              const opts = Array.isArray(q.options) ? q.options : JSON.parse(q.options);
              return (
                <div key={q.id} style={{ border: "1px solid #e2e8f0", padding: "12px", borderRadius: "8px", marginBottom: "12px" }}>
                  <p style={{ fontWeight: "bold", fontSize: "14px" }}>{idx + 1}. {q.question_text}</p>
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
              <input required placeholder="প্রতিভার শিরোনাম (যেমন: কবিতা আবৃত্তি / দেশাত্মবোধক গান)" value={talentForm.title} onChange={(e) => setTalentForm({ ...talentForm, title: e.target.value })} />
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
                  <div style={{ width: "72px", height: "72px", borderRadius: "50%", background: "#d1fae5", margin: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#065f46", border: "2px solid #047857" }}>Shaharul</div>
                  <p style={{ fontWeight: "bold", fontSize: "12px", margin: "4px 0 0" }}>Engineer Md. Shaharul Islam</p>
                  <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>উদ্ভাবক ও প্রতিষ্ঠাতা</p>
                </div>
                <div>
                  <div style={{ width: "72px", height: "72px", borderRadius: "50%", background: "#fef3c7", margin: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#92400e", border: "2px solid #d97706" }}>Rabbani</div>
                  <p style={{ fontWeight: "bold", fontSize: "12px", margin: "4px 0 0" }}>Late Golam Rabbani</p>
                  <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>প্রিয় প্রয়াত ভাই</p>
                </div>
              </div>
              <span className="badge">ভালোবাসা ও শ্রদ্ধায় উৎসর্গীকৃত — Golam Rabbani Foundation</span>
              <h2>প্রিয় প্রয়াত ভাই গোলাম রব্বানীর পবিত্র স্মৃতির প্রতি উৎসর্গীকৃত</h2>
              <p style={{ fontSize: "13px", color: "#475569", lineHeight: "1.6" }}>
                এই প্ল্যাটফর্মটি আমার প্রিয় প্রয়াত ভাই গোলাম রব্বানী-এর স্মৃতির প্রতি উৎসর্গ করা হলো, যিনি অসুস্থ অবস্থায় অ্যাম্বুলেন্সের অভাবে চিকিৎসা কেন্দ্রে নেওয়ার পথে ইন্তেকাল করেন। পাশাপাশি আমার পরম শ্রদ্ধেয় পিতা মোঃ কাশেম আলী (Md. Kashem Ali), মাতা মোছাঃ সুলতানা রাজিয়া চৌধুরী (Most. Sultana Razia Chowdhury), বড় ভাই মোঃ সুলতানুল আরেফিন (Md. Sultanul Arefin), ছোট ভাই মাহফুজার রহমান (Mahafuzer Rahman) এবং ছোট বোন মোছাঃ ফাতেমাতুজ্জোহরা (Most. Fatematuzzohora) সহ পরিবারের সবার দোয়া ও অনুপ্রেরণায় মানুষের সেবায় এটি নিবেদিত।
              </p>
              <div style={{ marginTop: "12px", background: "#fffbeb", border: "1px solid #fde68a", padding: "10px", borderRadius: "8px", fontSize: "12px", color: "#78350f" }}>
                🚑 অ্যাম্বুলেন্স ও মানবিক তহবিলের আহ্বান: সারা বাংলাদেশের গরিব ও মধ্যবিত্ত রোগীদের জন্য স্বল্প ভাড়ায় অ্যাম্বুলেন্স সেবা ও মেধাবৃত্তি পরিচালনায় আপনিও গোলাম রব্বানী ফাউন্ডেশনে অনুদান (Donation) দিয়ে পাশে দাঁড়াতে পারেন।
              </div>
            </div>

            <form onSubmit={handleFoundationSubmit} className="bg-white">
              <h3>অ্যাম্বুলেন্স সেবা, মেধাবৃত্তি বা অনুদানের আবেদন ফর্ম</h3>
              <select value={foundationForm.type} onChange={(e) => setFoundationForm({ ...foundationForm, type: e.target.value })}>
                <option value="Ambulance">🚑 স্বল্প ভাড়ায় জরুরি অ্যাম্বুলেন্স প্রয়োজন</option>
                <option value="Scholarship">🎓 মেধাবৃত্তি / অসচ্ছল শিক্ষার্থী সাহায্য আবেদন</option>
                <option value="Donation">🤝 ফাউন্ডেশনে অনুদান (Donation) দিতে চাই</option>
              </select>
              <input required placeholder="আপনার পূর্ণ নাম" value={foundationForm.name} onChange={(e) => setFoundationForm({ ...foundationForm, name: e.target.value })} />
              <input required placeholder="মোবাইল নম্বর" value={foundationForm.phone} onChange={(e) => setFoundationForm({ ...foundationForm, phone: e.target.value })} />
              <input required placeholder="জেলা ও ঠিকানা" value={foundationForm.district} onChange={(e) => setFoundationForm({ ...foundationForm, district: e.target.value })} />
              <textarea required placeholder="বিস্তারিত বিবরণ লিখুন..." value={foundationForm.details} onChange={(e) => setFoundationForm({ ...foundationForm, details: e.target.value })} />
              <button type="submit">আবেদন জমা দিন</button>
            </form>
          </div>
        )}

        {activeTab === "blood" && (
          <div className="grid">
            <div className="bg-white">
              <h3 style={{ color: "#b91c1c" }}>🩸 রক্তদাতা হিসেবে নিবন্ধন করুন</h3>
              <form onSubmit={handleAddDonor}>
                <input required placeholder="আপনার নাম" value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} />
                <select value={donorForm.group} onChange={(e) => setDonorForm({ ...donorForm, group: e.target.value })}>
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <input required placeholder="জেলা (যেমন: ঢাকা, বগুড়া, চট্টগ্রাম)" value={donorForm.district} onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })} />
                <input required placeholder="মোবাইল নম্বর (Call / WhatsApp / IMO)" value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} />
                <button type="submit" style={{ background: "#dc2626", color: "#fff" }}>রক্তদাতা তালিকায় যুক্ত হোন</button>
              </form>
            </div>

            <div>
              <select value={bloodGroupFilter} onChange={(e) => setBloodGroupFilter(e.target.value)}>
                <option value="All">সকল রক্তের গ্রুপ দেখুন</option>
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              {donors.filter((d) => bloodGroupFilter === "All" || d.blood_group === bloodGroupFilter).map((d) => (
                <div key={d.id} className="bg-white">
                  <span className="badge" style={{ background: "#fee2e2", color: "#b91c1c" }}>{d.blood_group}</span>
                  <h4 style={{ margin: "6px 0 2px" }}>{d.donor_name}</h4>
                  <p style={{ fontSize: "12px", color: "#64748b", margin: "0 0 8px" }}>জেলা: {d.district}</p>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <a href={`tel:${d.phone}`} style={{ background: "#047857", color: "#fff", padding: "5px 10px" }}>📞 Call</a>
                    <a href={`https://wa.me{d.phone}`} target="_blank" rel="noreferrer" style={{ background: "#16a34a", color: "#fff", padding: "5px 10px" }}>💬 WhatsApp</a>
                    <a href={`imo://chat/${d.phone}`} style={{ background: "#2563eb", color: "#fff", padding: "5px 10px" }}>📱 IMO</a>
                  </div>
                </div>
              ))}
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
          <form onSubmit={handleAdminUpload} className="bg-white" style={{ border: "2px solid #f59e0b" }}>
            <h3>👑 অ্যাডমিন কন্ট্রোল প্যানেল (ফোন থেকে No-Code বই, ভিডিও ও PDF আপলোড)</h3>
            <select value={adminForm.category} onChange={(e) => setAdminForm({ ...adminForm, category: e.target.value })}>
              <option value="Engineering">Engineering (BUET/DUET)</option>
              <option value="Medical & Nursing">Medical & Nursing</option>
              <option value="BCS & Govt Job">BCS & Govt Job</option>
              <option value="Religious & Literature">ধর্মগ্রন্থ ও সাহিত্য (সবার জন্য ফ্রি)</option>
              <option value="Career & Admission">জব ও বৃত্তি পোর্টাল</option>
            </select>
            <input required placeholder="বই বা বিষয়ের নাম" value={adminForm.title} onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })} />
            <input required placeholder="অধ্যায়ের নাম (Chapter Title)" value={adminForm.chapter_title} onChange={(e) => setAdminForm({ ...adminForm, chapter_title: e.target.value })} />
            <textarea required placeholder="বাংলা সারসংক্ষেপ বা ব্যাখ্যা" value={adminForm.bangla_summary} onChange={(e) => setAdminForm({ ...adminForm, bangla_summary: e.target.value })} />
            <input placeholder="ভিডিও বা অডিও ক্লাস লিংক (YouTube/Drive — ঐচ্ছিক)" value={adminForm.video_embed_url} onChange={(e) => setAdminForm({ ...adminForm, video_embed_url: e.target.value })} />
            <div style={{ marginBottom: "10px", fontSize: "12px" }}>
              <strong>ফোন থেকে সরাসরি PDF ফাইল সিলেক্ট করুন (ঐচ্ছিক):</strong>
              <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
            </div>
            <button disabled={uploading} type="submit" style={{ width: "100%" }}>
              {uploading ? "আপলোড হচ্ছে..." : "পাবলিশ করুন (Live Now)"}
            </button>
          </form>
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
