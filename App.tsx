import React, { useState, useEffect } from 'react';
import { BookOpen, Award, Sparkles, User, MessageSquare, Calendar, Home, CheckCircle2, ChevronRight, Activity, Loader2, Smartphone, Laptop, LogOut, Globe } from 'lucide-react';
import { TabType, Lesson, UserOpinion, EssaySubmission, INITIAL_LESSONS, INITIAL_REVIEWS, INITIAL_EXAMS, UserProfile } from './types';

// Component imports
import DashboardOverview from './components/DashboardOverview';
import StudentPlatform from './components/StudentPlatform';
import AIAssistant from './components/AIAssistant';
import TeacherDashboard from './components/TeacherDashboard';
import FeedbackReviews from './components/FeedbackReviews';
import AuthOnboarding from './components/AuthOnboarding';
import ManagerDashboard from './components/ManagerDashboard';

export default function App() {
  const [tab, setTab] = useState<TabType>('dashboard');
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [reviews, setReviews] = useState<UserOpinion[]>(INITIAL_REVIEWS);
  const [submissions, setSubmissions] = useState<EssaySubmission[]>([
    {
      id: "sub1",
      studentName: "Dostonbek Alimov",
      examType: "IELTS",
      section: "Writing",
      prompt: "Discuss both economic growth vs environmental protection.",
      studentResponse: "Economic growth is vital for developing nations like Uzbekistan. However, rapid growth brings serious pollution. We should seek green energy instead of burning coal. If we do not care about ecology, the health of citizens is in danger. Therefore, sustainable developments is very necessary.",
      score: "6.5",
      feedback: "## Assessment Overview\n- **Band Score**: **6.5**\n- **Task Achievement**: **Good**. You addressed both aspects (economic development and ecology).\n- **Grammar & Lexicon**: Good variety, but minor issues like 'developments is' (should be 'development is').\n- **Coherence & Cohesion**: Flow is clear but could use more advanced connecting transition phrases like *On the other hand* or *Consequently*.",
      evaluatedAt: "2026-07-16T15:00:00Z"
    }
  ]);
  const [loading, setLoading] = useState<boolean>(true);

  // Authentication & device context
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('global_academy_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [deviceMode, setDeviceMode] = useState<'web' | 'mobile'>('web');

  // Load initial data from Full-Stack Express Server API
  useEffect(() => {
    async function loadData() {
      try {
        const [lessonsRes, reviewsRes, submissionsRes] = await Promise.all([
          fetch('/api/lessons'),
          fetch('/api/reviews'),
          fetch('/api/submissions')
        ]);

        if (lessonsRes.ok && reviewsRes.ok && submissionsRes.ok) {
          // Double check Content-Type headers to ensure they are actually JSON
          const isJSON1 = lessonsRes.headers.get("content-type")?.includes("application/json");
          const isJSON2 = reviewsRes.headers.get("content-type")?.includes("application/json");
          const isJSON3 = submissionsRes.headers.get("content-type")?.includes("application/json");

          if (isJSON1 && isJSON2 && isJSON3) {
            const lessonsData = await lessonsRes.json();
            const reviewsData = await reviewsRes.json();
            const submissionsData = await submissionsRes.json();

            if (Array.isArray(lessonsData) && lessonsData.length > 0) setLessons(lessonsData);
            if (Array.isArray(reviewsData) && reviewsData.length > 0) setReviews(reviewsData);
            if (Array.isArray(submissionsData) && submissionsData.length > 0) setSubmissions(submissionsData);
          } else {
            console.warn("API returned non-JSON format, likely SPA static fallback HTML. Retaining rich initial local state.");
          }
        }
      } catch (e) {
        console.error("Failed to load initial server state, fallback to local variables:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleCompleteAuth = (profile: UserProfile, onboarded: boolean) => {
    setUserProfile(profile);
    localStorage.setItem('global_academy_user', JSON.stringify(profile));
    localStorage.setItem('global_academy_onboarded', String(onboarded));
  };

  const handleLogout = () => {
    setUserProfile(null);
    localStorage.removeItem('global_academy_user');
    localStorage.removeItem('global_academy_onboarded');
  };

  // API Call functions passed to modular children
  const handleAddLesson = async (payload: any) => {
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const newLesson = await res.json();
      setLessons(prev => [newLesson, ...prev]);
      return newLesson;
    }
    throw new Error("Failed to add lesson");
  };

  const handleAddReview = async (payload: any) => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const newReview = await res.json();
      setReviews(prev => [newReview, ...prev]);
      return newReview;
    }
    throw new Error("Failed to add review");
  };

  const handleLikeReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${id}/like`, {
      method: 'POST'
    });
    if (res.ok) {
      const updatedReview = await res.json();
      setReviews(prev => prev.map(r => r.id === id ? updatedReview : r));
      return updatedReview;
    }
    throw new Error("Failed to like review");
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/reviews/${id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      setReviews(prev => prev.filter(r => r.id !== id));
    } else {
      // Fallback
      setReviews(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleAddSubmission = async (payload: any) => {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const newSubmission = await res.json();
      setSubmissions(prev => [newSubmission, ...prev]);
      return newSubmission;
    }
    throw new Error("Failed to create submission");
  };

  // Helper stats
  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 5.0;

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0b] gap-3 text-slate-100">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-400 font-sans">Booting Global English Academy...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Upper Announcement Bar */}
      <div className="bg-[#0f0f12] border-b border-white/10 text-slate-400 px-4 py-2 text-center text-xs font-semibold flex items-center justify-between gap-1.5 shadow-sm">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
          <span className="hidden sm:inline">Prepare for IELTS, SAT, TOEFL, and Uzbek CEFR Multilevel exams with live server-side AI evaluation!</span>
          <span className="sm:hidden">IELTS, SAT & TOEFL Exam Prep Portal</span>
        </div>

        {/* Live Device Frame Switcher */}
        {userProfile && (
          <div className="flex items-center gap-1.5 bg-[#14141a] px-2 py-0.5 rounded-full border border-white/5">
            <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 font-bold hidden md:inline">Layout:</span>
            <button
              onClick={() => setDeviceMode('web')}
              className={`p-1 rounded-md transition cursor-pointer ${deviceMode === 'web' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              title="Desktop View"
            >
              <Laptop className="h-3 w-3" />
            </button>
            <button
              onClick={() => setDeviceMode('mobile')}
              className={`p-1 rounded-md transition cursor-pointer ${deviceMode === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              title="Smartphone View"
            >
              <Smartphone className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {userProfile === null ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <AuthOnboarding onCompleteAuth={handleCompleteAuth} />
        </div>
      ) : deviceMode === 'mobile' ? (
        // SMARTPHONE MOCK FRAME LAYOUT
        <div className="flex-1 py-8 px-4 flex flex-col items-center justify-center bg-[#070708] relative">
          <div className="text-center mb-4 max-w-sm space-y-1">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Simulation Environment</span>
            <h3 className="font-bold text-sm text-white">Interactive Mobile Application View</h3>
            <p className="text-xs text-slate-500">Practice your timed reading, essay writing, and audio speaking modules directly in a realistic smartphone environment.</p>
          </div>

          <div className="mx-auto max-w-[395px] w-full h-[840px] bg-[#0c0c0d] border-[8px] border-[#222227] rounded-[48px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col relative">
            {/* iPhone Dynamic Island */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 h-5 w-24 bg-black rounded-full z-50 flex items-center justify-center pointer-events-none">
              <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full animate-pulse ml-auto mr-3" />
            </div>

            {/* iPhone Status Bar */}
            <div className="bg-[#0f0f12] text-slate-400 px-6 pt-2 pb-1.5 text-[10px] font-mono flex justify-between items-center z-40 border-b border-white/5 select-none">
              <span className="font-bold text-[9px]">Ucell LTE</span>
              <div className="flex items-center gap-1 text-[9px]">
                <span>98%</span>
                <div className="w-4 h-2 bg-slate-700 rounded-sm p-px flex items-center"><div className="bg-emerald-400 h-full w-[90%]" /></div>
              </div>
            </div>

            {/* Simulated Header inside Phone */}
            <header className="bg-[#0f0f12] border-b border-white/10 px-3 py-2 flex items-center justify-between z-30">
              <div className="flex items-center gap-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                  <Award className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-white block leading-tight">GLOBAL ENG</span>
                  <span className="text-[8px] text-slate-500 uppercase tracking-wider block">Mobile App v1.0</span>
                </div>
              </div>

              {/* Mobile Profile pill */}
              <div className="flex items-center gap-1.5">
                <div className="h-6 w-6 rounded-full bg-indigo-600/20 text-indigo-400 text-[10px] font-black flex items-center justify-center border border-indigo-500/30">
                  {userProfile.name.charAt(0)}
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1 rounded bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400"
                  title="Logout"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            </header>

            {/* Scrollable Main inside Phone */}
            <div className="flex-1 overflow-y-auto px-4 py-4 bg-[#0a0a0b] text-slate-100 scrollbar-none">
              
              {/* Target Exam status banner */}
              <div className="mb-4 bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-3 text-center">
                <span className="text-[9px] font-bold text-indigo-400 block uppercase tracking-wider">Pathway Priority: {userProfile.targetExam}</span>
                <p className="text-[10px] text-slate-300">Target Score: <strong>{userProfile.targetScore}</strong> • Weekly Commitment: {userProfile.studyHoursGoal}</p>
                {userProfile.isPremium && (
                  <span className="inline-flex items-center gap-1 mt-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                    👑 Premium Student Plan Active
                  </span>
                )}
              </div>

              {/* Mobile Tab Select Rail */}
              <div className={`grid gap-1 bg-[#14141a] p-1 rounded-xl mb-4 border border-white/5 ${
                userProfile.role !== 'Student' ? 'grid-cols-5' : 'grid-cols-4'
              }`}>
                <button
                  onClick={() => setTab('dashboard')}
                  className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Home
                </button>
                <button
                  onClick={() => setTab('lessons')}
                  className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'lessons' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Study
                </button>
                <button
                  onClick={() => setTab('exams')}
                  className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'exams' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Exams
                </button>
                <button
                  onClick={() => setTab('ai-tutor')}
                  className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'ai-tutor' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Tutor
                </button>
                {userProfile.role === 'Teacher' && (
                  <button
                    onClick={() => setTab('teacher')}
                    className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'teacher' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Teacher
                  </button>
                )}
                {userProfile.role === 'Organizer' && (
                  <button
                    onClick={() => setTab('manager')}
                    className={`py-1.5 rounded-lg text-[9px] font-bold transition ${tab === 'manager' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Manager
                  </button>
                )}
              </div>

              {/* Dynamic View Injection */}
              {tab === 'dashboard' && (
                <DashboardOverview 
                  setTab={setTab} 
                  lessonsCount={lessons.length}
                  reviewsCount={reviews.length}
                  averageRating={averageRating}
                  submissionsCount={submissions.length}
                  userProfile={userProfile}
                  onUpdateProfile={(updated) => handleCompleteAuth(updated, true)}
                />
              )}

              {tab === 'lessons' && (
                <StudentPlatform 
                  lessons={lessons}
                  exams={INITIAL_EXAMS}
                  submissions={submissions}
                  addSubmission={handleAddSubmission}
                />
              )}

              {tab === 'exams' && (
                <StudentPlatform 
                  lessons={lessons}
                  exams={INITIAL_EXAMS}
                  submissions={submissions}
                  addSubmission={handleAddSubmission}
                />
              )}

              {tab === 'ai-tutor' && (
                <AIAssistant />
              )}

              {tab === 'teacher' && (
                <TeacherDashboard 
                  lessons={lessons}
                  submissions={submissions}
                  addLesson={handleAddLesson}
                />
              )}

              {tab === 'reviews' && (
                <FeedbackReviews 
                  reviews={reviews}
                  addReview={handleAddReview}
                  likeReview={handleLikeReview}
                />
              )}

              {tab === 'manager' && (
                <ManagerDashboard 
                  userProfile={userProfile}
                  reviews={reviews}
                  lessons={lessons}
                  submissions={submissions}
                  onDeleteReview={handleDeleteReview}
                  onUpdateLessons={setLessons}
                  onUpdateSubmissions={setSubmissions}
                />
              )}
            </div>

            {/* Mobile Footer inside phone */}
            <div className="bg-[#0f0f12] border-t border-white/5 py-3 text-center text-[9px] text-slate-500 z-30">
              <p className="font-bold">Global English Academy</p>
              <p className="text-[8px] text-slate-600 mt-0.5">Optimized for handheld multisensory practice.</p>
            </div>
          </div>
        </div>
      ) : (
        // STANDARD DESKTOP WEB LAYOUT
        <>
          {/* Main Responsive Header */}
          <header className="sticky top-0 z-40 bg-[#0f0f12]/95 backdrop-blur-md border-b border-white/10 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              
              {/* Brand Logo */}
              <div 
                onClick={() => setTab('dashboard')} 
                className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition group"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-base font-extrabold tracking-tight text-white">
                    GLOBAL ENGLISH <span className="text-indigo-500">ACADEMY</span>
                  </span>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Tutor & Exam Portal</p>
                </div>
              </div>

              {/* Desktop Navigation Link Tabs */}
              <nav className="hidden md:flex items-center gap-1">
                <button
                  onClick={() => setTab('dashboard')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${tab === 'dashboard' ? 'bg-white/10 text-white shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <Home className="h-3.5 w-3.5" />
                  Academy Home
                </button>
                <button
                  id="lessons-nav-tab"
                  onClick={() => setTab('lessons')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${tab === 'lessons' ? 'bg-white/10 text-white shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Study & Courses
                </button>
                <button
                  id="exams-nav-tab"
                  onClick={() => setTab('exams')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${tab === 'exams' ? 'bg-white/10 text-white shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <Award className="h-3.5 w-3.5" />
                  Practice Exams
                </button>
                <button
                  id="ai-tutor-nav-tab"
                  onClick={() => setTab('ai-tutor')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${tab === 'ai-tutor' ? 'bg-white/10 text-white shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  AI English Tutor
                </button>
                <button
                  id="reviews-nav-tab"
                  onClick={() => setTab('reviews')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${tab === 'reviews' ? 'bg-white/10 text-white shadow-xs' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Student Reviews
                </button>
                {userProfile.role !== 'Student' && <span className="h-4 w-px bg-white/10 mx-2" />}
                
                {userProfile.role === 'Teacher' && (
                  <button
                    id="teacher-dashboard-tab"
                    onClick={() => setTab('teacher')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${tab === 'teacher' ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    <User className="h-3.5 w-3.5" />
                    Teacher Console
                  </button>
                )}

                {userProfile.role === 'Organizer' && (
                  <button
                    id="manager-dashboard-tab"
                    onClick={() => setTab('manager')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${tab === 'manager' ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    Manager Hub
                  </button>
                )}
              </nav>

              {/* Desktop User Profile Badge */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 text-xs font-mono">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-black">AI Live</span>
                </div>

                <div className="flex items-center gap-2.5 border-l border-white/10 pl-4">
                  <div className="h-8 w-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 font-extrabold text-xs flex items-center justify-center uppercase">
                    {userProfile.name.charAt(0)}
                  </div>
                  <div className="hidden lg:block text-left text-[10px]">
                    <span className="font-extrabold text-white block">{userProfile.name}</span>
                    <span className="text-slate-500 font-mono text-[9px] uppercase tracking-wider block">Target: {userProfile.targetExam} ({userProfile.targetScore})</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg border border-white/5 hover:border-red-500/20 text-slate-500 hover:text-red-400 transition cursor-pointer"
                    title="Sign Out Account"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Mobile Tab Icons (Hidden on Desktop) */}
              <div className="flex md:hidden items-center gap-1">
                <button
                  onClick={() => setTab('dashboard')}
                  className={`p-2 rounded-xl ${tab === 'dashboard' ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'}`}
                  title="Home"
                >
                  <Home className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTab('lessons')}
                  className={`p-2 rounded-xl ${tab === 'lessons' ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'}`}
                  title="Lessons"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTab('exams')}
                  className={`p-2 rounded-xl ${tab === 'exams' ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'}`}
                  title="Exams"
                >
                  <Award className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setTab('ai-tutor')}
                  className={`p-2 rounded-xl ${tab === 'ai-tutor' ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'}`}
                  title="AI Tutor"
                >
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                </button>
                {userProfile.role === 'Teacher' && (
                  <button
                    onClick={() => setTab('teacher')}
                    className={`p-2 rounded-xl ${tab === 'teacher' ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'text-slate-400 hover:bg-white/5'}`}
                    title="Teacher Console"
                  >
                    <User className="h-4 w-4" />
                  </button>
                )}
                {userProfile.role === 'Organizer' && (
                  <button
                    onClick={() => setTab('manager')}
                    className={`p-2 rounded-xl ${tab === 'manager' ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'text-slate-400 hover:bg-white/5'}`}
                    title="Manager Hub"
                  >
                    <Award className="h-4 w-4" />
                  </button>
                )}
              </div>

            </div>
          </header>

          {/* Main Body Stage Container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
            
            {/* Dynamic View Injection */}
            {tab === 'dashboard' && (
              <DashboardOverview 
                setTab={setTab} 
                lessonsCount={lessons.length}
                reviewsCount={reviews.length}
                averageRating={averageRating}
                submissionsCount={submissions.length}
                userProfile={userProfile}
                onUpdateProfile={(updated) => handleCompleteAuth(updated, true)}
              />
            )}

            {tab === 'lessons' && (
              <StudentPlatform 
                lessons={lessons}
                exams={INITIAL_EXAMS}
                submissions={submissions}
                addSubmission={handleAddSubmission}
                defaultView="lessons"
                userProfile={userProfile}
                onUpdateProfile={(updated) => handleCompleteAuth(updated, true)}
              />
            )}

            {tab === 'exams' && (
              <StudentPlatform 
                lessons={lessons}
                exams={INITIAL_EXAMS}
                submissions={submissions}
                addSubmission={handleAddSubmission}
                defaultView="exams"
                userProfile={userProfile}
                onUpdateProfile={(updated) => handleCompleteAuth(updated, true)}
              />
            )}

            {tab === 'ai-tutor' && (
              <AIAssistant />
            )}

            {tab === 'teacher' && (
              <TeacherDashboard 
                lessons={lessons}
                submissions={submissions}
                addLesson={handleAddLesson}
              />
            )}

            {tab === 'reviews' && (
              <FeedbackReviews 
                reviews={reviews}
                addReview={handleAddReview}
                likeReview={handleLikeReview}
              />
            )}

            {tab === 'manager' && (
              <ManagerDashboard 
                userProfile={userProfile}
                reviews={reviews}
                lessons={lessons}
                submissions={submissions}
                onDeleteReview={handleDeleteReview}
                onUpdateLessons={setLessons}
                onUpdateSubmissions={setSubmissions}
              />
            )}

          </main>

          {/* Elegant Universal Footer */}
          <footer className="bg-[#0f0f12] border-t border-white/10 py-6 text-center text-xs text-slate-500 space-y-2 mt-auto">
            <p className="font-semibold text-slate-400">
              Global English Academy &copy; 2026. Made as a complete high-opportunity learning workspace.
            </p>
            <p className="max-w-md mx-auto leading-relaxed text-[11px] text-slate-500">
              General English Syllabus aligned to CEFR A1-C2 criteria. Specialized practice frameworks for IELTS, TOEFL, SAT English, and Uzbek State DTM exams.
            </p>
          </footer>
        </>
      )}

    </div>
  );
}
