import React, { useState, useEffect, useRef, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  Check,
  Loader2,
  Sparkles,
  Terminal,
  Copy,
  CheckCircle2,
  MessageSquare,
  Cpu,
  FileText,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Code2,
  Database,
  Layers,
  Award,
  HelpCircle,
  Activity,
  FileCheck,
  BookOpen,
  ArrowRight,
  Play,
  RotateCcw
} from "lucide-react";

// Curriculum Steps Definition
interface RoadmapStep {
  id: string;
  stepNum: string;
  title: string;
  desc: string;
  category: "Setup" | "Database" | "Backend" | "Core AI" | "Deployment";
}

const ROADMAP_STEPS: RoadmapStep[] = [
  { id: "step0", stepNum: "00", title: "Project Audit", desc: "Discovering current status", category: "Setup" },
  { id: "step1", stepNum: "01", title: "Clean Architecture", desc: "Folder & files scaffolding", category: "Setup" },
  { id: "step2", stepNum: "02", title: "FastAPI Boilerplate", desc: "Uvicorn & Pydantic settings", category: "Setup" },
  { id: "step3", stepNum: "03", title: "Dockerization", desc: "FastAPI & PostgreSQL services", category: "Setup" },
  { id: "step4", stepNum: "04", title: "PostgreSQL Database", desc: "SQLAlchemy connection", category: "Database" },
  { id: "step5", stepNum: "05", title: "Alembic Migrations", desc: "Database schema versioning", category: "Database" },
  { id: "step6", stepNum: "06", title: "PDF Resume Extractor", desc: "Parsing PDF file streams", category: "Backend" },
  { id: "step7", stepNum: "07", title: "Resume Analyzer", desc: "ATS Compatibility logic", category: "Core AI" },
  { id: "step8", stepNum: "08", title: "Cover Letter Generator", desc: "Tailored letter drafting", category: "Core AI" },
  { id: "step9", stepNum: "09", title: "Skill Gap Roadmap", desc: "Personalized path planner", category: "Core AI" },
  { id: "step10", stepNum: "10", title: "Mock Interview Simulator", desc: "Behavioral & Technical Q&A", category: "Core AI" },
  { id: "step11", stepNum: "11", title: "Unit Testing", desc: "Writing Pytest edge suites", category: "Backend" },
  { id: "step12", stepNum: "12", title: "GitHub & LinkedIn", desc: "Portfolio docs & showcase post", category: "Deployment" }
];

interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: string;
}

// Sample templates for playground
const SAMPLE_RESUME = `MALIK SHEHRYAR
BS Artificial Intelligence (Final Year Student)
malikshehryar@example.com | github.com/malikshehryar

SUMMARY:
Passionate AI student building web services and intelligent systems. Experienced in Python scripting, basic web frameworks, data analysis, and using machine learning libraries. Seeking an AI Engineering or Backend Developer Internship.

SKILLS:
- Languages: Python, JavaScript, HTML, CSS, SQL
- Machine Learning: Scikit-learn, Pandas, NumPy
- Web Frameworks: Flask (Basic), HTML/CSS
- Tools: Git, GitHub, VS Code

PROJECTS:
1. Movie Recommendation System:
   - Built a Flask-based recommendation system using item-based collaborative filtering.
2. Data Analysis Dashboard:
   - Created a Streamlit application to visualize CSV datasets dynamically.
3. Automated Email Responder:
   - Used python-smtplib and basic NLP to categorize and respond to incoming emails.`;

const SAMPLE_JOB_DESCRIPTION = `Backend Engineer / AI Developer (Internship / Junior Role)
Company: NextGen Systems Inc.

ABOUT THE ROLE:
We are looking for a Junior Backend Engineer who is passionate about building production-ready web APIs and integrating artificial intelligence capabilities into modern workflows. You will help build our resume analytics platform.

REQUIRED SKILLS & EXPERIENCE:
- Hands-on experience with Python and FastAPI or Django.
- Experience with Relational Databases, specifically PostgreSQL, and ORM libraries (SQLAlchemy or SQLModel).
- Understanding of database migrations using Alembic.
- Familiarity with containerization using Docker and Docker Compose.
- Experience integrating OpenAI or Gemini GenAI models for NLP tasks.
- Knowledge of automated testing (Pytest) and CI/CD pipelines (GitHub Actions).
- Strong Git fundamentals and clean documentation.`;

