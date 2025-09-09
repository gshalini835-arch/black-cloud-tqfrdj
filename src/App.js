import React, { useState, useEffect } from "react";
import { Brain, Sparkles, HelpCircle, BarChart } from "lucide-react";
import { ResponsiveContainer, BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

// ------------------------
// Minimal UI components inline
// ------------------------
export function Button({ children, variant = "default", size = "md", className = "", ...props }) {
  const base = "inline-flex items-center justify-center font-medium transition rounded-xl";
  const variants = {
    default: "bg-black text-white hover:bg-slate-800",
    secondary: "bg-slate-100 text-slate-800 hover:bg-slate-200",
    ghost: "bg-transparent hover:bg-slate-100",
  };
  const sizes = { md: "px-4 py-2 text-sm", icon: "p-2" };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>
  );
}

export function Card({ children, className = "" }) { return <div className={`bg-white shadow-sm rounded-2xl ${className}`}>{children}</div>; }
export function CardHeader({ children, className = "" }) { return <div className={`p-4 border-b ${className}`}>{children}</div>; }
export function CardTitle({ children, className = "" }) { return <h2 className={`font-semibold ${className}`}>{children}</h2>; }
export function CardContent({ children, className = "" }) { return <div className={`p-4 ${className}`}>{children}</div>; }

export function Switch({ checked, onCheckedChange }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onCheckedChange(e.target.checked)} />
      <div className={`w-10 h-5 rounded-full transition ${checked ? "bg-black" : "bg-slate-300"}`}></div>
      <div className={`absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition ${checked ? "translate-x-5" : ""}`}></div>
    </label>
  );
}

// ------------------------
// Helper utilities
// ------------------------
const Section = ({ title, icon: Icon, children, right }) => (
  <Card className="rounded-2xl shadow-sm border border-slate-200">
    <CardHeader className="flex flex-row items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5" />}
        <CardTitle className="text-xl">{title}</CardTitle>
      </div>
      {right}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

// ------------------------
// Sample knowledge items
// ------------------------
const DAILY_BRIEF = [
  { title: "Big Picture: Read Widely, Think Clearly", points: ["Skim a front-page summary (national + international).", "Read one long-form analysis (economy, tech, or geopolitics).", "Capture one insight in your own words."], action: "In the 'Journal' tab, write a 3-sentence summary in plain language." },
  { title: "Micro Skill: Fermi Estimation", points: ["Break a question into factors.", "Use round numbers and reasonable bounds.", "State assumptions explicitly."], action: "Try estimating: How many buses operate in your city each day?" },
  { title: "Awareness Habit: Mindful Check-ins", points: ["Every 3 hours, ask: What am I doing? Why?", "Name your current emotion in one word.", "Pick the smallest next step that matters."], action: "Toggle the Focus Timer and do a 25-minute deep work sprint." },
];

// ------------------------
// UPSC Quiz Module with Random Daily Qs
// ------------------------
const UPSC_QUESTIONS_POOL = [
  { q: "Which of the following is NOT a Directive Principle of State Policy (DPSP)?", options: ["Promotion of international peace and security", "Equal pay for equal work", "Freedom of speech and expression", "Organization of village panchayats"], answer: 2 },
  { q: "Which of the following taxes is levied by the Union but collected and appropriated by the States?", options: ["Excise duty on medicinal preparations", "Stamp duty", "Service tax", "Customs duty"], answer: 1 },
  { q: "The term ‘Stagflation’ refers to:", options: ["Inflation with growth", "Deflation with growth", "Inflation with stagnation", "Recession with deflation"], answer: 2 },
  { q: "Which article of the Indian Constitution deals with ‘Abolition of Untouchability’?", options: ["Article 14", "Article 17", "Article 19", "Article 21"], answer: 1 },
  { q: "India is NOT a member of which of the following?", options: ["G20", "Shanghai Cooperation Organisation", "OECD", "BRICS"], answer: 2 },
];

function UPSCQuiz({ onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Pick random 3 questions daily
  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const saved = localStorage.getItem("quiz-" + todayKey);
    if (saved) {
      setQuestions(JSON.parse(saved));
    } else {
      const shuffled = [...UPSC_QUESTIONS_POOL].sort(() => 0.5 - Math.random());
      const selectedQs = shuffled.slice(0, 3);
      setQuestions(selectedQs);
      localStorage.setItem("quiz-" + todayKey, JSON.stringify(selectedQs));
    }
  }, []);

  if (!questions.length) return <p>Loading quiz...</p>;
  const question = questions[current];

  function handleSubmit() {
    if (selected === question.answer) setScore(score + 1);
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setFinished(true);
      const todayKey = new Date().toISOString().slice(0, 10);
      const progress = JSON.parse(localStorage.getItem("quiz-progress") || "[]");
      progress.push({ date: todayKey, score: score + (selected === question.answer ? 1 : 0), total: questions.length });
      localStorage.setItem("quiz-progress", JSON.stringify(progress));
      if (onComplete) onComplete();
    }
  }

  return (
    <Section title="UPSC Quiz" icon={HelpCircle}>
      {!finished ? (
        <div>
          <p className="mb-4 font-medium">Q{current + 1}. {question.q}</p>
          <ul className="space-y-2">
            {question.options.map((opt, i) => (
              <li key={i}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="quiz" checked={selected === i} onChange={() => setSelected(i)} />
                  {opt}
                </label>
              </li>
            ))}
          </ul>
          <Button className="mt-4" onClick={handleSubmit} disabled={selected === null}>Next</Button>
        </div>
      ) : (
        <p className="font-semibold">Quiz Finished! Your score: {score}/{questions.length}</p>
      )}
    </Section>
  );
}

// ------------------------
// Progress Tracker with Bar Chart
// ------------------------
function ProgressTracker() {
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("quiz-progress") || "[]");
    setProgress(saved);
  }, []);

  if (!progress.length) return <p className="text-slate-600">No progress yet. Complete quizzes to see your stats.</p>;

  const totalAttempts = progress.length;
  const avgScore = (progress.reduce((sum, p) => sum + p.score, 0) / progress.reduce((sum, p) => sum + p.total, 0) * 100).toFixed(1);

  const chartData = progress.map(p => ({ date: p.date, accuracy: (p.score / p.total) * 100 }));

  return (
    <Section title="Progress Tracker" icon={BarChart}>
      <p className="mb-2">Total quizzes completed: <strong>{totalAttempts}</strong></p>
      <p className="mb-4">Average accuracy: <strong>{avgScore}%</strong></p>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ReBarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="accuracy" fill="#0f172a" radius={[6, 6, 0, 0]} />
          </ReBarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}

// ------------------------
// Main App
// ------------------------
export default function App() {
  const [upscMode, setUpscMode] = useState(true);
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">
        <Section title="MindForge" icon={Brain} right={<Switch checked={upscMode} onCheckedChange={setUpscMode} />}> 
          <p className="text-slate-600">Your daily app for intelligence and awareness {upscMode ? "(UPSC Mode On)" : ""}.</p>
        </Section>

        {DAILY_BRIEF.map((item, i) => (
          <Section key={i} title={item.title} icon={Sparkles}>
            <ul className="list-disc pl-6 space-y-1">
              {item.points.map((p, j) => (<li key={j}>{p}</li>))}
            </ul>
            <p className="mt-2 text-slate-600"><strong>Action:</strong> {item.action}</p>
          </Section>
        ))}

        {upscMode && (
          <>
            <UPSCQuiz onComplete={() => setRefresh(r => r + 1)} />
            <ProgressTracker key={refresh} />
          </>
        )}
      </div>
    </div>
  );
}