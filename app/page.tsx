"use client";
import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

const ADMIN_EMAIL = "edupulseshaharul@proton.me";

export default function EduPulseGlobalApp() {
  const [activeTab, setActiveTab] = useState("library");
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const [resources, setResources] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examScore, setExamScore] = useState(0);

  const [donors, setDonors] = useState<any[]>([]);
  const [bloodGroupFilter, setBloodGroupFilter] = useState("All");
  const [donorForm, setDonorForm] = useState({ name: "", group: "O+", district: "", phone: "" });
  const [foundationForm, setFoundationForm] = useState({ type: "Ambulance", name: "", phone: "", district: "", details: "" });

  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const [adminForm, setAdminForm] = useState({
    category: "Engineering",
    sub_category: "",
    title: "",
    chapter_title: "",
    author_or_authority: "",
    bangla_summary: "",
    official_apply_link: "",
    is_free: true,
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkUser();
    fetchAllData();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      setIsAdmin(session.user.email === ADMIN_EMAIL);
    }
  }

  async function fetchAllData() {
    const { data: resData } = await supabase.from("academic_resources").select("*").order("id", { ascending: false });
    if (resData) setResources(resData);
    const { data: qData } = await supabase.from("exam_questions").select("*");
    if (qData) setQuestions(qData);
    const { data: bData } = await supabase.from("blood_bank").select("*").order("id", { ascending: false });
    if (bData) setDonors(bData);
    const { data: cData } = await supabase.from("community_chat").select("*").order("id", { ascending: true }).limit(50);
    if (cData) setMessages(cData);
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
      alert("নতুন বই/অধ্যায় সফলভাবে লাইভ হয়েছে!");
      setAdminForm({ category: "Engineering", sub_category: "", title: "", chapter_title: "", author_or_authority: "", bangla_summary: "", official_apply_link: "", is_free: true });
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
  }

  async function handleAddDonor(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("blood_bank").insert([{
      donor_name: donorForm.name, blood_group: donorForm.group, district: donorForm.district,
      phone: donorForm.phone, whatsapp_number: donorForm.phone, imo_number: donorForm.phone,
    }]);
    if (!error) {
      alert("রক্তদাতা হিসেবে আপনার নাম যুক্ত হয়েছে!");
      setDonorForm({ name: "", group: "O+", district: "", phone: "" });
      fetchAllData();
    }
  }

  async function handleFoundationSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("foundation_requests").insert([{
      request_type: foundationForm.type, applicant_name: foundationForm.name,
      phone: foundationForm.phone, district: foundationForm.district, details: foundationForm.details,
    }]);
    if (!error) {
      alert("গোলাম রব্বানী ফাউন্ডেশনে আপনার আবেদন/তথ্য জমা হয়েছে!");
      setFoundationForm({ type: "Ambulance", name: "", phone: "", district: "", details: "" });
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await supabase.from("community_chat").insert([{
      sender_name: user ? user.email.split("@")[0] : "Guest Student",
      sender_email: user?.email || "", message: newMessage,
    }]);
    setNewMessage("");
    fetchAllData();
  }

  const filteredResources = resources.filter((item) => {
    const matchCat = selectedCat === "All" || item.category === selectedCat;
    const matchSearch =
      item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.chapter_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.bangla_summary?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-emerald-900 text-white py-5 px-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
          <div>
            <span className="bg-emerald-700 text-emerald-100 text-xs px-3 py-1 rounded-full font-semibold">
              EduPulse Global & Golam Rabbani Foundation
            </span>
            <h1 className="text-2xl md:text-3xl font-bold mt-1">জাতীয় ডিজিটাল লাইব্রেরি, ক্যারিয়ার ও মানবকল্যাণ পোর্টাল</h1>
            <p className="text-emerald-200 text-xs md:text-sm">BUET/BCS • ফ্রি ধর্মগ্রন্থ ও সাহিত্য • Teletalk/Bdjobs/LinkedIn • অ্যাম্বুলেন্স ও ব্লাড ব্যাংক</p>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="text-xs bg-emerald-800 px-3 py-1.5 rounded-lg">{isAdmin ? "👑 Admin: Shaharul" : user.email}</span>
                <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg text-xs font-bold">
                  Logout
                </button>
              </>
            ) : (
              <button onClick={() => setActiveTab("auth")} className="bg-amber-500 text-slate-900 px-4 py-2 rounded-lg text-sm font-bold">
                Login / ৩০ দিন ফ্রি ট্রায়াল
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-white shadow sticky top-0 z-20 overflow-x-auto">
        <div className="max-w-6xl mx-auto flex gap-2 p-2 text-xs md:text-sm font-semibold whitespace-nowrap">
          <button onClick={() => setActiveTab("library")} className={`px-3 py-2 rounded-lg ${activeTab === "library" ? "bg-emerald-800 text-white" : "bg-slate-100"}`}>📚 অধ্যায়ভিত্তিক লাইব্রেরি ও ধর্মগ্রন্থ</button>
          <button onClick={() => setActiveTab("jobs")} className={`px-3 py-2 rounded-lg ${activeTab === "jobs" ? "bg-emerald-800 text-white" : "bg-slate-100"}`}>💼 Teletalk, Bdjobs, LinkedIn ও বৃত্তি</button>
          <button onClick={() => setActiveTab("exam")} className={`px-3 py-2 rounded-lg ${activeTab === "exam" ? "bg-emerald-800 text-white" : "bg-slate-100"}`}>📝 Live MCQ এক্সাম</button>
          <button onClick={() => setActiveTab("foundation")} className={`px-3 py-2 rounded-lg ${activeTab === "foundation" ? "bg-emerald-800 text-white" : "bg-slate-100"}`}>🚑 গোলাম রব্বানী ফাউন্ডেশন ও শ্রদ্ধাঞ্জলি</button>
          <button onClick={() => setActiveTab("blood")} className={`px-3 py-2 rounded-lg ${activeTab === "blood" ? "bg-red-600 text-white" : "bg-red-50 text-red-700"}`}>🩸 সরাসরি ব্লাড ব্যাংক</button>
          <button onClick={() => setActiveTab("chat")} className={`px-3 py-2 rounded-lg ${activeTab === "chat" ? "bg-emerald-800 text-white" : "bg-slate-100"}`}>💬 ইউজার চ্যাট</button>
          {isAdmin && (
            <button onClick={() => setActiveTab("admin")} className="px-3 py-2 rounded-lg bg-amber-500 text-slate-900 font-bold">⚙️ Admin Upload (No-Code)</button>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-4">
        {activeTab === "library" && (
          <div>
            <div className="bg-white p-4 rounded-xl shadow mb-4 flex flex-col md:flex-row gap-3">
              <input
                type="text"
                placeholder="🔍 বই, অধ্যায়, কুরআন, গীতা, Theraja বা BCS লিখে খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
              />
              <select value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
                <option value="All">সকল বিভাগ (All)</option>
                <option value="Engineering">Engineering (BUET/DUET)</option>
                <option value="Medical & Nursing">Medical & Nursing</option>
                <option value="BCS & Govt Job">BCS & Govt Job (All 10 Subjects)</option>
                <option value="Religious & Literature">ধর্মগ্রন্থ (কুরআন, গীতা, ত্রিপিটক, বাইবেল) ও সাহিত্য</option>
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filteredResources.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-xl shadow border-l-4 border-emerald-700">
                  {user && <div className="text-[10px] text-slate-400 select-none text-right">Protected Reader • {user.email}</div>}
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                    {item.category} • {item.is_free ? "সম্পূর্ণ ফ্রি" : "সাবস্ক্রিপশন / ৩০ দিন ফ্রি"}
                  </span>
                  <h3 className="font-bold text-lg mt-1 text-slate-800">{item.title}</h3>
                  <p className="text-sm font-semibold text-emerald-700 mt-0.5">{item.chapter_title}</p>
                  <p className="text-xs text-slate-600 mt-2">{item.bangla_summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.pdf_url && (
                      <a href={item.pdf_url} target="_blank" rel="noreferrer" className="bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-lg">
                        📖 অধ্যায় পড়ুন (PDF)
                      </a>
                    )}
                    {item.official_apply_link && (
                      <a href={item.official_apply_link} target="_blank" rel="noreferrer" className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg">
                        🔗 সরাসরি পোর্টালে যান ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="grid md:grid-cols-2 gap-4">
            <a href="https://teletalk.com.bd" target="_blank" rel="noreferrer" className="bg-white p-5 rounded-xl shadow border-t-4 border-emerald-600 block">
              <h3 className="font-bold text-lg text-emerald-900">🇧🇩 Teletalk All Jobs</h3>
              <p className="text-xs text-slate-600 mt-1">বিসিএস, পিএসসি ও সকল সরকারি চাকরির সরাসরি আবেদন পোর্টাল।</p>
              <span className="inline-block mt-3 text-xs bg-emerald-700 text-white px-3 py-1.5 rounded">সরাসরি আবেদন করুন ↗</span>
            </a>
            <a href="https://bdjobs.com" target="_blank" rel="noreferrer" className="bg-white p-5 rounded-xl shadow border-t-4 border-blue-600 block">
              <h3 className="font-bold text-lg text-blue-900">💼 Bdjobs.com</h3>
              <p className="text-xs text-slate-600 mt-1">দেশের সকল বেসরকারি, কর্পোরেট ও ইঞ্জিনিয়ারিং চাকরির পোর্টাল।</p>
              <span className="inline-block mt-3 text-xs bg-blue-700 text-white px-3 py-1.5 rounded">Bdjobs-এ যান ↗</span>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="bg-white p-5 rounded-xl shadow border-t-4 border-sky-600 block">
              <h3 className="font-bold text-lg text-sky-900">🌍 LinkedIn Jobs</h3>
              <p className="text-xs text-slate-600 mt-1">আন্তর্জাতিক, রিমোট ও মাল্টিন্যাশনাল কোম্পানিতে চাকরির পোর্টাল।</p>
              <span className="inline-block mt-3 text-xs bg-sky-700 text-white px-3 py-1.5 rounded">LinkedIn-এ যান ↗</span>
            </a>
            <a href="https://shed.gov.bd" target="_blank" rel="noreferrer" className="bg-white p-5 rounded-xl shadow border-t-4 border-amber-600 block">
              <h3 className="font-bold text-lg text-amber-900">🎓 দেশি-বিদেশি বৃত্তি ও ভর্তি</h3>
              <p className="text-xs text-slate-600 mt-1">Commonwealth, DAAD, MEXT, Fulbright ও সরকারি উপবৃত্তির অফিশিয়াল লিংক।</p>
              <span className="inline-block mt-3 text-xs bg-amber-600 text-white px-3 py-1.5 rounded">বৃত্তি পোর্টাল দেখুন ↗</span>
            </a>
          </div>
        )}

        {activeTab === "exam" && (
          <div className="bg-white p-5 rounded-xl shadow max-w-3xl mx-auto">
            <h2 className="text-xl font-bold text-emerald-900 mb-1">লাইভ মডেল টেস্ট (BUET, BCS ও মেডিকেল প্যাটার্ন)</h2>
            <p className="text-xs text-red-600 mb-4">সতর্কতা: প্রতিটি ভুল উত্তরের জন্য ০.২৫ নম্বর কাটা যাবে।</p>
            {questions.map((q, idx) => {
              const opts = Array.isArray(q.options) ? q.options : JSON.parse(q.options);
              return (
                <div key={q.id} className="mb-4 p-3 border rounded-lg">
                  <p className="font-semibold text-sm">{idx + 1}. {q.question_text}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    {opts.map((opt: string, oIdx: number) => (
                      <button
                        key={oIdx}
                        onClick={() => !examSubmitted && setAnswers({ ...answers, [idx]: oIdx })}
                        className={`text-left text-xs p-2 rounded border ${answers[idx] === oIdx ? "bg-emerald-700 text-white" : "bg-slate-50"}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {examSubmitted && (
                    <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded mt-2">
                      ✅ সঠিক উত্তর: {opts[q.correct_index]} | {q.bangla_explanation}
                    </p>
                  )}
                </div>
              );
            })}
            {!examSubmitted ? (
              <button onClick={handleExamSubmit} className="bg-emerald-800 text-white px-5 py-2 rounded-lg font-bold text-sm">
                খাতা জমা দিন (Submit Exam)
              </button>
            ) : (
              <div className="p-4 bg-amber-100 rounded-xl font-bold text-emerald-900">
                আপনার প্রাপ্ত নম্বর: {examScore} / {questions.length}
              </div>
            )}
          </div>
        )}

        {activeTab === "foundation" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow border border-emerald-200 text-center max-w-3xl mx-auto">
              <div className="flex justify-center gap-6 mb-3">
                <div>
                  <div className="w-20 h-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center font-bold text-emerald-800 border-2 border-emerald-600">Shaharul</div>
                  <p className="font-bold text-xs mt-1">Engineer Md. Shaharul Islam</p>
                  <p className="text-[11px] text-slate-500">উদ্ভাবক ও প্রতিষ্ঠাতা</p>
                </div>
                <div>
                  <div className="w-20 h-20 rounded-full bg-amber-100 mx-auto flex items-center justify-center font-bold text-amber-800 border-2 border-amber-600">Rabbani</div>
                  <p className="font-bold text-xs mt-1">Late Golam Rabbani</p>
                  <p className="text-[11px] text-slate-500">প্রিয় প্রয়াত ভাই</p>
                </div>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-semibold">
                ভালোবাসা ও শ্রদ্ধায় উৎসর্গীকৃত — Golam Rabbani Foundation
              </span>
              <h2 className="text-xl font-bold text-emerald-900 mt-2">প্রিয় প্রয়াত ভাই গোলাম রব্বানীর পবিত্র স্মৃতির প্রতি উৎসর্গীকৃত</h2>
              <p className="text-xs md:text-sm text-slate-600 mt-2 leading-relaxed">
                এই প্ল্যাটফর্মটি আমার প্রিয় প্রয়াত ভাই গোলাম রব্বানী-এর স্মৃতির প্রতি উৎসর্গ করা হলো, যিনি অসুস্থ অবস্থায় অ্যাম্বুলেন্সের অভাবে চিকিৎসা কেন্দ্রে নেওয়ার পথে ইন্তেকাল করেন। পাশাপাশি আমার পরম শ্রদ্ধেয় পিতা মোঃ কাশেম আলী (Md. Kashem Ali), মাতা মোছাঃ সুলতানা রাজিয়া চৌধুরী (Most. Sultana Razia Chowdhury), বড় ভাই মোঃ সুলতানুল আরেফিন (Md. Sultanul Arefin), ছোট ভাই মাহফুজার রহমান (Mahafuzer Rahman) এবং ছোট বোন মোছাঃ ফাতেমাতুজ্জোহরা (Most. Fatematuzzohora) সহ পরিবারের সবার দোয়া ও অনুপ্রেরণায় মানুষের সেবায় এটি নিবেদিত।
              </p>
              <div className="mt-4 bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900">
                🚑 অ্যাম্বুলেন্স ও মানবিক তহবিলের আহ্বান: সারা বাংলাদেশের গরিব ও মধ্যবিত্ত রোগীদের জন্য স্বল্প ভাড়ায় অ্যাম্বুলেন্স সেবা ও মেধাবৃত্তি পরিচালনায় আপনিও গোলাম রব্বানী ফাউন্ডেশনে অনুদান (Donation) দিয়ে পাশে দাঁড়াতে পারেন।
              </div>
            </div>

            <form onSubmit={handleFoundationSubmit} className="bg-white p-5 rounded-xl shadow max-w-2xl mx-auto space-y-3">
              <h3 className="font-bold text-lg text-emerald-900">অ্যাম্বুলেন্স সেবা, মেধাবৃত্তি বা অনুদানের আবেদন ফর্ম</h3>
              <select value={foundationForm.type} onChange={(e) => setFoundationForm({ ...foundationForm, type: e.target.value })} className="w-full border p-2 rounded-lg text-sm">
                <option value="Ambulance">🚑 স্বল্প ভাড়ায় জরুরি অ্যাম্বুলেন্স প্রয়োজন</option>
                <option value="Scholarship">🎓 মেধাবৃত্তি / অসচ্ছল শিক্ষার্থী সাহায্য আবেদন</option>
                <option value="Donation">🤝 ফাউন্ডেশনে অনুদান (Donation) দিতে চাই</option>
              </select>
              <input required placeholder="আপনার পূর্ণ নাম" value={foundationForm.name} onChange={(e) => setFoundationForm({ ...foundationForm, name: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
              <input required placeholder="মোবাইল নম্বর" value={foundationForm.phone} onChange={(e) => setFoundationForm({ ...foundationForm, phone: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
              <input required placeholder="জেলা ও ঠিকানা" value={foundationForm.district} onChange={(e) => setFoundationForm({ ...foundationForm, district: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
              <textarea required placeholder="বিস্তারিত বিবরণ লিখুন..." value={foundationForm.details} onChange={(e) => setFoundationForm({ ...foundationForm, details: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
              <button type="submit" className="bg-emerald-800 text-white px-5 py-2 rounded-lg font-bold text-sm w-full">আবেদন জমা দিন</button>
            </form>
          </div>
        )}

        {activeTab === "blood" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl shadow">
              <h3 className="font-bold text-lg text-red-700 mb-3">🩸 রক্তদাতা হিসেবে নিবন্ধন করুন</h3>
              <form onSubmit={handleAddDonor} className="space-y-3">
                <input required placeholder="আপনার নাম" value={donorForm.name} onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
                <select value={donorForm.group} onChange={(e) => setDonorForm({ ...donorForm, group: e.target.value })} className="w-full border p-2 rounded-lg text-sm">
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <input required placeholder="জেলা (যেমন: ঢাকা, বগুড়া, চট্টগ্রাম)" value={donorForm.district} onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
                <input required placeholder="মোবাইল নম্বর (Call / WhatsApp / IMO)" value={donorForm.phone} onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
                <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm w-full">রক্তদাতা তালিকায় যুক্ত হোন</button>
              </form>
            </div>

            <div className="space-y-3">
              <select value={bloodGroupFilter} onChange={(e) => setBloodGroupFilter(e.target.value)} className="border p-2 rounded-lg text-sm bg-white w-full">
                <option value="All">সকল রক্তের গ্রুপ দেখুন</option>
                {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              {donors.filter((d) => bloodGroupFilter === "All" || d.blood_group === bloodGroupFilter).map((d) => (
                <div key={d.id} className="bg-white p-4 rounded-xl shadow flex justify-between items-center">
                  <div>
                    <span className="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded text-xs">{d.blood_group}</span>
                    <h4 className="font-bold text-sm mt-1">{d.donor_name}</h4>
                    <p className="text-xs text-slate-500">জেলা: {d.district}</p>
                  </div>
                  <div className="flex gap-1.5 text-xs">
                    <a href={`tel:${d.phone}`} className="bg-emerald-600 text-white px-2.5 py-1.5 rounded">Call</a>
                    <a href={`https://wa.me{d.phone}`} target="_blank" rel="noreferrer" className="bg-green-600 text-white px-2.5 py-1.5 rounded">WhatsApp</a>
                    <a href={`imo://chat/${d.phone}`} className="bg-blue-600 text-white px-2.5 py-1.5 rounded">IMO</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div className="bg-white p-4 rounded-xl shadow max-w-2xl mx-auto">
            <h3 className="font-bold text-emerald-900 mb-3">💬 শিক্ষার্থী ও চাকরিপ্রার্থীদের উন্মুক্ত আলোচনা</h3>
            <div className="h-64 overflow-y-auto border rounded-lg p-3 space-y-2 bg-slate-50 mb-3">
              {messages.map((m) => (
                <div key={m.id} className="bg-white p-2 rounded shadow-sm text-xs">
                  <span className="font-bold text-emerald-800">{m.sender_name}: </span>
                  <span>{m.message}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="আপনার প্রশ্ন বা বার্তা লিখুন..." className="flex-1 border rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-bold">পাঠান</button>
            </form>
          </div>
        )}

        {activeTab === "admin" && isAdmin && (
          <form onSubmit={handleAdminUpload} className="bg-white p-5 rounded-xl shadow max-w-2xl mx-auto space-y-3 border-2 border-amber-400">
            <h3 className="font-bold text-lg text-emerald-900">👑 অ্যাডমিন কন্ট্রোল প্যানেল (ফোন থেকে No-Code বই ও PDF আপলোড)</h3>
            <select value={adminForm.category} onChange={(e) => setAdminForm({ ...adminForm, category: e.target.value })} className="w-full border p-2 rounded-lg text-sm">
              <option value="Engineering">Engineering (BUET/DUET)</option>
              <option value="Medical & Nursing">Medical & Nursing</option>
              <option value="BCS & Govt Job">BCS & Govt Job</option>
              <option value="Religious & Literature">ধর্মগ্রন্থ ও সাহিত্য (সবার জন্য ফ্রি)</option>
              <option value="Career & Admission">জব ও বৃত্তি পোর্টাল</option>
            </select>
            <input required placeholder="বই বা বিষয়ের নাম" value={adminForm.title} onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
            <input required placeholder="অধ্যায়ের নাম (Chapter Title)" value={adminForm.chapter_title} onChange={(e) => setAdminForm({ ...adminForm, chapter_title: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
            <textarea required placeholder="বাংলা সারসংক্ষেপ বা ব্যাখ্যা" value={adminForm.bangla_summary} onChange={(e) => setAdminForm({ ...adminForm, bangla_summary: e.target.value })} className="w-full border p-2 rounded-lg text-sm" />
            <div className="border p-2 rounded-lg text-xs">
              <span className="font-bold block mb-1">ফোন থেকে সরাসরি PDF ফাইল সিলেক্ট করুন (ঐচ্ছিক):</span>
              <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
            </div>
            <button disabled={uploading} type="submit" className="bg-emerald-800 text-white px-5 py-2.5 rounded-lg font-bold text-sm w-full">
              {uploading ? "আপলোড হচ্ছে..." : "পাবলিশ করুন (Live Now)"}
            </button>
          </form>
        )}

        {activeTab === "auth" && (
          <form onSubmit={handleAuth} className="bg-white p-6 rounded-xl shadow max-w-md mx-auto space-y-3">
            <h3 className="font-bold text-lg text-emerald-900">
              {authMode === "login" ? "লগইন করুন (Admin / Student)" : "নতুন অ্যাকাউন্ট (৩০ দিন ফ্রি ট্রায়াল)"}
            </h3>
            {authMode === "signup" && (
              <input required placeholder="আপনার পূর্ণ নাম" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
            )}
            <input required type="email" placeholder="ইমেইল অ্যাড্রেস" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
            <input required type="password" placeholder="পাসওয়ার্ড" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
            <button type="submit" className="bg-emerald-800 text-white px-4 py-2 rounded-lg font-bold text-sm w-full">
              {authMode === "login" ? "লগইন করুন" : "অ্যাকাউন্ট খুলুন"}
            </button>
            <p onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")} className="text-xs text-center text-emerald-700 cursor-pointer underline">
              {authMode === "login" ? "নতুন অ্যাকাউন্ট খুলতে এখানে ক্লিক করুন" : "আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন"}
            </p>
          </form>
        )}
      </main>
    </div>
  );
}