export default function App() {
  // Navigation: "mentor" (default) or "playground"
  const [activeTab, setActiveTab] = useState<"mentor" | "playground">("mentor");

  // Mentor Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: `Hello Malik! I am your Personal AI Mentor and Senior AI Engineer. We are going to build a production-grade **AI Job Application Copilot** that will make your portfolio stand out to top engineering firms.

Before we write a single line of professional code, we need to know where we are starting from. This avoids redundant work and ensures we build on the right foundation.

STEP 0: Current Project Audit

WHY:
Before jumping into coding, we must audit your existing workspace to see if you have initialized the project folders, written any basic python files, or set up any local environment parameters. This serves as our Baseline Discovery Phase.

ACTION:
Please tell me: What work has been completed so far in your project? Have you created any directories? Have you installed any packages? Or are we starting from an absolute clean slate?

EXPECTED RESULT:
Tell me about your current local files (if any), database setup, or if we should start from scratch.

LEARNING:
You will learn how to approach a project scientifically as a Senior Developer by conducting a thorough audit of the project status before scaffolding any architecture.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [activeStepId, setActiveStepId] = useState("step0");
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Playground State
  const [resumeText, setResumeText] = useState("");
  const [jobDescText, setJobDescText] = useState("");
  const [targetCompany, setTargetCompany] = useState("NextGen Systems");
  const [targetRole, setTargetRole] = useState("Junior Backend Engineer");
  
  // Playground loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLetterGenerating, setIsLetterGenerating] = useState(false);
  const [isQuestionsGenerating, setIsQuestionsGenerating] = useState(false);
  const [isAnswerEvaluating, setIsAnswerEvaluating] = useState(false);

  // Playground results
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [coverLetterResult, setCoverLetterResult] = useState<string | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<any[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const loadSamplePlaygroundData = () => {
    setResumeText(SAMPLE_RESUME);
    setJobDescText(SAMPLE_JOB_DESCRIPTION);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Chat send to server
  const handleSendPrompt = async () => {
    if (!userInput.trim() || isSending) return;

    const userMsgText = userInput;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMessages = [...messages, { role: "user" as const, text: userMsgText, timestamp }];
    
    setMessages(newMessages);
    setUserInput("");
    setIsSending(true);

    try {
      // Analyze response to check if user successfully completed a step
      const cleanInput = userMsgText.toLowerCase().trim();
      if (cleanInput === "done" || cleanInput.includes("completed") || cleanInput.includes("success")) {
        // Find current step index and mark complete
        const currentIndex = ROADMAP_STEPS.findIndex((s) => s.id === activeStepId);
        if (currentIndex !== -1) {
          setCompletedStepIds((prev) => Array.from(new Set([...prev, activeStepId])));
          // Advance active step
          if (currentIndex + 1 < ROADMAP_STEPS.length) {
            setActiveStepId(ROADMAP_STEPS[currentIndex + 1].id);
          }
        }
      }

      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.map(m => ({ role: m.role, text: m.text })) }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response from AI Mentor.");
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `🚨 **Mentor Connection Alert**: I encountered an error connecting to the API server: \n\n\`${err.message}\`\n\nEnsure that your GEMINI_API_KEY is correctly set in **Settings > Secrets** in the AI Studio side navigation. Let's try again!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  // Playgound action: Analyze Compatibility
  const handleRunAnalysis = async () => {
    if (!resumeText.trim() || !jobDescText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const res = await fetch("/api/copilot/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeText, jobDescription: jobDescText }),
      });
      if (!res.ok) throw new Error("Analysis failed");
      const data = await res.json();
      setAnalysisResult(data);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Playground action: Generate Cover Letter
  const handleGenerateCoverLetter = async () => {
    if (!resumeText.trim() || !jobDescText.trim()) return;
    setIsLetterGenerating(true);
    setCoverLetterResult(null);
    try {
      const res = await fetch("/api/copilot/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resumeText,
          jobDescription: jobDescText,
          company: targetCompany,
          role: targetRole
        }),
      });
      if (!res.ok) throw new Error("Cover letter generation failed");
      const data = await res.json();
      setCoverLetterResult(data.coverLetter);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsLetterGenerating(false);
    }
  };

  // Playground action: Generate Interview Questions
  const handleGenerateQuestions = async () => {
    if (!resumeText.trim() || !jobDescText.trim()) return;
    setIsQuestionsGenerating(true);
    setInterviewQuestions([]);
    setSelectedQuestion(null);
    setEvaluationResult(null);
    setUserAnswer("");
    try {
      const res = await fetch("/api/copilot/interview-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeText, jobDescription: jobDescText }),
      });
      if (!res.ok) throw new Error("Questions generation failed");
      const data = await res.json();
      setInterviewQuestions(data.questions || []);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsQuestionsGenerating(false);
    }
  };

  // Playground action: Evaluate Interview Answer
  const handleEvaluateAnswer = async () => {
    if (!selectedQuestion || !userAnswer.trim()) return;
    setIsAnswerEvaluating(true);
    setEvaluationResult(null);
    try {
      const res = await fetch("/api/copilot/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: selectedQuestion.question,
          answer: userAnswer,
          resume: resumeText
        }),
      });
      if (!res.ok) throw new Error("Evaluation failed");
      const data = await res.json();
      setEvaluationResult(data);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsAnswerEvaluating(false);
    }
  };

  // Render mentor text with rich structured parsers
  const renderFormattedMentorMessage = (text: string) => {
    // We split by lines, check sections, and build styled container blocks
    const lines = text.split("\n");
    const blocks: ReactNode[] = [];
    
    let currentBlockType: string | null = null;
    let currentBlockContent: string[] = [];

    const flushBlock = (index: number) => {
      if (currentBlockContent.length === 0) return;
      const contentStr = currentBlockContent.join("\n").trim();
      
      if (currentBlockType === "WHY") {
        blocks.push(
          <div key={`why-${index}`} className="my-4 bg-indigo-950/40 border-l-4 border-indigo-500 rounded-r-lg p-4 font-sans text-sm text-slate-300">
            <div className="text-xs font-bold text-indigo-400 tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              WHY THIS STEP MATTERS:
            </div>
            <p className="leading-relaxed">{contentStr}</p>
          </div>
        );
      } else if (currentBlockType === "ACTION") {
        blocks.push(
          <div key={`action-${index}`} className="my-4 bg-emerald-950/30 border-l-4 border-emerald-500 rounded-r-lg p-4 font-sans text-sm text-slate-300">
            <div className="text-xs font-bold text-emerald-400 tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ACTION STEPS TO TAKE:
            </div>
            <p className="leading-relaxed whitespace-pre-wrap">{contentStr}</p>
          </div>
        );
      } else if (currentBlockType === "CODE") {
        // Strip out optional backticks
        const cleanCode = contentStr.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");
        blocks.push(
          <div key={`code-${index}`} className="my-4 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden font-mono text-xs">
            <div className="bg-slate-950 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between text-slate-400 font-sans">
              <span className="flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                PRODUCTION CODE SOLUTION
              </span>
              <button
                onClick={() => handleCopy(cleanCode, `code-${index}`)}
                className="hover:text-white flex items-center gap-1 text-[11px] bg-slate-800 px-2 py-0.5 rounded transition"
              >
                {copiedText === `code-${index}` ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy Code
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-emerald-300 max-h-[350px] leading-relaxed whitespace-pre scrollbar-thin">
              <code>{cleanCode}</code>
            </pre>
          </div>
        );
      } else if (currentBlockType === "COMMAND") {
        const cleanCommand = contentStr.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");
        blocks.push(
          <div key={`cmd-${index}`} className="my-3 bg-slate-950 border border-slate-800 rounded-lg overflow-hidden font-mono text-xs">
            <div className="bg-slate-900/60 px-4 py-1.5 flex items-center justify-between text-slate-500 font-sans text-[10px]">
              <span className="flex items-center gap-1">
                <Terminal className="w-3 h-3 text-emerald-400" /> TERMINAL SHELL
              </span>
              <button
                onClick={() => handleCopy(cleanCommand, `cmd-${index}`)}
                className="hover:text-slate-300 flex items-center gap-1"
              >
                {copiedText === `cmd-${index}` ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="p-3 text-slate-200 flex items-center gap-2">
              <span className="text-slate-600 select-none">$</span>
              <code className="text-emerald-400">{cleanCommand}</code>
            </div>
          </div>
        );
      } else if (currentBlockType === "EXPECTED RESULT") {
        blocks.push(
          <div key={`exp-${index}`} className="my-4 bg-amber-950/20 border-l-4 border-amber-500 rounded-r-lg p-4 font-sans text-sm text-slate-300">
            <div className="text-xs font-bold text-amber-400 tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              EXPECTED VERIFICATION OUTCOME:
            </div>
            <p className="leading-relaxed">{contentStr}</p>
          </div>
        );
      } else if (currentBlockType === "LEARNING") {
        blocks.push(
          <div key={`learn-${index}`} className="my-4 bg-purple-950/20 border-l-4 border-purple-500 rounded-r-lg p-4 font-sans text-sm text-slate-300">
            <div className="text-xs font-bold text-purple-400 tracking-wider uppercase mb-1 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-purple-400" />
              SENIOR ENGINEERING LEARNINGS:
            </div>
            <p className="leading-relaxed">{contentStr}</p>
          </div>
        );
      } else {
        // Standard block
        blocks.push(
          <p key={`p-${index}`} className="text-sm text-slate-300 leading-relaxed my-2 whitespace-pre-wrap">
            {contentStr}
          </p>
        );
      }
      
      currentBlockContent = [];
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      if (trimmed.startsWith("STEP ") && trimmed.includes(":")) {
        flushBlock(index);
        blocks.push(
          <div key={`step-head-${index}`} className="flex items-center gap-3 my-6">
            <div className="h-[1px] w-8 bg-indigo-500"></div>
            <h4 className="text-indigo-400 font-mono tracking-tight uppercase font-bold text-sm">
              {trimmed}
            </h4>
            <div className="flex-1 h-[1px] bg-slate-800"></div>
          </div>
        );
      } else if (trimmed === "WHY:") {
        flushBlock(index);
        currentBlockType = "WHY";
      } else if (trimmed === "ACTION:") {
        flushBlock(index);
        currentBlockType = "ACTION";
      } else if (trimmed === "CODE:") {
        flushBlock(index);
        currentBlockType = "CODE";
      } else if (trimmed === "COMMAND:") {
        flushBlock(index);
        currentBlockType = "COMMAND";
      } else if (trimmed === "EXPECTED RESULT:") {
        flushBlock(index);
        currentBlockType = "EXPECTED RESULT";
      } else if (trimmed === "LEARNING:") {
        flushBlock(index);
        currentBlockType = "LEARNING";
      } else {
        // Check if we are inside a section, but a code block or line starts
        // If it is another standard line
        if (currentBlockType === null) {
          // If a new paragraph starts with double space or empty line
          if (trimmed === "" && currentBlockContent.length > 0) {
            flushBlock(index);
          } else if (trimmed !== "") {
            currentBlockContent.push(line);
          }
        } else {
          // If we are in a block, empty line adds spacing, or continues
          if (trimmed === "" && currentBlockContent.length > 0) {
            // Check if we should flush or just keep adding
            // For code or action blocks, we preserve spacing
            if (["CODE", "ACTION"].includes(currentBlockType)) {
              currentBlockContent.push(line);
            } else {
              flushBlock(index);
              currentBlockType = null;
            }
          } else if (trimmed !== "") {
            currentBlockContent.push(line);
          }
        }
      }
    });

    // Flush any leftover
    flushBlock(lines.length);

    return <div className="space-y-1">{blocks}</div>;
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#0A0F1D] flex flex-col font-sans text-slate-300">
      
      {/* Header Navigation */}
      <header className="h-16 border-b border-slate-900 flex items-center justify-between px-6 bg-[#0B132B]/85 backdrop-blur-md shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-650 via-indigo-500 to-violet-500 rounded-xl flex items-center justify-center font-display font-extrabold text-white text-lg shadow-[0_4px_20px_rgba(79,70,229,0.25)]">
            A
          </div>
          <div>
            <h1 className="text-white font-display font-extrabold text-sm tracking-tight flex items-center gap-1.5">
              AI JOB COPILOT <span className="text-indigo-400 font-mono text-xs font-bold bg-indigo-950/60 border border-indigo-900 px-1.5 py-0.5 rounded-md">PRO PORTFOLIO</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400 mt-1 font-semibold font-mono">2026 Technical Career Mentor & Accelerator</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0D1527] border border-slate-800/80 rounded-xl p-1 shadow-inner">
          <button
            onClick={() => setActiveTab("mentor")}
            className={`px-4.5 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
              activeTab === "mentor"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Mentor Workspace
          </button>
          <button
            onClick={() => setActiveTab("playground")}
            className={`px-4.5 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
              activeTab === "playground"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Copilot Playground (Working Demo)
          </button>
        </div>

        {/* Mentor Project status info */}
        <div className="flex items-center gap-5">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[9px] font-bold text-slate-500 tracking-widest font-mono">PROJECT STAGE</span>
            <span className="text-xs font-extrabold text-indigo-400 font-display">
              STEP {ROADMAP_STEPS.findIndex(s => s.id === activeStepId)} OF {ROADMAP_STEPS.length - 1}
            </span>
            <div className="flex gap-1 mt-1.5">
              {ROADMAP_STEPS.map((step, idx) => {
                const isCompleted = completedStepIds.includes(step.id);
                const isActive = activeStepId === step.id;
                return (
                  <div
                    key={step.id}
                    className={`w-3.5 h-1 rounded-full transition-all duration-300 ${
                      isCompleted ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" : isActive ? "bg-indigo-500 animate-pulse" : "bg-slate-800"
                    }`}
                    title={`${step.stepNum} - ${step.title}`}
                  />
                );
              })}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl border border-slate-800 bg-[#0F172A] flex items-center justify-center shadow-md">
            <span className="text-xs font-extrabold text-indigo-300 font-mono">MS</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Persistent Roadmap Sidebar */}
        <aside className="w-72 border-r border-slate-900 bg-[#060A16] flex flex-col shrink-0 overflow-y-auto">
          <div className="p-5 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono">ROADMAP STRATEGY</h2>
              <span className="text-[10px] bg-indigo-950/60 border border-indigo-900 text-indigo-400 px-2 py-0.5 rounded-md font-mono font-bold shadow-sm">
                {completedStepIds.length}/{ROADMAP_STEPS.length} DONE
              </span>
            </div>
            
            <div className="space-y-1">
              {ROADMAP_STEPS.map((step) => {
                const isCompleted = completedStepIds.includes(step.id);
                const isActive = activeStepId === step.id;
                
                return (
                  <button
                    key={step.id}
                    onClick={() => {
                      // Click to highlight step instruction on Mentor if desired
                      setActiveStepId(step.id);
                      // Send custom audit query to Mentor if they click it
                      setUserInput(`Let's talk about Step ${step.stepNum}: ${step.title}`);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all duration-300 flex gap-3 cursor-pointer ${
                      isActive
                        ? "bg-[#111A34] border-indigo-500/60 shadow-[0_4px_12px_rgba(79,70,229,0.15)]"
                        : isCompleted
                        ? "bg-[#060A16] border-emerald-950/40 opacity-90 hover:bg-[#0D1527] hover:border-slate-800"
                        : "bg-[#060A16] border-transparent opacity-50 hover:opacity-85 hover:bg-[#0D1527] hover:border-slate-800/60"
                    }`}
                  >
                    <div
                      className={`w-5.5 h-5.5 rounded-lg border flex items-center justify-center text-[10px] font-bold font-mono shrink-0 mt-0.5 ${
                        isCompleted
                          ? "bg-emerald-950 text-emerald-400 border-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.25)]"
                          : isActive
                          ? "bg-indigo-950 text-indigo-400 border-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.25)]"
                          : "border-slate-800 text-slate-500"
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.stepNum}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold leading-tight truncate ${isActive || isCompleted ? "text-white" : "text-slate-400"}`}>
                        {step.title}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate leading-normal mt-1 font-mono">{step.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Quote / Advice section */}
          <div className="p-5 border-t border-slate-900 bg-[#0A0F1D] shrink-0">
            <div className="bg-[#0B132B]/60 rounded-xl p-4 border border-slate-800/80 shadow-md">
              <div className="flex items-center gap-1.5 mb-2">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">MENTOR ADVICE</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400 italic">
                "Focus on quality over speed. Every line of backend code, Docker block, or test file in your portfolio should be highly justifiable during an engineering interview."
              </p>
            </div>
          </div>
        </aside>

        {/* Tab Panels */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0F172A]">
          <AnimatePresence mode="wait">
            
            {/* PANEL 1: AI MENTOR CHAT */}
            {activeTab === "mentor" && (
              <motion.div
                key="mentor-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col min-h-0 bg-[#0A0F1D]"
              >
                {/* Active Step Information Header */}
                <div className="px-8 py-4 border-b border-slate-900 bg-[#0B132B]/50 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                    <div>
                      <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-widest">ACTIVE TRAINING TOPIC</span>
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-2 leading-none mt-1 font-display">
                        {ROADMAP_STEPS.find(s => s.id === activeStepId)?.title}
                        <span className="text-xs font-mono font-medium text-slate-500">
                          (Step {ROADMAP_STEPS.find(s => s.id === activeStepId)?.stepNum})
                        </span>
                      </h3>
                    </div>
                  </div>
                  
                  {/* Shortcut Hint */}
                  <div className="text-[11px] text-slate-400 bg-[#0D1527] border border-slate-800/80 rounded-xl px-3 py-1 font-mono">
                    💡 Tip: Type <span className="font-bold text-indigo-400">DONE</span> when you finish a step to proceed!
                  </div>
                </div>

                {/* Chat Message Scroll */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-thin">
                  {messages.map((msg, index) => {
                    const isMentor = msg.role === "model";
                    return (
                      <div key={index} className={`grid grid-cols-12 gap-4 ${isMentor ? "" : "justify-items-end"}`}>
                        {isMentor && (
                          <div className="col-span-1 flex justify-center">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-650 to-indigo-500 flex items-center justify-center font-display font-extrabold text-white text-sm shrink-0 shadow-md">
                              AI
                            </div>
                          </div>
                        )}
                        <div className={`${isMentor ? "col-span-11" : "col-span-12 md:col-span-9"}`}>
                          <div
                            className={`${
                              isMentor
                                ? "bg-[#0D1527]/70 border border-slate-800/80 rounded-2xl rounded-tl-none p-6 text-slate-300 shadow-lg shadow-black/5"
                                : "bg-gradient-to-r from-indigo-600 via-indigo-650 to-violet-600 text-white rounded-2xl rounded-tr-none p-5 shadow-lg shadow-indigo-950/20"
                            }`}
                          >
                            {isMentor ? (
                              renderFormattedMentorMessage(msg.text)
                            ) : (
                              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                            )}
                            <div className="mt-3 flex items-center justify-end border-t border-slate-800/40 pt-2">
                              <span className={`text-[10px] font-mono ${isMentor ? "text-slate-500" : "text-indigo-200"}`}>
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {isSending && (
                    <div className="grid grid-cols-12 gap-4">
                      <div className="col-span-1 flex justify-center">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-650 to-indigo-500 flex items-center justify-center font-display font-extrabold text-white text-sm shrink-0 shadow-md">
                          AI
                        </div>
                      </div>
                      <div className="col-span-11">
                        <div className="bg-[#0D1527]/70 border border-slate-800/80 rounded-2xl rounded-tl-none p-5 text-slate-400 flex items-center gap-3 shadow-lg">
                          <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                          <span className="text-xs font-mono tracking-tight text-slate-400">Mentor is reviewing your code structure and analyzing requirements...</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Future Preview Bento Grid */}
                <div className="px-8 py-3 bg-[#0A0F1D] border-t border-slate-900 shrink-0">
                  <div className="grid grid-cols-4 gap-3">
                    <div
                      className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition ${
                        completedStepIds.some(s => s.startsWith("step4") || s.startsWith("step5"))
                          ? "bg-emerald-950/20 border-emerald-500/40"
                          : "bg-[#0D1527] border-slate-850 opacity-60"
                      }`}
                    >
                      <Database className={`w-5 h-5 mb-1 ${completedStepIds.some(s => s.startsWith("step4")) ? "text-emerald-400" : "text-slate-600"}`} />
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Postgres DB</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        {completedStepIds.some(s => s.startsWith("step4")) ? "Online / Integrated" : "Step 4 Goal"}
                      </span>
                    </div>

                    <div
                      className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition ${
                        completedStepIds.some(s => s.startsWith("step2") || s.startsWith("step7"))
                          ? "bg-emerald-950/20 border-emerald-500/40"
                          : "bg-[#0D1527] border-slate-850 opacity-60"
                      }`}
                    >
                      <Cpu className={`w-5 h-5 mb-1 ${completedStepIds.some(s => s.startsWith("step2")) ? "text-emerald-400" : "text-slate-600"}`} />
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">FastAPI Engine</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        {completedStepIds.some(s => s.startsWith("step2")) ? "Boilerplate Ready" : "Step 2 Goal"}
                      </span>
                    </div>

                    <div
                      className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition ${
                        completedStepIds.some(s => s.startsWith("step3"))
                          ? "bg-emerald-950/20 border-emerald-500/40"
                          : "bg-[#0D1527] border-slate-850 opacity-60"
                      }`}
                    >
                      <Layers className={`w-5 h-5 mb-1 ${completedStepIds.some(s => s.startsWith("step3")) ? "text-emerald-400" : "text-slate-600"}`} />
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Docker Dev</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        {completedStepIds.some(s => s.startsWith("step3")) ? "Containerized" : "Step 3 Goal"}
                      </span>
                    </div>

                    <div
                      className={`p-3 border rounded-xl flex flex-col items-center justify-center text-center transition ${
                        completedStepIds.some(s => s.startsWith("step11"))
                          ? "bg-emerald-950/20 border-emerald-500/40"
                          : "bg-[#0D1527] border-slate-850 opacity-60"
                      }`}
                    >
                      <Activity className={`w-5 h-5 mb-1 ${completedStepIds.some(s => s.startsWith("step11")) ? "text-emerald-400" : "text-slate-600"}`} />
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pytest Suites</span>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        {completedStepIds.some(s => s.startsWith("step11")) ? "Passing 100%" : "Step 11 Goal"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Prompt Input Box */}
                <div className="p-6 bg-[#060A16] border-t border-slate-900 shrink-0">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendPrompt();
                    }}
                    className="flex items-center gap-4 bg-[#0D1527] border border-slate-800 rounded-xl p-3.5 focus-within:border-indigo-500/40 focus-within:shadow-[0_0_12px_rgba(79,70,229,0.1)] transition-all duration-300"
                  >
                    <div className="w-6 h-6 flex items-center justify-center shrink-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    </div>
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      disabled={isSending}
                      className="bg-transparent flex-1 outline-none text-white text-sm placeholder:text-slate-600 disabled:opacity-50"
                      placeholder="Describe your progress here... (e.g., 'I have created the folder structure and setup requirements.txt')"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !userInput.trim()}
                      className="px-4.5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-xs font-bold rounded-lg uppercase tracking-wider hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-40 transition-all duration-300 flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer"
                    >
                      <span>Send Status</span>
                      <Send className="w-3 h-3" />
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {/* PANEL 2: COPILOT PLAYGROUND DEMO */}
            {activeTab === "playground" && (
              <motion.div
                key="playground-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col min-h-0 overflow-y-auto p-8 space-y-8 scrollbar-thin bg-[#0A0F1D]"
              >
                
                {/* Intro banner */}
                <div className="bg-[#0B132B]/50 border border-slate-800/80 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest">COPILOT INTERACTIVE PLAYGROUND</span>
                    <h2 className="text-xl font-extrabold text-white font-display">Directly Test the Resume Copilot Features</h2>
                    <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                      This represents the final functional vision of your BS AI portfolio project. It uses server-side Gemini logic to analyze ATS metrics, match skills, write tailored cover letters, and run mock technical interviews.
                    </p>
                  </div>
                  <button
                    onClick={loadSamplePlaygroundData}
                    className="bg-[#111A34] border border-indigo-700/80 hover:bg-indigo-950 text-indigo-300 font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-350 shrink-0 flex items-center gap-1.5 cursor-pointer hover:shadow-lg hover:shadow-indigo-500/5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                    Load Malik's Sample Data
                  </button>
                </div>

                {/* Row 1: Dual Input Blocks */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Left Block: Resume Content */}
                  <div className="bg-[#0D1527] border border-slate-800/80 rounded-2xl p-5 flex flex-col h-[280px] shadow-lg shadow-black/5">
                    <div className="flex items-center gap-2 text-white mb-3 shrink-0">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold uppercase tracking-wider font-mono">Resume Text Extraction</span>
                    </div>
                    <textarea
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste resume text or copy the sample data above..."
                      className="bg-[#060A16] border border-slate-800/80 rounded-xl p-3.5 text-xs text-slate-300 outline-none resize-none flex-1 font-mono focus:border-indigo-500/40 focus:shadow-[0_0_10px_rgba(79,70,229,0.05)] leading-relaxed scrollbar-thin transition-all duration-300"
                    />
                  </div>

                  {/* Right Block: Job Description */}
                  <div className="bg-[#0D1527] border border-slate-800/80 rounded-2xl p-5 flex flex-col h-[280px] shadow-lg shadow-black/5">
                    <div className="flex items-center gap-2 text-white mb-3 shrink-0">
                      <FileCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold uppercase tracking-wider font-mono">Target Job Description</span>
                    </div>
                    <textarea
                      value={jobDescText}
                      onChange={(e) => setJobDescText(e.target.value)}
                      placeholder="Paste corporate job description..."
                      className="bg-[#060A16] border border-slate-800/80 rounded-xl p-3.5 text-xs text-slate-300 outline-none resize-none flex-1 font-mono focus:border-indigo-500/40 focus:shadow-[0_0_10px_rgba(79,70,229,0.05)] leading-relaxed scrollbar-thin transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Feature Actions Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={handleRunAnalysis}
                    disabled={isAnalyzing || !resumeText || !jobDescText}
                    className="p-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all duration-300 disabled:opacity-40 flex flex-col items-center justify-center gap-2 shadow-lg shadow-indigo-500/10 cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="font-mono">Analyzing Resume Compatibility...</span>
                      </>
                    ) : (
                      <>
                        <Activity className="w-5 h-5 shadow-sm" />
                        <span>Run ATS & Skill Gap Audit</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleGenerateCoverLetter}
                    disabled={isLetterGenerating || !resumeText || !jobDescText}
                    className="p-4 bg-[#111A34] hover:bg-[#162244] border border-indigo-700/80 text-indigo-300 font-bold text-xs rounded-xl uppercase tracking-wider transition-all duration-300 disabled:opacity-40 flex flex-col items-center justify-center gap-2 cursor-pointer hover:shadow-lg hover:shadow-indigo-500/5"
                  >
                    {isLetterGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
                        <span className="font-mono">Drafting Personalized Letter...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-5 h-5" />
                        <span>Generate Tailored Cover Letter</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleGenerateQuestions}
                    disabled={isQuestionsGenerating || !resumeText || !jobDescText}
                    className="p-4 bg-[#0F172A] hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl uppercase tracking-wider transition-all duration-300 disabled:opacity-40 flex flex-col items-center justify-center gap-2 cursor-pointer hover:shadow-lg hover:shadow-slate-500/5"
                  >
                    {isQuestionsGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                        <span className="font-mono">Preparing Interview Questions...</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="w-5 h-5" />
                        <span>Prepare Mock Technical Prep</span>
                      </>
                    )}
                  </button>
                </div>

                {/* SECTION: ATS ANALYSIS RESULTS */}
                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-b from-[#0F172A] to-[#0A0F1D] border-t-2 border-t-indigo-500/40 border-x border-b border-slate-800/80 rounded-2xl p-6 space-y-6 shadow-xl shadow-indigo-950/5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
                      <h3 className="text-base font-extrabold text-white font-display flex items-center gap-2.5">
                        <Award className="w-5.5 h-5.5 text-indigo-400 shadow-sm" />
                        Resume Compatibility & ATS Diagnostics Report
                      </h3>
                      <span className="text-[10px] bg-indigo-950/60 text-indigo-300 border border-indigo-900 px-2.5 py-0.5 rounded-md font-mono font-bold shadow-sm">
                        GEMINI ENGINE AUDIT PASS
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Score gauge visual */}
                      <div className="flex flex-col items-center justify-center border-r border-slate-800/80 py-4">
                        <div className="relative flex items-center justify-center">
                          {/* Outer circle */}
                          <svg className="w-28 h-28 transform -rotate-90">
                            <circle cx="56" cy="56" r="48" stroke="#1E293B" strokeWidth="8" fill="transparent" />
                            <circle
                              cx="56"
                              cy="56"
                              r="48"
                              stroke="#4F46E5"
                              strokeWidth="8"
                              fill="transparent"
                              strokeDasharray={2 * Math.PI * 48}
                              strokeDashoffset={2 * Math.PI * 48 * (1 - analysisResult.atsScore / 100)}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute text-center">
                            <span className="text-3xl font-extrabold text-white">{analysisResult.atsScore}%</span>
                            <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">ATS MATCH</p>
                          </div>
                        </div>
                        <div className="mt-4 text-center">
                          <span className="text-xs text-slate-400 font-medium">
                            {analysisResult.atsScore >= 75
                              ? "Excellent compatibility!"
                              : analysisResult.atsScore >= 50
                              ? "Fair match, skills gaps identified."
                              : "High risk of ATS filtering. Re-alignment recommended."}
                          </span>
                        </div>
                      </div>

                      {/* Keywords & skills matches */}
                      <div className="space-y-4 col-span-2">
                        <div>
                          <p className="text-xs font-bold uppercase text-emerald-400 mb-1.5">Matched Keywords ({analysisResult.matchedKeywords?.length || 0})</p>
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.matchedKeywords?.map((kw: string, i: number) => (
                              <span key={i} className="text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 px-2 py-0.5 rounded-full font-mono">
                                {kw}
                              </span>
                            )) || <span className="text-xs text-slate-500">None detected.</span>}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase text-rose-400 mb-1.5">Missing JD Keywords ({analysisResult.missingKeywords?.length || 0})</p>
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.missingKeywords?.map((kw: string, i: number) => (
                              <span key={i} className="text-[10px] bg-rose-950/40 text-rose-400 border border-rose-900/40 px-2 py-0.5 rounded-full font-mono">
                                {kw}
                              </span>
                            )) || <span className="text-xs text-slate-500">None detected.</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Skill Gaps identified */}
                    <div className="border-t border-slate-800 pt-5">
                      <p className="text-xs font-bold uppercase text-indigo-400 mb-2">Identified Architectural & Competency Skill Gaps</p>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                        {analysisResult.skillGaps?.map((gap: string, idx: number) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0"></span>
                            <span>{gap}</span>
                          </li>
                        )) || <li>No major competency gaps detected.</li>}
                      </ul>
                    </div>

                    {/* Study Learning Roadmap */}
                    <div className="border-t border-slate-800 pt-5 space-y-3">
                      <p className="text-xs font-bold uppercase text-amber-400">Personalized Learning Roadmap to Close Gaps</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {analysisResult.roadmap?.map((item: any, idx: number) => (
                          <div key={idx} className="bg-[#060A16] border border-slate-800/85 hover:border-indigo-500/30 rounded-xl p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-white font-display tracking-tight">{item.topic}</span>
                                <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-950/40 px-2 py-0.5 border border-indigo-900/40 rounded-md">{item.duration}</span>
                              </div>
                              <p className="text-[11px] text-slate-400 leading-relaxed mb-4">{item.description}</p>
                            </div>
                            <div className="border-t border-slate-900 pt-3 space-y-1.5">
                              <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-widest block">SUGGESTED RESOURCES</span>
                              {item.resources?.map((resStr: string, rIdx: number) => (
                                <div key={rIdx} className="text-[10px] text-slate-300 flex items-center gap-1.5">
                                  <ExternalLink className="w-3 h-3 text-indigo-400 shrink-0" />
                                  <span className="truncate hover:text-white transition duration-200">{resStr}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )) || <p className="text-xs text-slate-500 font-mono">No roadmap needed.</p>}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SECTION: COVER LETTER RESULTS */}
                {coverLetterResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-b from-[#0F172A] to-[#0A0F1D] border-t-2 border-t-indigo-500/40 border-x border-b border-slate-800/80 rounded-2xl p-6 space-y-4 shadow-xl shadow-indigo-950/5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
                      <div>
                        <h3 className="text-base font-extrabold text-white font-display flex items-center gap-2.5">
                          <FileText className="w-5.5 h-5.5 text-indigo-400 shadow-sm" />
                          Tailored Pitch Cover Letter
                        </h3>
                        <p className="text-[10px] text-slate-400 font-mono font-bold mt-1 uppercase tracking-wider">GENERATED FOR APPLICATION TO {targetCompany.toUpperCase()} AS {targetRole.toUpperCase()}</p>
                      </div>
                      <button
                        onClick={() => handleCopy(coverLetterResult, "cover-letter-copy")}
                        className="text-xs bg-indigo-950 border border-indigo-900 hover:bg-indigo-900 text-white font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-md hover:shadow-indigo-500/5"
                      >
                        {copiedText === "cover-letter-copy" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy Letter
                          </>
                        )}
                      </button>
                    </div>

                    <div className="bg-[#060A16] border border-slate-850 rounded-xl p-6 font-serif text-slate-300 text-sm leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto scrollbar-thin">
                      {coverLetterResult}
                    </div>
                  </motion.div>
                )}

                {/* SECTION: INTERVIEW QUESTIONS RESULTS */}
                {interviewQuestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-b from-[#0F172A] to-[#0A0F1D] border-t-2 border-t-indigo-500/40 border-x border-b border-slate-800/80 rounded-2xl p-6 space-y-6 shadow-xl shadow-indigo-950/5"
                  >
                    <div className="border-b border-slate-800/60 pb-4">
                      <h3 className="text-base font-extrabold text-white font-display flex items-center gap-2.5">
                        <HelpCircle className="w-5.5 h-5.5 text-indigo-400 shadow-sm" />
                        AI-Generated Mock Prep Technical Questions
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono font-bold mt-1 uppercase tracking-wider">SELECT A QUESTION TO TEST YOUR ANSWER & GET CONSTRUCTIVE FEEDBACK</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Questions selection checklist */}
                      <div className="lg:col-span-5 space-y-2.5">
                        {interviewQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSelectedQuestion(q);
                              setEvaluationResult(null);
                              setUserAnswer("");
                            }}
                            className={`w-full text-left p-3.5 rounded-xl border text-xs leading-relaxed transition ${
                              selectedQuestion?.question === q.question
                                ? "bg-indigo-950/30 border-indigo-500 text-white"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                                q.type === "technical" ? "bg-indigo-900/50 text-indigo-400" : "bg-teal-900/50 text-teal-400"
                              }`}>
                                {q.type}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">Question {idx + 1}</span>
                            </div>
                            <p className="font-semibold line-clamp-2">{q.question}</p>
                          </button>
                        ))}
                      </div>

                      {/* Active simulation pane */}
                      <div className="lg:col-span-7 bg-[#060A16] border border-slate-800/80 rounded-xl p-5 flex flex-col justify-between min-h-[300px] shadow-inner">
                        {selectedQuestion ? (
                          <div className="space-y-4 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="border-b border-slate-900 pb-2 mb-3">
                                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest">ACTIVE PREP QUESTION</span>
                                <h4 className="text-sm font-extrabold text-white leading-relaxed mt-1.5 font-display">{selectedQuestion.question}</h4>
                              </div>
                              <div className="bg-[#0D1527]/75 border border-slate-800/60 rounded-xl p-4 text-xs text-slate-300 leading-relaxed mb-4">
                                <span className="font-mono font-bold text-indigo-400 block mb-1 uppercase tracking-widest text-[9px]">Mentor Hint</span>
                                <p className="italic text-slate-400">"{selectedQuestion.prepHint}"</p>
                              </div>
                              <textarea
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                                placeholder="Type your model professional response here... (e.g. explain python scripts, ORM query strategies, or STAR framework examples)"
                                className="w-full bg-[#0D1527] border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 outline-none resize-none h-28 focus:border-indigo-500/40 focus:shadow-[0_0_10px_rgba(79,70,229,0.05)] leading-relaxed scrollbar-thin transition-all duration-300"
                              />
                            </div>
                            <div className="flex items-center justify-between border-t border-slate-900 pt-4 mt-4 shrink-0">
                              <span className="text-[10px] text-slate-500 font-mono">Type thoroughly, then request evaluation.</span>
                              <button
                                onClick={handleEvaluateAnswer}
                                disabled={isAnswerEvaluating || !userAnswer.trim()}
                                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider transition-all duration-300 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer shadow-md"
                              >
                                {isAnswerEvaluating ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Grading Response...</span>
                                  </>
                                ) : (
                                  <>
                                    <Award className="w-3.5 h-3.5" />
                                    <span>Evaluate Answer</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                            <HelpCircle className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
                            <h4 className="text-sm font-bold text-slate-400">No Question Selected</h4>
                            <p className="text-xs text-slate-500 max-w-sm mt-1">Select one of the AI generated mock technical or behavioral interview questions on the left to start your interactive prep.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SECTION: EVALUATION DISPLAY */}
                    {evaluationResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#050913] border border-indigo-950/80 rounded-xl p-5 space-y-4 shadow-xl"
                      >
                        <div className="flex items-center justify-between border-b border-slate-900/80 pb-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono bg-indigo-950 text-indigo-400 border border-indigo-900/60 px-2 py-0.5 rounded-md uppercase font-bold tracking-widest shadow-sm">GRADED REPORT</span>
                            <h4 className="text-xs font-bold text-white font-display">Interactive Performance Feedback</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-medium">Evaluation rating:</span>
                            <span className="text-sm font-black text-indigo-400 bg-[#0D1527] px-3 py-1 rounded-lg font-mono border border-indigo-950 shadow-inner">
                              {evaluationResult.score}/100
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-2 bg-[#0D1527]/50 p-4 rounded-xl border border-slate-850">
                            <span className="text-[10px] font-mono font-bold uppercase text-amber-400 tracking-widest block">CONSTRUCTIVE REVIEWS</span>
                            <p className="text-slate-300 leading-relaxed">{evaluationResult.feedback}</p>
                          </div>
                          
                          <div className="space-y-2 bg-[#0D1527]/50 p-4 rounded-xl border border-slate-850">
                            <span className="text-[10px] font-mono font-bold uppercase text-emerald-400 tracking-widest block">SUGGESTED BETTER PHRASING</span>
                            <p className="text-slate-300 leading-relaxed font-serif italic">"{evaluationResult.betterPhrasing}"</p>
                          </div>
                        </div>

                        <div className="border-t border-slate-900 pt-4 space-y-2">
                          <span className="text-[10px] font-mono font-bold uppercase text-indigo-400 tracking-widest block">EXEMPLARY MODEL STELLAR RESPONSE</span>
                          <div className="bg-[#0D1527] p-4.5 rounded-xl border border-slate-850 font-serif text-slate-300 text-sm leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto scrollbar-thin">
                            {evaluationResult.stellarResponse}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
