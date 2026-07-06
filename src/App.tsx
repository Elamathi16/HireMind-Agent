import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Upload, 
  Search, 
  MessageSquare, 
  BookOpen, 
  Trash2, 
  Plus, 
  Tag, 
  ShieldAlert, 
  Activity, 
  CheckCircle2, 
  RefreshCw, 
  Wifi, 
  WifiOff, 
  ChevronRight, 
  Send, 
  FileText, 
  TrendingUp, 
  Award, 
  HelpCircle,
  Folder,
  FileCheck,
  Briefcase,
  Play,
  ArrowRight,
  ClipboardList,
  Sparkle,
  Layers,
  Clock,
  LogOut,
  Sparkles as AI_Icon,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { User, Document, Message, InterviewSession, UserRole, SyncAction } from './types';
import LoginScreen from './components/LoginScreen';
import ProgressIndicator from './components/ProgressIndicator';

export default function App() {
  // Session / User State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // App navigation and filter states
  const [currentTab, setCurrentTab] = useState<'chat' | 'docs' | 'analytics'>('chat');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Real-time Database contents
  const [resumes, setResumes] = useState<Document[]>([]);
  const [interviews, setInterviews] = useState<InterviewSession[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  
  // Chat console state
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  
  // Active Interview state
  const [activeInterview, setActiveInterview] = useState<InterviewSession | null>(null);
  const [interviewJobTitle, setInterviewJobTitle] = useState<string>('Senior React Engineer');
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [interviewStep, setInterviewStep] = useState<'setup' | 'running' | 'completed'>('setup');
  
  // Batch processing indicators
  const [processingState, setProcessingState] = useState<{
    isActive: boolean;
    title: string;
    percentage: number;
    steps: { label: string; status: 'idle' | 'running' | 'completed' | 'failed' }[];
  }>({
    isActive: false,
    title: '',
    percentage: 0,
    steps: []
  });

  // Offline Sync State
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [queuedActions, setQueuedActions] = useState<SyncAction[]>([]);
  
  // Upload and Custom Dialog States
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [uploadDocName, setUploadDocName] = useState<string>('');
  const [uploadCategory, setUploadCategory] = useState<string>('Software Engineering');
  const [uploadText, setUploadText] = useState<string>('');
  const [uploadBase64, setUploadBase64] = useState<string>('');
  const [uploadMime, setUploadMime] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);

  // New Tag State
  const [newTagInput, setNewTagInput] = useState<string>('');
  const [taggingDocId, setTaggingDocId] = useState<string | null>(null);

  // Load profile from localStorage if any
  useEffect(() => {
    const savedUser = localStorage.getItem('ai_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    
    // Load queued offline actions
    const savedActions = localStorage.getItem('offline_actions');
    if (savedActions) {
      setQueuedActions(JSON.parse(savedActions));
    }
  }, []);

  // Sync / fetch data whenever user or role changes
  useEffect(() => {
    if (currentUser) {
      fetchResumes();
      fetchInterviews();
    }
  }, [currentUser]);

  // Network Status simulation listener
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch Resumes from API with RBAC headers
  const fetchResumes = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/resumes', {
        headers: {
          'x-user-email': currentUser.email,
          'x-user-role': currentUser.role
        }
      });
      if (response.ok) {
        const data = await response.json();
        setResumes(data);
        // Default select the first resume if none selected
        if (data.length > 0 && !selectedResumeId) {
          setSelectedResumeId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load resumes:', err);
    }
  };

  // Fetch Interviews from API
  const fetchInterviews = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/interviews', {
        headers: {
          'x-user-email': currentUser.email,
          'x-user-role': currentUser.role
        }
      });
      if (response.ok) {
        const data = await response.json();
        setInterviews(data);
      }
    } catch (err) {
      console.error('Failed to load interviews:', err);
    }
  };

  const handleLogin = (name: string, email: string, role: UserRole) => {
    const user: User = { id: 'usr-' + Date.now(), name, email, role };
    setCurrentUser(user);
    localStorage.setItem('ai_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ai_user');
    // Clear states
    setResumes([]);
    setInterviews([]);
    setChatMessages([]);
    setSelectedResumeId(null);
    setActiveInterview(null);
    setInterviewStep('setup');
  };

  // Simulate change of user role on the fly for testing secure RBAC!
  const handleRoleChange = (newRole: UserRole) => {
    if (!currentUser) return;
    const updated = { ...currentUser, role: newRole };
    setCurrentUser(updated);
    localStorage.setItem('ai_user', JSON.stringify(updated));
  };

  // Custom progress animator helper for heavy batch processing
  const runProgressAnimation = (title: string, steps: string[], onFinish: () => void) => {
    setProcessingState({
      isActive: true,
      title,
      percentage: 0,
      steps: steps.map(label => ({ label, status: 'idle' }))
    });

    let currentStepIdx = 0;
    let percent = 0;

    const interval = setInterval(() => {
      percent += 5;
      
      // Map percentage to step transitions
      const stepsCount = steps.length;
      const stepProgress = Math.floor((percent / 100) * stepsCount);
      
      setProcessingState(prev => {
        const updatedSteps = [...prev.steps];
        
        // Complete older steps, run current step
        for (let i = 0; i < stepsCount; i++) {
          if (i < stepProgress) {
            updatedSteps[i].status = 'completed';
          } else if (i === stepProgress) {
            updatedSteps[i].status = 'running';
          } else {
            updatedSteps[i].status = 'idle';
          }
        }
        
        return {
          ...prev,
          percentage: Math.min(percent, 100),
          steps: updatedSteps
        };
      });

      if (percent >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setProcessingState(prev => ({ ...prev, isActive: false }));
          onFinish();
        }, 500);
      }
    }, 150);
  };

  // Upload new Resume text/file
  const handleFileUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!uploadDocName) return;

    setIsUploadOpen(false);

    // Initializing high density progress animation
    const steps = [
      'Extracting and parsing text format',
      'Injecting smart chunking strategies',
      'Generating context embeddings',
      'Populating vector database collections (ChromaDB)',
      'Completing deep semantic evaluation'
    ];

    runProgressAnimation('Analyzing Resume and Mapping to Vector Space', steps, async () => {
      try {
        const payload = {
          name: uploadDocName + (uploadBase64 ? '' : '.txt'),
          size: uploadBase64 ? '452 KB' : `${Math.round(uploadText.length / 1024)} KB`,
          textContent: uploadText || undefined,
          fileBase64: uploadBase64 || undefined,
          mimeType: uploadMime || undefined
        };

        const response = await fetch('/api/resumes/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-email': currentUser.email,
            'x-user-role': currentUser.role
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const doc: Document = await response.json();
          setResumes(prev => [doc, ...prev]);
          setSelectedResumeId(doc.id);
          // Set custom notification message in chatbot
          setChatMessages(prev => [
            ...prev,
            {
              id: 'sys-' + Date.now(),
              sender: 'assistant',
              text: `🎉 Successfully uploaded and fully indexed **${doc.name}** into ChromaDB with role category "**${doc.category}**" and tags: ${doc.tags.map(t => `\`${t}\``).join(', ')}. Ask me anything about this resume or start a personalized mock interview simulation!`,
              timestamp: new Date().toLocaleTimeString()
            }
          ]);
        } else {
          const errData = await response.json();
          alert('Upload failed: ' + errData.error);
        }
      } catch (err) {
        console.error('Error uploading resume:', err);
      } finally {
        // Clear forms
        setUploadDocName('');
        setUploadText('');
        setUploadBase64('');
        setUploadMime('');
      }
    });
  };

  // File Upload Handlers (Supports image upload for resumes!)
  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setUploadDocName(file.name);
    setUploadMime(file.type);
    
    // Check if it's a plain text file or an image we can perform OCR on via Gemini 3.5 Flash
    if (file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setUploadText(e.target.result as string);
        }
      };
      reader.readAsText(file);
    } else {
      // Base64 file for images (photos/diagrams of resumes)
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const base64Data = (e.target.result as string).split(',')[1];
          setUploadBase64(base64Data);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Delete Resume with Offline Support
  const handleDeleteResume = async (id: string) => {
    if (!currentUser) return;
    const docToDelete = resumes.find(r => r.id === id);
    if (!docToDelete) return;

    // RBAC validation checks before delete triggers
    if (currentUser.role === 'Student' && docToDelete.ownerEmail !== currentUser.email) {
      alert("RBAC Restriction: You do not own this document.");
      return;
    }

    if (isOffline) {
      // Queue offline action
      const newAction: SyncAction = {
        id: 'act-' + Date.now(),
        type: 'delete_resume',
        payload: { id },
        timestamp: Date.now()
      };
      const updatedQueue = [...queuedActions, newAction];
      setQueuedActions(updatedQueue);
      localStorage.setItem('offline_actions', JSON.stringify(updatedQueue));
      
      // Update local state temporarily for snappy UI (optimistic update)
      setResumes(prev => prev.filter(r => r.id !== id));
      if (selectedResumeId === id) setSelectedResumeId(null);
      return;
    }

    if (!confirm(`Are you sure you want to permanently delete "${docToDelete.name}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/resumes/${id}`, {
        method: 'DELETE',
        headers: {
          'x-user-email': currentUser.email,
          'x-user-role': currentUser.role
        }
      });
      if (response.ok) {
        setResumes(prev => prev.filter(r => r.id !== id));
        if (selectedResumeId === id) setSelectedResumeId(null);
      } else {
        const err = await response.json();
        alert('Delete failed: ' + err.error);
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Add tag to selected resume
  const handleAddTag = (docId: string) => {
    if (!newTagInput.trim()) return;
    setResumes(prev => prev.map(doc => {
      if (doc.id === docId) {
        if (doc.tags.includes(newTagInput.trim())) return doc;
        return { ...doc, tags: [...doc.tags, newTagInput.trim()] };
      }
      return doc;
    }));
    setNewTagInput('');
    setTaggingDocId(null);
  };

  // Remove tag
  const handleRemoveTag = (docId: string, tagToRemove: string) => {
    setResumes(prev => prev.map(doc => {
      if (doc.id === docId) {
        return { ...doc, tags: doc.tags.filter(t => t !== tagToRemove) };
      }
      return doc;
    }));
  };

  // Replay queued offline actions (Synchronization)
  const handleSyncNow = async () => {
    if (queuedActions.length === 0) return;
    if (!currentUser) return;

    const steps = [
      'Establishing connection to server database...',
      'Replaying queued document deletions...',
      'Uploading synchronized offline interview scorecards...',
      'Verifying SQLite and cloud storage consistency...'
    ];

    runProgressAnimation('Synchronizing Local Offline State', steps, async () => {
      try {
        const response = await fetch('/api/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-email': currentUser.email,
            'x-user-role': currentUser.role
          },
          body: JSON.stringify({ actions: queuedActions })
        });

        if (response.ok) {
          const result = await response.json();
          // Clear verified actions
          const remainingActions = queuedActions.filter(act => !result.syncedActionIds.includes(act.id));
          setQueuedActions(remainingActions);
          localStorage.setItem('offline_actions', JSON.stringify(remainingActions));
          
          // Re-fetch everything from server to ensure perfect sync
          await fetchResumes();
          await fetchInterviews();
        } else {
          alert('Sync server failed to reconcile offline action logs.');
        }
      } catch (err) {
        console.error('Offline synchronization error:', err);
      }
    });
  };

  // Interactive RAG chatbot query submission
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !currentUser) return;

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email,
          'x-user-role': currentUser.role
        },
        body: JSON.stringify({
          documentId: selectedResumeId,
          messages: [...chatMessages, userMsg]
        })
      });

      if (response.ok) {
        const data = await response.json();
        setChatMessages(prev => [
          ...prev,
          {
            id: 'msg-reply-' + Date.now(),
            sender: 'assistant',
            text: data.text,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      } else {
        const err = await response.json();
        setChatMessages(prev => [
          ...prev,
          {
            id: 'msg-err-' + Date.now(),
            sender: 'assistant',
            text: `⚠️ Error matching context: ${err.error}`,
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      }
    } catch (err: any) {
      console.error('Chat API request error:', err);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Start Interactive Interview session
  const handleStartInterview = async () => {
    if (!currentUser) return;
    
    const steps = [
      'Locating matching resume content context...',
      'Building professional role profile parameters...',
      'Executing Gemini target-based mock generation...',
      'Drafting technical & behavioral questions...'
    ];

    runProgressAnimation(`Generating Tailored ${interviewJobTitle} Questions`, steps, async () => {
      try {
        const response = await fetch('/api/interview/start', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-email': currentUser.email,
            'x-user-role': currentUser.role
          },
          body: JSON.stringify({
            documentId: selectedResumeId,
            jobTitle: interviewJobTitle
          })
        });

        if (response.ok) {
          const session: InterviewSession = await response.json();
          setActiveInterview(session);
          setInterviewStep('running');
          setCurrentAnswer('');
        } else {
          alert('Failed to generate interview questions.');
        }
      } catch (err) {
        console.error('Interview start error:', err);
      }
    });
  };

  // Submit current answer and move to the next question
  const handleAnswerSubmit = async () => {
    if (!activeInterview) return;

    const updatedAnswers = [...activeInterview.answers, currentAnswer.trim() || "(No Answer Provided)"];
    
    // If we have more questions, progress index
    if (activeInterview.currentQuestionIndex < activeInterview.questions.length - 1) {
      setActiveInterview({
        ...activeInterview,
        answers: updatedAnswers,
        currentQuestionIndex: activeInterview.currentQuestionIndex + 1
      });
      setCurrentAnswer('');
    } else {
      // Last question submitted! Let's analyze.
      const steps = [
        'Transcribing candidate responses...',
        'Cross-referencing answers against resume skills RAG context...',
        'Scoring answers using proprietary rubrics...',
        'Compiling qualitative STAR feedback loops...',
        'Syncing results to Relational DB schemas...'
      ];

      runProgressAnimation('Evaluating Completed Interview', steps, async () => {
        try {
          const payload = {
            jobTitle: activeInterview.jobTitle,
            questions: activeInterview.questions,
            answers: updatedAnswers,
            documentId: activeInterview.documentId
          };

          if (isOffline) {
            // Queue offline saving of completed interview
            const simulatedEval: InterviewSession = {
              id: 'int-off-' + Date.now(),
              documentId: activeInterview.documentId,
              jobTitle: activeInterview.jobTitle,
              questions: activeInterview.questions,
              currentQuestionIndex: activeInterview.questions.length,
              answers: updatedAnswers,
              feedbacks: activeInterview.questions.map((q, idx) => ({
                question: q,
                userAnswer: updatedAnswers[idx],
                score: 85,
                feedback: "⚠️ Evaluated locally in offline backup. Full evaluation score and detailed strengths summary will refresh upon next network synchronization reconnect."
              })),
              finalScore: 85,
              finalSummary: "Offline Mode Completed Session. Awaiting sync to replay evaluations and query cloud API modules.",
              status: 'completed',
              date: new Date().toISOString()
            };

            const newAction: SyncAction = {
              id: 'act-' + Date.now(),
              type: 'save_interview',
              payload: simulatedEval,
              timestamp: Date.now()
            };
            const updatedQueue = [...queuedActions, newAction];
            setQueuedActions(updatedQueue);
            localStorage.setItem('offline_actions', JSON.stringify(updatedQueue));

            setInterviews(prev => [simulatedEval, ...prev]);
            setActiveInterview(simulatedEval);
            setInterviewStep('completed');
            return;
          }

          const response = await fetch('/api/interview/evaluate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-email': currentUser.email,
              'x-user-role': currentUser.role
            },
            body: JSON.stringify(payload)
          });

          if (response.ok) {
            const completedSession: InterviewSession = await response.json();
            setActiveInterview(completedSession);
            setInterviews(prev => [completedSession, ...prev]);
            setInterviewStep('completed');
          } else {
            alert('Evaluation failed.');
          }
        } catch (err) {
          console.error('Evaluation post error:', err);
        }
      });
    }
  };

  // Quick helper to fill in realistic sample answers for swift testing
  const handleSuggestAnswer = () => {
    if (!activeInterview) return;
    const qIndex = activeInterview.currentQuestionIndex;
    const currentQ = activeInterview.questions[qIndex];
    
    let simulatedAns = "";
    if (currentQ.toLowerCase().includes('react') || currentQ.toLowerCase().includes('frontend') || currentQ.toLowerCase().includes('state')) {
      simulatedAns = "In my React projects, I employ structured boundaries between server state (using React Query for caching, query de-duplication, and automatic refetching) and core UI client state (using lightweight tools like Zustand or standard Context API). This cuts bundle size and prevents bloated state mutations.";
    } else if (currentQ.toLowerCase().includes('project') || currentQ.toLowerCase().includes('experience') || currentQ.toLowerCase().includes('challenge')) {
      simulatedAns = "A key challenge was migrating a legacy monolithic dashboard to microfrontends. I setup Vite Module Federation to allow separate squads to build and release independently. I resolved asset loading collision and optimized the shared dependencies, resulting in a 40% speedup in deployment cycles.";
    } else {
      simulatedAns = "I tackle this using the STAR methodology. Specifically, I assess existing performance data, design clean benchmark environments, collaborate with teammates to design a minimal scalable fix, and deliver direct metric-driven optimizations.";
    }
    setCurrentAnswer(simulatedAns);
  };

  // Filtering documents by search query and category
  const filteredResumes = resumes.filter(doc => {
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    
    const query = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      doc.name.toLowerCase().includes(query) ||
      doc.category.toLowerCase().includes(query) ||
      doc.extractedText.toLowerCase().includes(query) ||
      doc.tags.some(tag => tag.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  // Category counts builder
  const getCategoryCount = (category: string) => {
    if (category === 'all') return resumes.length;
    return resumes.filter(d => d.category === category).length;
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Statistics calculation for the Analytics view
  const overallAvgScore = interviews.length > 0 
    ? Math.round(interviews.reduce((acc, current) => acc + (current.finalScore || 0), 0) / interviews.length) 
    : 0;

  return (
    <div id="main-app-shell" className="flex h-screen w-full bg-slate-950 text-slate-100 font-sans overflow-hidden">
      
      {/* Heavy Batch Processing Loader Portal Overlay */}
      <AnimatePresence>
        {processingState.isActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-md"
            >
              <ProgressIndicator 
                percentage={processingState.percentage}
                steps={processingState.steps}
                title={processingState.title}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEFT SIDEBAR: Categories, Filters, Brand navigation */}
      <aside id="app-sidebar" className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-teal-500 rounded-xl flex items-center justify-center text-slate-950 font-black tracking-tighter">
              AI
            </div>
            <div>
              <span className="text-white font-extrabold text-base tracking-tight block">HireMind Agent</span>
              <span className="text-[10px] text-teal-400 font-mono tracking-wider font-semibold uppercase">VEC-STORING ACTIVE</span>
            </div>
          </div>
          
          {/* Offline Indicator button */}
          <button 
            id="btn-toggle-offline"
            onClick={() => setIsOffline(!isOffline)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isOffline 
                ? 'bg-rose-950/30 text-rose-400 border-rose-800/40' 
                : 'bg-emerald-950/20 text-emerald-400 border-emerald-800/30'
            }`}
            title={isOffline ? "Offline Mode Enabled (Actions will queue)" : "Online Mode Connected"}
          >
            {isOffline ? <WifiOff className="h-4 w-4 animate-pulse" /> : <Wifi className="h-4 w-4" />}
          </button>
        </div>

        {/* Offline Synced Queue status pill */}
        {queuedActions.length > 0 && (
          <div className="mx-4 mt-3 bg-amber-950/30 border border-amber-800/40 p-3 rounded-xl flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {queuedActions.length} Offline Actions
              </span>
              <button 
                id="btn-sync-offline"
                onClick={handleSyncNow}
                className="text-[10px] bg-amber-500 hover:bg-amber-600 text-slate-950 px-2 py-1 rounded font-bold transition-all flex items-center gap-1"
              >
                <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                Sync Now
              </button>
            </div>
            <p className="text-[10px] text-amber-400/80 leading-snug">
              Queued operations will sync automatically on SQLite database.
            </p>
          </div>
        )}

        {/* Main Tab Switcher */}
        <div className="px-4 py-4 space-y-1">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-widest px-2 mb-2">Navigation</div>
          
          <button
            id="tab-chat"
            onClick={() => { setCurrentTab('chat'); setActiveInterview(null); setInterviewStep('setup'); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              currentTab === 'chat' 
                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' 
                : 'text-slate-400 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Interview Chat Agent
          </button>

          <button
            id="tab-docs"
            onClick={() => { setCurrentTab('docs'); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              currentTab === 'docs' 
                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' 
                : 'text-slate-400 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Document Repository
          </button>

          <button
            id="tab-analytics"
            onClick={() => { setCurrentTab('analytics'); }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
              currentTab === 'analytics' 
                ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' 
                : 'text-slate-400 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            <Activity className="h-4 w-4" />
            Analytics Dashboard
          </button>
        </div>

        {/* Document Categories Accordion Filter */}
        <div className="flex-1 px-4 py-2 overflow-y-auto space-y-1 border-t border-slate-800/55 pt-4">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Document categories</span>
            <button 
              id="btn-trigger-upload-sidebar"
              onClick={() => setIsUploadOpen(true)}
              className="text-teal-400 hover:text-white transition-colors"
              title="Add New Document"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {[
              { id: 'all', label: 'All Categories', icon: Layers },
              { id: 'Software Engineering', label: 'Software Engineering', icon: FileCheck },
              { id: 'Product Management', label: 'Product Management', icon: Briefcase },
              { id: 'Data Science', label: 'Data Science', icon: FileSpreadsheet },
              { id: 'Design', label: 'Design', icon: Sparkle },
              { id: 'Marketing', label: 'Marketing', icon: TrendingUp },
              { id: 'Other', label: 'Other Resumes', icon: Folder }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  if (currentTab !== 'docs') setCurrentTab('docs');
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                  selectedCategory === cat.id 
                    ? 'bg-slate-800 text-white font-semibold' 
                    : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <cat.icon className={`h-3.5 w-3.5 ${selectedCategory === cat.id ? 'text-teal-400' : 'text-slate-500'}`} />
                  {cat.label}
                </span>
                <span className="bg-slate-800 text-slate-500 text-[9px] px-2 py-0.5 rounded font-bold font-mono">
                  {getCategoryCount(cat.id)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* User profile footer */}
        <div id="sidebar-profile-footer" className="p-4 border-t border-slate-800 bg-slate-950/40 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-teal-400">
              {currentUser.name.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-slate-100 block truncate">{currentUser.name}</span>
              <span className="text-[10px] text-slate-500 block truncate font-mono">{currentUser.email}</span>
            </div>
            <button 
              id="btn-logout"
              onClick={handleLogout}
              className="text-slate-500 hover:text-rose-400 transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
            <div className="text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1 flex items-center gap-1">
              <ShieldAlert className="h-3 w-3 text-amber-500" />
              Simulated Access Level
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-400">{currentUser.role}</span>
              
              {/* On-the-fly RBAC Role switcher */}
              <select
                id="role-switcher-header"
                value={currentUser.role}
                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                className="bg-slate-950 text-[10px] text-slate-300 font-semibold border border-slate-800 px-1.5 py-0.5 rounded outline-none cursor-pointer"
              >
                <option value="Student">Student (RBAC)</option>
                <option value="Interviewer">Interviewer (RBAC)</option>
                <option value="Admin">Admin (RBAC)</option>
              </select>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT WORKSPACE: Interactive console, dashboards, headers */}
      <div id="app-workspace" className="flex-1 flex flex-col min-w-0 bg-slate-950">
        
        {/* UPPER HEADER: Search, RBAC indicators, trigger actions */}
        <header className="h-16 border-b border-slate-900 flex items-center justify-between px-6 bg-slate-950 shrink-0">
          
          {/* Quick Search across resume chunks */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 w-96 focus-within:border-teal-500/50 focus-within:ring-1 focus-within:ring-teal-500/50 transition-all">
            <Search className="h-4 w-4 text-slate-500" />
            <input 
              id="input-global-search"
              type="text" 
              placeholder="Search resumes, tags, contents (RAG query)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none text-xs focus:ring-0 ml-2 w-full text-slate-200 outline-none placeholder-slate-500"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-slate-500 hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            
            {/* Header info */}
            <div className="text-right">
              <span className="text-xs text-slate-400 font-medium block">Active Server</span>
              <span className="text-[10px] text-teal-400 font-bold tracking-widest uppercase flex items-center gap-1 justify-end font-mono">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse"></span>
                Gemini 3.5 & Express SQLite
              </span>
            </div>

            <button
              id="btn-upload-header"
              onClick={() => setIsUploadOpen(true)}
              className="px-3.5 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Resume
            </button>
          </div>
        </header>

        {/* WORKSPACE AREA */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT COLUMN: Main functional panels (Chat/Interview OR Repository OR Analytics) */}
          <main className="flex-1 flex flex-col p-6 overflow-y-auto">
            
            {/* Tab 1: INTERVIEW CHAT AGENT */}
            {currentTab === 'chat' && (
              <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
                
                {/* Chat Column */}
                <div className="flex-1 flex flex-col bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-2xl relative min-w-0">
                  
                  {/* Top Bar inside console */}
                  <div className="p-4 border-b border-slate-800 bg-slate-950/60 backdrop-blur flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
                        <MessageSquare className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-slate-100 block truncate">
                          {selectedResumeId 
                            ? resumes.find(r => r.id === selectedResumeId)?.name 
                            : "General Conversation Mode"}
                        </h2>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] bg-slate-850 text-slate-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider">
                            {selectedResumeId ? 'RAG-STORED' : 'NO CONTEXT'}
                          </span>
                          <span className="text-[9px] bg-teal-950 text-teal-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider">
                            Active: Gemini 3.5 Flash
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs text-slate-400 font-medium">Context Resume:</label>
                      <select
                        id="chat-resume-context-select"
                        value={selectedResumeId || ''}
                        onChange={(e) => setSelectedResumeId(e.target.value || null)}
                        className="bg-slate-950 border border-slate-800 text-xs text-slate-200 px-2.5 py-1.5 rounded-lg outline-none cursor-pointer focus:border-teal-500"
                      >
                        <option value="">-- General Career AI Agent --</option>
                        {resumes.map(r => (
                          <option key={r.id} value={r.id}>{r.name} ({r.category})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="flex-1 p-5 overflow-y-auto space-y-4">
                    {chatMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto space-y-4">
                        <div className="w-12 h-12 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-2xl flex items-center justify-center">
                          <Sparkles className="h-6 w-6 animate-pulse" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-200">Start Your Career Simulation</h3>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {selectedResumeId 
                              ? "Ask questions regarding gaps in the current resume, technical projects, or mock interviews tailored to this document's text chunks."
                              : "No resume selected. Choose one from the dropdown to unlock dynamic Context RAG analysis or upload a new one."}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 w-full pt-2">
                          <button 
                            id="btn-trigger-suggest-gap"
                            onClick={() => setInputMessage("Analyze my resume structure and suggest 3 high-impact areas of improvement.")}
                            className="bg-slate-850 hover:bg-slate-800 text-slate-300 p-2.5 rounded-xl text-[11px] font-medium text-left transition-colors border border-slate-800"
                          >
                            📈 Identify structural gaps
                          </button>
                          <button 
                            id="btn-trigger-suggest-questions"
                            onClick={() => setInputMessage("Based on my experiences, what are the most common technical questions I should prepare for?")}
                            className="bg-slate-850 hover:bg-slate-800 text-slate-300 p-2.5 rounded-xl text-[11px] font-medium text-left transition-colors border border-slate-800"
                          >
                            ❓ Get mock questions list
                          </button>
                        </div>
                      </div>
                    ) : (
                      chatMessages.map((m) => (
                        <div 
                          key={m.id} 
                          className={`flex gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : 'justify-start'}`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                            m.sender === 'user' ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-teal-400'
                          }`}>
                            {m.sender === 'user' ? 'ME' : 'AI'}
                          </div>
                          
                          <div className={`p-3.5 rounded-2xl text-xs max-w-[80%] border leading-relaxed shadow-sm ${
                            m.sender === 'user' 
                              ? 'bg-teal-550 border-teal-500 text-slate-950 font-medium' 
                              : 'bg-slate-850 border-slate-800 text-slate-200'
                          }`}>
                            <div className="whitespace-pre-wrap">{m.text}</div>
                            <span className={`text-[9px] block mt-1.5 text-right font-mono ${
                              m.sender === 'user' ? 'text-slate-900/60' : 'text-slate-500'
                            }`}>
                              {m.timestamp}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                    {isChatLoading && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 text-teal-400 flex items-center justify-center shrink-0 animate-spin">
                          <RefreshCw className="h-4 w-4" />
                        </div>
                        <div className="bg-slate-850 border border-slate-800 p-3 rounded-2xl text-xs text-slate-400 italic">
                          AI Agent is processing resume context database & generating response...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chat input form */}
                  <form onSubmit={handleChatSubmit} className="p-4 bg-slate-950/60 border-t border-slate-800 shrink-0">
                    <div className="flex gap-2 relative">
                      <input 
                        id="input-chat-message"
                        type="text" 
                        required
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Ask details, draft response email, or ask mock interview queries..."
                        className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-teal-500 placeholder-slate-500"
                      />
                      <button 
                        id="btn-send-chat"
                        type="submit"
                        className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Mock Interview workflow Column */}
                <div className="w-full lg:w-96 flex flex-col shrink-0 gap-6">
                  
                  {/* Start Interview Setup / Stepper */}
                  <div className="bg-slate-900 border border-slate-850 rounded-2xl p-5 shadow-xl flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center">
                        <Briefcase className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">Mock Interview Engine</h3>
                    </div>

                    {interviewStep === 'setup' && (
                      <div className="space-y-4">
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Test your limits with a simulated 5-question mock interview. We'll cross-examine your projects, stack claims, and score your performance instantly.
                        </p>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Target Job Title</label>
                          <input 
                            id="input-interview-job-title"
                            type="text"
                            value={interviewJobTitle}
                            onChange={(e) => setInterviewJobTitle(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
                            placeholder="e.g. Senior Frontend Engineer"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Context Resume Document</label>
                          <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-300 truncate max-w-[200px]">
                              {selectedResumeId 
                                ? resumes.find(r => r.id === selectedResumeId)?.name 
                                : "No resume context selected (General mode)"}
                            </span>
                            <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                              {selectedResumeId ? 'LINKED' : 'STANDARD'}
                            </span>
                          </div>
                        </div>

                        <button
                          id="btn-start-interview"
                          onClick={handleStartInterview}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Launch Simulation Panel
                        </button>
                      </div>
                    )}

                    {interviewStep === 'running' && activeInterview && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <span className="text-[10px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase">
                            Question {activeInterview.currentQuestionIndex + 1} of {activeInterview.questions.length}
                          </span>
                          
                          <span className="text-[10px] text-slate-500 font-mono">
                            Target: {activeInterview.jobTitle}
                          </span>
                        </div>

                        <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl">
                          <h4 className="text-xs font-bold text-indigo-300">
                            {activeInterview.questions[activeInterview.currentQuestionIndex]}
                          </h4>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-1.5">
                            <label className="block text-[10px] uppercase font-bold text-slate-500">Your Answer</label>
                            <button 
                              id="btn-suggest-sample-answer"
                              onClick={handleSuggestAnswer}
                              className="text-[10px] text-teal-400 hover:underline font-semibold"
                            >
                              💡 Suggest Sample Answer (for testing)
                            </button>
                          </div>
                          <textarea 
                            id="input-interview-answer"
                            rows={5}
                            value={currentAnswer}
                            onChange={(e) => setCurrentAnswer(e.target.value)}
                            className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 placeholder-slate-600"
                            placeholder="Type your structured answer here. (Try to use the STAR method: Situation, Task, Action, Result...)"
                          />
                        </div>

                        <div className="flex gap-2">
                          <button
                            id="btn-quit-interview"
                            onClick={() => {
                              if (confirm("Are you sure you want to quit the current interview? Progress will be lost.")) {
                                setInterviewStep('setup');
                                setActiveInterview(null);
                              }
                            }}
                            className="px-3 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-400 text-xs font-bold rounded-xl"
                          >
                            Quit
                          </button>
                          
                          <button
                            id="btn-submit-interview-answer"
                            onClick={handleAnswerSubmit}
                            className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {activeInterview.currentQuestionIndex === activeInterview.questions.length - 1 ? (
                              <>
                                Submit Final Answer
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                Next Question
                                <ArrowRight className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {interviewStep === 'completed' && activeInterview && (
                      <div className="space-y-4">
                        <div className="text-center border-b border-slate-800 pb-4">
                          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">Feedback Report Ready</span>
                          <h4 className="text-2xl font-black text-slate-50 font-mono tracking-tight">
                            {activeInterview.finalScore}<span className="text-slate-500 text-xs">/100</span>
                          </h4>
                          <span className="text-xs text-slate-400 font-medium block mt-1">Overall Interview Performance</span>
                        </div>

                        <div>
                          <span className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Qualitative RAG Summary</span>
                          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-850">
                            {activeInterview.finalSummary}
                          </p>
                        </div>

                        <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex items-center justify-between text-xs">
                          <span className="text-slate-400 font-medium">Session Database ID</span>
                          <span className="font-mono text-[10px] text-slate-500">{activeInterview.id}</span>
                        </div>

                        <button
                          id="btn-new-simulation"
                          onClick={() => {
                            setActiveInterview(null);
                            setInterviewStep('setup');
                            setCurrentAnswer('');
                          }}
                          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                        >
                          Launch New Simulation
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Document Tags system section */}
                  {selectedResumeId && resumes.find(r => r.id === selectedResumeId) && (
                    <div className="bg-slate-900 border border-slate-850 rounded-2xl p-5 shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5 text-teal-400" />
                          Resume Tags
                        </span>
                        
                        <button
                          id="btn-add-tag-toggle"
                          onClick={() => setTaggingDocId(taggingDocId === selectedResumeId ? null : selectedResumeId)}
                          className="text-[10px] text-teal-400 hover:underline font-bold"
                        >
                          {taggingDocId === selectedResumeId ? 'Cancel' : '+ Add Tag'}
                        </button>
                      </div>

                      {/* Display tags list */}
                      <div className="flex flex-wrap gap-1.5">
                        {resumes.find(r => r.id === selectedResumeId)?.tags.map((t, idx) => (
                          <div 
                            key={idx} 
                            className="bg-slate-800 text-slate-300 border border-slate-750 px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1"
                          >
                            <span>{t}</span>
                            <button 
                              onClick={() => handleRemoveTag(selectedResumeId, t)}
                              className="text-slate-500 hover:text-rose-400 font-bold ml-1 text-[9px]"
                              title="Remove tag"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Add tag form input */}
                      {taggingDocId === selectedResumeId && (
                        <div className="mt-3 flex gap-1.5">
                          <input
                            id="input-new-tag"
                            type="text"
                            placeholder="Type new tag..."
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddTag(selectedResumeId)}
                            className="bg-slate-950 border border-slate-800 text-xs px-2.5 py-1.5 rounded-lg text-slate-200 outline-none flex-1 focus:border-teal-400"
                          />
                          <button
                            id="btn-add-tag-confirm"
                            onClick={() => handleAddTag(selectedResumeId)}
                            className="bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs px-3 py-1.5 rounded-lg font-bold"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Active Simulation score feedback reviewer list */}
                  {interviewStep === 'completed' && activeInterview && activeInterview.feedbacks.length > 0 && (
                    <div className="bg-slate-900 border border-slate-850 rounded-2xl p-5 shadow-xl max-h-[300px] overflow-y-auto">
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-3">Detailed Answer Metrics</h4>
                      <div className="space-y-3">
                        {activeInterview.feedbacks.map((f, i) => (
                          <div key={i} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-indigo-400">Q{i+1} Scorecard</span>
                              <span className="text-[10px] text-teal-400 font-mono font-bold">{f.score}/100</span>
                            </div>
                            <p className="text-[11px] text-slate-300 font-semibold">{f.question}</p>
                            <p className="text-[10px] text-slate-500 leading-relaxed italic border-l-2 border-slate-800 pl-2">
                              Your Ans: {f.userAnswer}
                            </p>
                            <p className="text-[10px] text-slate-400 leading-relaxed bg-slate-900/40 p-2 rounded">
                              {f.feedback}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: DOCUMENT REPOSITORY */}
            {currentTab === 'docs' && (
              <div className="space-y-6">
                
                {/* Dashboard top actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-850 p-5 rounded-2xl">
                  <div>
                    <h2 className="text-base font-bold text-slate-100">
                      {selectedCategory === 'all' ? 'All Document Repositories' : `${selectedCategory} category`}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Showing {filteredResumes.length} parsed and RAG-embedded files. Select resume context to deep-dive.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">Category:</span>
                    <span className="bg-indigo-950 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                      {selectedCategory}
                    </span>
                  </div>
                </div>

                {/* Grid layout for list */}
                {filteredResumes.length === 0 ? (
                  <div className="text-center py-16 bg-slate-900 border border-slate-850 rounded-2xl space-y-4">
                    <div className="w-12 h-12 bg-slate-800 text-slate-600 rounded-full flex items-center justify-center mx-auto">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-300">No resumes matched filters</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Try modifying your quick search query or upload a new resume profile.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredResumes.map((doc) => {
                      const isOwner = doc.ownerEmail === currentUser.email;
                      const hasAccess = currentUser.role !== 'Student' || isOwner;

                      return (
                        <div 
                          key={doc.id}
                          className={`bg-slate-900 border ${
                            selectedResumeId === doc.id ? 'border-teal-500' : 'border-slate-850'
                          } rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xl relative overflow-hidden`}
                        >
                          {/* Selected outline glow */}
                          {selectedResumeId === doc.id && (
                            <div className="absolute top-0 right-0 bg-teal-500 text-slate-950 font-mono text-[9px] font-black px-2.5 py-1 rounded-bl-xl tracking-widest uppercase">
                              Selected Context
                            </div>
                          )}

                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                                  <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-xs font-bold text-slate-100 truncate max-w-[160px]">{doc.name}</h3>
                                  <span className="text-[9px] text-slate-500 block">{doc.size} • {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>

                            <span className="inline-block bg-indigo-950/40 text-indigo-400 text-[10px] px-2.5 py-1 rounded-lg font-bold">
                              💼 {doc.category}
                            </span>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-1">
                              {doc.tags.map((t, idx) => (
                                <span key={idx} className="bg-slate-850 text-slate-400 text-[9px] px-1.5 py-0.5 rounded font-medium">
                                  #{t}
                                </span>
                              ))}
                            </div>

                            {/* RBAC details */}
                            <div className="border-t border-slate-800/60 pt-3 flex items-center justify-between text-[10px]">
                              <span className="text-slate-500 font-medium">Owner:</span>
                              <span className="font-mono text-slate-300 font-semibold truncate max-w-[150px]" title={doc.ownerEmail}>
                                {isOwner ? 'You (Student)' : doc.ownerEmail}
                              </span>
                            </div>
                          </div>

                          <div className="border-t border-slate-850 mt-4 pt-3 flex items-center justify-between gap-2 shrink-0">
                            <button
                              id={`btn-select-context-${doc.id}`}
                              onClick={() => {
                                setSelectedResumeId(doc.id);
                                setCurrentTab('chat');
                              }}
                              className="text-xs text-teal-400 font-bold hover:underline flex items-center gap-1"
                            >
                              Launch Chat context
                              <ChevronRight className="h-3 w-3" />
                            </button>

                            {/* Delete button only if owner or Admin/Interviewer RBAC */}
                            {hasAccess ? (
                              <button
                                id={`btn-delete-doc-${doc.id}`}
                                onClick={() => handleDeleteResume(doc.id)}
                                className="text-slate-500 hover:text-rose-400 p-1.5 rounded transition-colors"
                                title="Delete Document"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <span className="text-[9px] text-amber-500 font-semibold bg-amber-950/20 px-2 py-0.5 rounded flex items-center gap-1">
                                <ShieldAlert className="h-3 w-3" />
                                Restricted
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: ANALYTICS DASHBOARD */}
            {currentTab === 'analytics' && (
              <div className="space-y-6">
                
                {/* Stats cards overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  
                  <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-xl">
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest block">Average Score</span>
                      <h4 className="text-3xl font-black text-teal-400 font-mono">{overallAvgScore}%</h4>
                      <span className="text-[10px] text-slate-400 block mt-1">Based on RAG evaluation</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
                      <Award className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-xl">
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest block">Uploaded Resumes</span>
                      <h4 className="text-3xl font-black text-indigo-400 font-mono">{resumes.length}</h4>
                      <span className="text-[10px] text-slate-400 block mt-1">Fully chunked inside vector store</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <FileText className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-xl">
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest block">Interview sessions</span>
                      <h4 className="text-3xl font-black text-pink-400 font-mono">{interviews.length}</h4>
                      <span className="text-[10px] text-slate-400 block mt-1">Simulated SQLite history logs</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center">
                      <ClipboardList className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-center justify-between shadow-xl">
                    <div className="space-y-1">
                      <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest block">Offline status</span>
                      <h4 className={`text-xl font-black uppercase font-mono ${isOffline ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {isOffline ? 'Disconnected' : 'Active Link'}
                      </h4>
                      <span className="text-[10px] text-slate-400 block mt-1">{queuedActions.length} actions queued in sync</span>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
                      isOffline 
                        ? 'bg-rose-950/20 border-rose-850/30 text-rose-400' 
                        : 'bg-emerald-950/20 border-emerald-850/30 text-emerald-400'
                    }`}>
                      {isOffline ? <WifiOff className="h-6 w-6" /> : <Wifi className="h-6 w-6" />}
                    </div>
                  </div>
                </div>

                {/* History list of simulated sessions */}
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-100">Simulated Interview Transcript History</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Logs are persistently recorded into the database storage layer.</p>
                    </div>
                  </div>

                  {interviews.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs">
                      No completed interview logs stored in database yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {interviews.map((session) => (
                        <div 
                          key={session.id}
                          className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-200">{session.jobTitle}</span>
                              <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                                {new Date(session.date).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed max-w-2xl italic">
                              "{session.finalSummary}"
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <span className="text-[10px] text-slate-500 block uppercase font-bold">Session Score</span>
                              <span className="text-lg font-black text-teal-400 font-mono">{session.finalScore}/100</span>
                            </div>

                            <button
                              id={`btn-load-historical-${session.id}`}
                              onClick={() => {
                                setActiveInterview(session);
                                setInterviewStep('completed');
                                setCurrentTab('chat');
                              }}
                              className="px-3 py-1.5 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 text-xs font-semibold rounded-lg transition-colors"
                            >
                              Review scorecard
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>

          {/* RIGHT SIDEBAR PANEL: Resume details viewer & vector chunk visualizer */}
          {currentTab === 'chat' && selectedResumeId && resumes.find(r => r.id === selectedResumeId) && (
            <aside id="chat-right-panel" className="w-80 border-l border-slate-900 bg-slate-900/40 p-5 space-y-6 overflow-y-auto shrink-0 hidden xl:block">
              
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">ChromaDB Chunk Vectors</span>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Below are the actual text slices queried from the local vector database using cosine proximity metrics to feed Claude/Gemini prompts.
                </p>
              </div>

              <div className="space-y-3">
                {resumes.find(r => r.id === selectedResumeId)?.chunks.map((chunk, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded-xl space-y-1.5 shadow-sm">
                    <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 font-bold uppercase">
                      <span>Chunk #{idx + 1}</span>
                      <span className="text-indigo-400 bg-indigo-950/40 px-1.5 py-0.5 rounded">RAG node</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                      {chunk}
                    </p>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* DIALOG: UPLOAD RESUME MODAL */}
      <AnimatePresence>
        {isUploadOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                    <Upload className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Upload & Analyze New Resume</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Embed text patterns inside SQLite/ChromaDB automatically.</p>
                  </div>
                </div>
                
                <button 
                  id="btn-close-upload"
                  onClick={() => setIsUploadOpen(false)} 
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleFileUploadSubmit} className="p-6 space-y-4">
                
                {/* Drag and Drop Zone */}
                <div 
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                    dragActive 
                      ? 'border-teal-400 bg-teal-950/10' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleFileDrop}
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                >
                  <input 
                    id="file-upload-input"
                    type="file" 
                    className="hidden" 
                    onChange={handleFileChange}
                    accept="text/plain,image/*"
                  />
                  <Upload className="h-8 w-8 text-slate-500 mx-auto mb-2.5 animate-bounce" />
                  <p className="text-xs font-semibold text-slate-300">Drag and drop resume here, or click to browse</p>
                  <p className="text-[10px] text-slate-500 mt-1">Supports raw text documents (.txt) and images/photos of resume (.png, .jpg)</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Document Name / User Profile</label>
                    <input 
                      id="input-upload-doc-name"
                      type="text"
                      required
                      value={uploadDocName}
                      onChange={(e) => setUploadDocName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-teal-500"
                      placeholder="e.g. Elena_Smith_Developer"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Target Category</label>
                    <select
                      id="select-upload-category"
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-xs text-slate-200 outline-none cursor-pointer focus:border-teal-500"
                    >
                      <option value="Software Engineering">Software Engineering</option>
                      <option value="Product Management">Product Management</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Design">Design</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Other">Other Category</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Paste Raw Resume Text (Optional fallback)</label>
                  <textarea 
                    id="input-upload-raw-text"
                    rows={4}
                    value={uploadText}
                    onChange={(e) => setUploadText(e.target.value)}
                    className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-teal-500 placeholder-slate-600"
                    placeholder="If you prefer not to upload files, paste your entire resume contents here..."
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800/60">
                  <button
                    id="btn-upload-cancel"
                    type="button"
                    onClick={() => setIsUploadOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-400 text-xs font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-upload-submit"
                    type="submit"
                    className="px-5 py-2 bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-lg transition-all"
                  >
                    Process & Index Resume
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
