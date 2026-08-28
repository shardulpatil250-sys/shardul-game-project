import { useState, useEffect, useRef, useCallback } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen = 'home' | 'quiz' | 'result' | 'review'
type AnswerState = 'idle' | 'selected' | 'correct' | 'wrong'

interface Question {
  id: number
  text: string
  options: string[]
  correct: number
  explanation: string
  topic: string
}

interface UserAnswer {
  questionId: number
  selected: number | null
  isCorrect: boolean
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const QUESTIONS: Question[] = [
  {
    id: 1,
    text: 'What does HTML stand for?',
    options: ['Hyper Trainer Marking Language', 'Hyper Text Markup Language', 'Hyper Text Marketing Language', 'High Text Markup Language'],
    correct: 1,
    explanation: 'HTML stands for Hyper Text Markup Language. It is the standard markup language for creating Web pages.',
    topic: 'HTML',
  },
  {
    id: 2,
    text: 'Which HTML tag creates a hyperlink?',
    options: ['<link>', '<href>', '<a>', '<url>'],
    correct: 2,
    explanation: 'The <a> (anchor) tag is used to create hyperlinks in HTML. The href attribute specifies the URL of the page the link goes to.',
    topic: 'HTML',
  },
  {
    id: 3,
    text: 'Which CSS property changes text color?',
    options: ['font-color', 'text-color', 'foreground', 'color'],
    correct: 3,
    explanation: 'The CSS "color" property is used to set the color of text. It accepts color names, hex values, RGB, and other formats.',
    topic: 'CSS',
  },
  {
    id: 4,
    text: 'Which symbol is used for single-line comments in JavaScript?',
    options: ['#', '/* */', '//', '--'],
    correct: 2,
    explanation: 'In JavaScript, "//" is used for single-line comments. Everything after "//" on that line is ignored by the interpreter.',
    topic: 'JavaScript',
  },
  {
    id: 5,
    text: 'Which keyword declares a variable in modern JavaScript?',
    options: ['var', 'let', 'dim', 'define'],
    correct: 1,
    explanation: '"let" is the modern way to declare block-scoped variables in JavaScript (ES6+). Unlike "var", it has block scope and is not hoisted.',
    topic: 'JavaScript',
  },
  {
    id: 6,
    text: 'Which language is used to style web pages?',
    options: ['HTML', 'JavaScript', 'Python', 'CSS'],
    correct: 3,
    explanation: 'CSS (Cascading Style Sheets) is the language used to describe the presentation and styling of HTML documents.',
    topic: 'Web Dev',
  },
  {
    id: 7,
    text: 'Which brackets represent a Python list?',
    options: ['{ }', '( )', '< >', '[ ]'],
    correct: 3,
    explanation: 'Python lists are created using square brackets [ ]. They are ordered, mutable collections that can hold items of different types.',
    topic: 'Python',
  },
  {
    id: 8,
    text: 'Which SQL command retrieves data?',
    options: ['GET', 'FETCH', 'SELECT', 'RETRIEVE'],
    correct: 2,
    explanation: 'SELECT is the SQL command used to retrieve data from a database. It is used with FROM to specify which table to query.',
    topic: 'SQL',
  },
  {
    id: 9,
    text: 'What is Git mainly used for?',
    options: ['Deployment', 'Database management', 'Version Control', 'File transfer'],
    correct: 2,
    explanation: 'Git is a distributed version control system used to track changes in source code during software development.',
    topic: 'Git',
  },
  {
    id: 10,
    text: 'Which company originally developed Java?',
    options: ['Microsoft', 'Apple', 'Oracle', 'Sun Microsystems'],
    correct: 3,
    explanation: 'Java was originally developed by Sun Microsystems and released in 1995. Oracle later acquired Sun Microsystems in 2010.',
    topic: 'Java',
  },
]

const OPTION_LABELS = ['A', 'B', 'C', 'D']

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getPerformanceBadge(pct: number): { label: string; color: string; emoji: string } {
  if (pct === 100) return { label: 'Perfect Score!', color: '#f59e0b', emoji: '🏆' }
  if (pct >= 80) return { label: 'Advanced Developer', color: '#6366f1', emoji: '⚡' }
  if (pct >= 60) return { label: 'Intermediate Coder', color: '#06b6d4', emoji: '💻' }
  if (pct >= 40) return { label: 'Beginner Developer', color: '#22c55e', emoji: '🌱' }
  return { label: 'Keep Practicing!', color: '#ef4444', emoji: '📚' }
}

// ─── Background Blobs ─────────────────────────────────────────────────────────
function Background() {
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <div className="blob" style={{ width: 500, height: 500, background: 'rgba(99,102,241,0.12)', top: '-100px', left: '-100px', animationDelay: '0s' }} />
      <div className="blob" style={{ width: 400, height: 400, background: 'rgba(139,92,246,0.10)', top: '40%', right: '-80px', animationDelay: '2s', animationDuration: '10s' }} />
      <div className="blob" style={{ width: 300, height: 300, background: 'rgba(6,182,212,0.08)', bottom: '-60px', left: '30%', animationDelay: '4s', animationDuration: '12s' }} />
      <div className="blob" style={{ width: 200, height: 200, background: 'rgba(99,102,241,0.08)', top: '20%', left: '50%', animationDelay: '1s', animationDuration: '7s' }} />
    </div>
  )
}

// ─── Floating Code Snippets ───────────────────────────────────────────────────
function FloatingCode() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div className="code-snippet fade-in-up" style={{ position: 'absolute', top: '15%', right: '5%', opacity: 0.5, animationDelay: '0.2s', transform: 'rotate(2deg)' }}>
        {`function quiz() {\n  return "Master Code";\n}`}
      </div>
      <div className="code-snippet fade-in-up" style={{ position: 'absolute', bottom: '20%', left: '3%', opacity: 0.4, animationDelay: '0.6s', transform: 'rotate(-1.5deg)' }}>
        {`const score = 90;\nconsole.log(score);`}
      </div>
      <div className="code-snippet fade-in-up" style={{ position: 'absolute', top: '55%', right: '8%', opacity: 0.35, animationDelay: '1s', transform: 'rotate(1deg)' }}>
        {`SELECT * FROM\n  knowledge\nWHERE skill > 9;`}
      </div>
    </div>
  )
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
function Nav({ screen, onNav, darkMode, onToggleDark }: {
  screen: Screen
  onNav: (s: Screen) => void
  darkMode: boolean
  onToggleDark: () => void
}) {
  return (
    <nav className="glass-nav" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => onNav('home')}>
        <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em', color: 'white' }}>
          CodeQuiz <span className="gradient-text">Pro</span>
        </span>
      </div>

      {screen === 'home' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }} className="hide-mobile">
          {['Home', 'About', 'Leaderboard', 'Contact'].map(l => (
            <span key={l} className="nav-link">{l}</span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {/* Dark mode toggle */}
        <button onClick={onToggleDark} className="toggle" style={{ flexShrink: 0 }} title="Toggle dark mode">
          <div className="toggle-thumb" />
        </button>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>
          {darkMode ? '🌙' : '☀️'}
        </span>
        {screen !== 'home' && (
          <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: 13 }} onClick={() => onNav('home')}>
            Exit
          </button>
        )}
      </div>
    </nav>
  )
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ onStart }: { onStart: () => void }) {
  const features = [
    { icon: '⚡', title: 'Fast & Interactive', desc: 'Real-time feedback with instant answer validation and smooth animations.' },
    { icon: '🧠', title: 'Programming Questions', desc: 'Curated questions spanning HTML, CSS, JS, Python, SQL, and more.' },
    { icon: '📊', title: 'Live Score Tracking', desc: 'Track your progress in real time with a detailed score dashboard.' },
    { icon: '🎨', title: 'Beautiful UI', desc: 'Premium glassmorphism design with gradient accents and dark theme.' },
    { icon: '📱', title: 'Responsive Design', desc: 'Perfectly optimized for desktop, tablet, and mobile devices.' },
    { icon: '🔍', title: 'Review Answers', desc: 'Detailed explanations for every question after quiz completion.' },
  ]

  const stats = [
    { value: '10', label: 'Questions', icon: '❓' },
    { value: '4', label: 'Options / Question', icon: '🔘' },
    { value: '⚡', label: 'Instant Results', icon: '' },
    { value: '🌱', label: 'Beginner Friendly', icon: '' },
  ]

  const rules = [
    '10 questions per quiz session',
    'One correct answer per question',
    'No negative marking for wrong answers',
    'Instant score shown after each answer',
    'Review all answers after completion',
    'Restart the quiz anytime you want',
  ]

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingTop: 64 }}>
      <FloatingCode />

      {/* Hero */}
      <section style={{ padding: '80px 24px 60px', maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }} className="responsive-grid">
        <div className="fade-in-up">
          <div className="badge badge-primary" style={{ marginBottom: 20 }}>
            <span>✨</span> Premium Coding Quiz Platform
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 20 }}>
            Master Programming{' '}
            <span className="gradient-text">One Question</span>{' '}
            at a Time.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.7, color: '#94a3b8', marginBottom: 36, maxWidth: 500 }}>
            Test your knowledge in HTML, CSS, JavaScript, Python, C, C++, Java, SQL, Git, and Web Development with interactive quizzes.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button className="btn-primary" style={{ fontSize: 16, padding: '14px 32px' }} onClick={onStart}>
              🚀 Start Quiz
            </button>
            <button className="btn-secondary" style={{ fontSize: 16, padding: '14px 32px' }}>
              📋 View Rules
            </button>
          </div>

          {/* Stat pills */}
          <div style={{ display: 'flex', gap: 12, marginTop: 40, flexWrap: 'wrap' }}>
            {['HTML', 'CSS', 'JS', 'Python', 'SQL', 'Git'].map(tag => (
              <span key={tag} className="badge badge-primary">{tag}</span>
            ))}
          </div>
        </div>

        {/* Hero illustration */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }} className="hide-mobile">
          <div className="glass-card" style={{ padding: 24, width: '100%', maxWidth: 420, position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#22c55e' }} />
              <span style={{ marginLeft: 8, fontSize: 12, color: '#64748b', fontFamily: 'JetBrains Mono, monospace' }}>quiz.js</span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13, lineHeight: 1.8 }}>
              <div><span style={{ color: '#8b5cf6' }}>const</span> <span style={{ color: '#06b6d4' }}>answer</span> = <span style={{ color: '#22c55e' }}>"B"</span>;</div>
              <div><span style={{ color: '#8b5cf6' }}>if</span> (answer === correct) {'{'}</div>
              <div style={{ paddingLeft: 20 }}><span style={{ color: '#22c55e' }}>score</span>++;</div>
              <div style={{ paddingLeft: 20 }}><span style={{ color: '#6366f1' }}>showConfetti</span>();</div>
              <div>{'}'}</div>
              <div style={{ marginTop: 8 }}><span style={{ color: '#64748b' }}>// Current Score</span></div>
              <div><span style={{ color: '#f59e0b' }}>console</span>.<span style={{ color: '#06b6d4' }}>log</span>(<span style={{ color: '#22c55e' }}>`Score: 9/10`</span>);</div>
            </div>
            <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(34,197,94,0.1)', borderRadius: 8, border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#22c55e', fontSize: 18 }}>✓</span>
              <span style={{ color: '#86efac', fontSize: 13, fontWeight: 600 }}>Correct! +10 points</span>
            </div>
          </div>
          {/* Floating mini stats */}
          <div className="glass-card" style={{ position: 'absolute', top: -20, right: -20, padding: '12px 16px', borderRadius: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#6366f1' }}>90%</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Accuracy</div>
          </div>
          <div className="glass-card" style={{ position: 'absolute', bottom: -20, left: -20, padding: '12px 16px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>🏆</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>Advanced Dev</div>
              <div style={{ fontSize: 11, color: '#64748b' }}>Badge Earned</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section style={{ padding: '0 24px 60px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }} className="stats-grid">
          {[
            { num: '10', label: 'Questions', icon: '❓', color: '#6366f1' },
            { num: '4', label: 'Options Per Question', icon: '🔘', color: '#8b5cf6' },
            { num: '⚡', label: 'Instant Results', icon: '', color: '#06b6d4' },
            { num: '🌱', label: 'Beginner Friendly', icon: '', color: '#22c55e' },
          ].map((s, i) => (
            <div key={i} className="stat-card glass-card-hover" style={{ textAlign: 'center', padding: '24px 16px' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon || s.num}</div>
              {s.icon && <div style={{ fontSize: 28, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.num}</div>}
              <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div className="badge badge-primary" style={{ marginBottom: 12 }}>Features</div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Everything You Need to <span className="gradient-text">Level Up</span>
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }} className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="glass-card glass-card-hover" style={{ padding: 28 }}>
              <div style={{ fontSize: 36, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8, letterSpacing: '-0.01em' }}>{f.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rules + CTA */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }} className="responsive-grid">
        <div className="glass-card" style={{ padding: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <span style={{ fontSize: 24 }}>📋</span>
            <h2 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.01em' }}>Quiz Rules</h2>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {rules.map((r, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, color: '#cbd5e1' }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card" style={{ padding: 36, textAlign: 'center', background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 100%)' }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🚀</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 12 }}>
            Ready to Test Your <span className="gradient-text">Skills?</span>
          </h2>
          <p style={{ color: '#94a3b8', fontSize: 15, marginBottom: 28, lineHeight: 1.6 }}>
            Join thousands of developers who have sharpened their coding knowledge with CodeQuiz Pro.
          </p>
          <button className="btn-primary" style={{ fontSize: 16, padding: '14px 40px', width: '100%', marginBottom: 12 }} onClick={onStart}>
            🚀 Start Quiz Now
          </button>
          <div style={{ fontSize: 13, color: '#64748b' }}>Free • No signup required • Instant results</div>

          <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid rgba(99,102,241,0.15)', display: 'flex', justifyContent: 'center', gap: 32 }}>
            {[{ n: '10K+', l: 'Users' }, { n: '98%', l: 'Satisfaction' }, { n: '4.9★', l: 'Rating' }].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#a5b4fc' }}>{s.n}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(99,102,241,0.1)', padding: '32px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: 14 }}>CodeQuiz Pro</span>
          </div>
          <div style={{ color: '#475569', fontSize: 13 }}>© 2026 CodeQuiz Pro. Crafted with ❤️ for developers.</div>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <span key={l} style={{ fontSize: 13, color: '#475569', cursor: 'pointer' }}>{l}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

// ─── QUIZ PAGE ────────────────────────────────────────────────────────────────
function QuizPage({ onFinish }: { onFinish: (answers: UserAnswer[], time: number) => void }) {
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<UserAnswer[]>(
    QUESTIONS.map(q => ({ questionId: q.id, selected: null, isCorrect: false }))
  )
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25)
  const [totalTime, setTotalTime] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const question = QUESTIONS[currentQ]
  const progress = ((currentQ) / QUESTIONS.length) * 100

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  const startTimer = useCallback(() => {
    clearTimer()
    setTimeLeft(25)
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearTimer()
          setRevealed(true)
          return 0
        }
        return t - 1
      })
      setTotalTime(tt => tt + 1)
    }, 1000)
  }, [clearTimer])

  useEffect(() => {
    startTimer()
    setSelectedOption(answers[currentQ].selected)
    setRevealed(answers[currentQ].selected !== null)
    return clearTimer
  }, [currentQ])

  const handleSelect = (idx: number) => {
    if (revealed) return
    clearTimer()
    setSelectedOption(idx)
    setRevealed(true)
    const isCorrect = idx === question.correct
    setAnswers(prev => prev.map((a, i) => i === currentQ ? { ...a, selected: idx, isCorrect } : a))
  }

  const handleNext = () => {
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(q => q + 1)
      setSelectedOption(null)
      setRevealed(false)
    } else {
      clearTimer()
      onFinish(answers, totalTime)
    }
  }

  const handlePrev = () => {
    if (currentQ > 0) {
      setCurrentQ(q => q - 1)
    }
  }

  const getOptionClass = (idx: number): string => {
    if (!revealed) {
      return selectedOption === idx ? 'answer-btn selected' : 'answer-btn'
    }
    if (idx === question.correct) return 'answer-btn correct disabled'
    if (idx === selectedOption && idx !== question.correct) return 'answer-btn wrong disabled'
    return 'answer-btn disabled'
  }

  const score = answers.filter(a => a.isCorrect).length
  const timerPct = (timeLeft / 25) * 100
  const timerColor = timeLeft > 10 ? '#6366f1' : timeLeft > 5 ? '#f59e0b' : '#ef4444'

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingTop: 64, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <FloatingCode />

      {/* Top bar content */}
      <div style={{ width: '100%', maxWidth: 800, padding: '16px 24px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="badge badge-primary">
            Question {currentQ + 1} of {QUESTIONS.length}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>Score:</span>
            <span style={{ fontWeight: 700, color: '#a5b4fc', fontSize: 15 }}>{score}/{QUESTIONS.length}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="progress-bar" style={{ marginBottom: 6 }}>
          <div className="progress-fill" style={{ width: `${progress + (1 / QUESTIONS.length) * 100}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569', marginBottom: 24 }}>
          <span>{Math.round(progress + (1 / QUESTIONS.length) * 100)}% complete</span>
          <span>{QUESTIONS.length - currentQ - 1} remaining</span>
        </div>
      </div>

      {/* Timer + Topic */}
      <div style={{ width: '100%', maxWidth: 800, padding: '0 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="glass-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
              <svg width="48" height="48" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="4" />
                <circle cx="24" cy="24" r="20" fill="none" stroke={timerColor} strokeWidth="4"
                  strokeDasharray={`${2 * Math.PI * 20}`}
                  strokeDashoffset={`${2 * Math.PI * 20 * (1 - timerPct / 100)}`}
                  strokeLinecap="round"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: '24px 24px', transition: 'stroke-dashoffset 1s linear, stroke 0.5s' }}
                />
                <text x="24" y="28" textAnchor="middle" fill={timerColor} fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">{timeLeft}</text>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 1 }}>Time Remaining</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: timerColor }}>{timeLeft} seconds</div>
            </div>
          </div>
          <div className="badge badge-primary" style={{ padding: '10px 16px', fontSize: 13 }}>
            📚 {question.topic}
          </div>
        </div>
      </div>

      {/* Question card */}
      <div style={{ width: '100%', maxWidth: 800, padding: '0 24px', marginBottom: 20 }}>
        <div className="glass-card" style={{ padding: '32px 36px' }}>
          <p style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>
            Question {currentQ + 1}
          </p>
          <h2 style={{ fontSize: 'clamp(18px, 2.5vw, 24px)', fontWeight: 700, lineHeight: 1.4, letterSpacing: '-0.01em', marginBottom: 28 }}>
            {question.text}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {question.options.map((opt, idx) => (
              <button key={idx} className={getOptionClass(idx)} onClick={() => handleSelect(idx)}>
                <span style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: revealed && idx === question.correct ? 'rgba(34,197,94,0.2)' : revealed && idx === selectedOption && idx !== question.correct ? 'rgba(239,68,68,0.2)' : 'rgba(99,102,241,0.15)',
                  fontWeight: 700, fontSize: 13, color: revealed && idx === question.correct ? '#86efac' : revealed && idx === selectedOption && idx !== question.correct ? '#fca5a5' : '#a5b4fc',
                }}>
                  {revealed && idx === question.correct ? '✓' : revealed && idx === selectedOption && idx !== question.correct ? '✗' : OPTION_LABELS[idx]}
                </span>
                <span style={{ flex: 1 }}>{opt}</span>
              </button>
            ))}
          </div>

          {revealed && (
            <div style={{ marginTop: 20, padding: '14px 18px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#06b6d4', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>💡 Explanation</div>
              <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.6 }}>{question.explanation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div style={{ width: '100%', maxWidth: 800, padding: '0 24px', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
          <button className="btn-secondary" onClick={handlePrev} disabled={currentQ === 0} style={{ opacity: currentQ === 0 ? 0.4 : 1 }}>
            ← Previous
          </button>
          <button className="btn-primary" onClick={handleNext}>
            {currentQ === QUESTIONS.length - 1 ? '🎯 Finish Quiz' : 'Next →'}
          </button>
        </div>
      </div>

      {/* Question Navigator */}
      <div style={{ width: '100%', maxWidth: 800, padding: '0 24px 40px' }}>
        <div className="glass-card" style={{ padding: '16px 20px' }}>
          <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12, fontWeight: 600 }}>Question Navigator</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {QUESTIONS.map((_, i) => (
              <button
                key={i}
                className={`q-nav-pill ${i === currentQ ? 'active' : answers[i].selected !== null ? 'answered' : ''}`}
                onClick={() => { setCurrentQ(i); setSelectedOption(answers[i].selected); setRevealed(answers[i].selected !== null) }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── CONFETTI ─────────────────────────────────────────────────────────────────
function Confetti() {
  const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#a5b4fc']
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
    delay: Math.random() * 3,
    duration: 3 + Math.random() * 4,
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? 'circle' : 'rect',
  }))

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 200 }}>
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            top: 0,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

// ─── RESULT PAGE ──────────────────────────────────────────────────────────────
function ResultPage({ answers, time, onReplay, onHome, onReview }: {
  answers: UserAnswer[]
  time: number
  onReplay: () => void
  onHome: () => void
  onReview: () => void
}) {
  const correct = answers.filter(a => a.isCorrect).length
  const wrong = answers.length - correct
  const pct = Math.round((correct / answers.length) * 100)
  const badge = getPerformanceBadge(pct)
  const mins = Math.floor(time / 60)
  const secs = time % 60
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`

  const circumference = 2 * Math.PI * 70
  const offset = circumference * (1 - pct / 100)

  const achievements = [
    { emoji: '🏆', label: 'HTML Master', unlocked: answers[0].isCorrect && answers[1].isCorrect },
    { emoji: '⚡', label: 'JS Explorer', unlocked: answers[3].isCorrect && answers[4].isCorrect },
    { emoji: '💻', label: 'Coding Beginner', unlocked: correct >= 3 },
    { emoji: '🎯', label: 'Perfect Aim', unlocked: pct === 100 },
    { emoji: '🐍', label: 'Python Fan', unlocked: answers[6].isCorrect },
    { emoji: '🗄️', label: 'SQL Guru', unlocked: answers[7].isCorrect },
  ]

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingTop: 80, paddingBottom: 60 }}>
      <Confetti />
      <FloatingCode />

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        {/* Hero score */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 8 }}>
            Quiz <span className="gradient-text">Complete!</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 16 }}>Here's how you performed</p>
        </div>

        {/* Score ring + badge */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginBottom: 48, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 180, height: 180 }}>
            <svg className="score-ring" width="180" height="180" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(99,102,241,0.1)" strokeWidth="12" />
              <circle cx="90" cy="90" r="70" fill="none"
                stroke="url(#scoreGrad)" strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '90px 90px', transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <text x="90" y="82" textAnchor="middle" fill="white" fontSize="28" fontWeight="800" fontFamily="Inter, sans-serif">{correct}/{answers.length}</text>
              <text x="90" y="106" textAnchor="middle" fill="#a5b4fc" fontSize="16" fontWeight="600" fontFamily="Inter, sans-serif">{pct}%</text>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="glass-card" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 28 }}>{badge.emoji}</span>
              <div>
                <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Performance Badge</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: badge.color }}>{badge.label}</div>
              </div>
            </div>
            <div className="badge badge-success" style={{ alignSelf: 'flex-start', padding: '8px 16px', fontSize: 13 }}>
              ✓ {correct} Correct · ✗ {wrong} Wrong
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 36 }} className="stats-grid">
          {[
            { label: 'Correct', value: correct, icon: '✅', color: '#22c55e' },
            { label: 'Wrong', value: wrong, icon: '❌', color: '#ef4444' },
            { label: 'Accuracy', value: `${pct}%`, icon: '🎯', color: '#6366f1' },
            { label: 'Time Taken', value: timeStr, icon: '⏱️', color: '#06b6d4' },
          ].map((s, i) => (
            <div key={i} className="stat-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Performance breakdown */}
        <div className="glass-card" style={{ padding: 28, marginBottom: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>📊 Performance Breakdown</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {QUESTIONS.map((q, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: answers[i].isCorrect ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>
                  {answers[i].isCorrect ? '✓' : '✗'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Q{i + 1}: {q.text}</div>
                </div>
                <div style={{ width: 80, height: 6, background: 'rgba(99,102,241,0.15)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ height: '100%', width: answers[i].isCorrect ? '100%' : '0%', background: answers[i].isCorrect ? '#22c55e' : '#ef4444', borderRadius: 3, transition: 'width 1s ease' }} />
                </div>
                <span className={`badge ${answers[i].isCorrect ? 'badge-success' : ''}`} style={{ fontSize: 11, padding: '3px 8px', background: answers[i].isCorrect ? undefined : 'rgba(239,68,68,0.15)', border: answers[i].isCorrect ? undefined : '1px solid rgba(239,68,68,0.3)', color: answers[i].isCorrect ? undefined : '#fca5a5' }}>
                  {q.topic}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="glass-card" style={{ padding: 28, marginBottom: 36 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>🏅 Achievements</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }} className="achievements-grid">
            {achievements.map((a, i) => (
              <div key={i} style={{ padding: '16px', borderRadius: 12, background: a.unlocked ? 'rgba(99,102,241,0.1)' : 'rgba(30,41,59,0.3)', border: `1px solid ${a.unlocked ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.08)'}`, opacity: a.unlocked ? 1 : 0.5, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>{a.emoji}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: a.unlocked ? 'white' : '#64748b' }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: a.unlocked ? '#a5b4fc' : '#475569' }}>{a.unlocked ? 'Unlocked!' : 'Locked'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }} className="action-btns">
          <button className="btn-primary" onClick={onReplay}>🔄 Play Again</button>
          <button className="btn-secondary" onClick={onHome}>🏠 Go Home</button>
          <button className="btn-secondary" onClick={() => alert('Result copied to clipboard!')}>📤 Share</button>
          <button className="btn-secondary" onClick={onReview}>🔍 Review</button>
        </div>
      </div>
    </div>
  )
}

// ─── REVIEW PAGE ──────────────────────────────────────────────────────────────
function ReviewPage({ answers, onBack }: { answers: UserAnswer[]; onBack: () => void }) {
  const correct = answers.filter(a => a.isCorrect).length

  return (
    <div style={{ position: 'relative', minHeight: '100vh', paddingTop: 80, paddingBottom: 60 }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div className="badge badge-primary" style={{ marginBottom: 12 }}>Review Mode</div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 8 }}>
            Answer <span className="gradient-text">Review</span>
          </h1>
          <p style={{ color: '#94a3b8' }}>You got {correct} out of {QUESTIONS.length} correct</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 36 }}>
          {QUESTIONS.map((q, i) => {
            const a = answers[i]
            const isCorrect = a.isCorrect
            return (
              <div key={i} className="glass-card" style={{ padding: 28, borderLeft: `4px solid ${isCorrect ? '#22c55e' : '#ef4444'}`, background: isCorrect ? 'rgba(34,197,94,0.04)' : 'rgba(239,68,68,0.04)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: isCorrect ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
                      {isCorrect ? '✓' : '✗'}
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: 11 }}>{q.topic}</span>
                  </div>
                  <span className={`badge ${isCorrect ? 'badge-success' : ''}`} style={{ fontSize: 11, flexShrink: 0, ...(isCorrect ? {} : { background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }) }}>
                    {isCorrect ? '✅ Correct' : '❌ Wrong'}
                  </span>
                </div>

                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, lineHeight: 1.4 }}>{i + 1}. {q.text}</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                  {q.options.map((opt, oi) => {
                    const isSelected = a.selected === oi
                    const isRight = q.correct === oi
                    let bg = 'rgba(30,41,59,0.5)'
                    let border = 'rgba(99,102,241,0.12)'
                    let color = '#94a3b8'
                    if (isRight) { bg = 'rgba(34,197,94,0.1)'; border = 'rgba(34,197,94,0.3)'; color = '#86efac' }
                    if (isSelected && !isRight) { bg = 'rgba(239,68,68,0.1)'; border = 'rgba(239,68,68,0.3)'; color = '#fca5a5' }
                    return (
                      <div key={oi} style={{ padding: '10px 14px', borderRadius: 10, background: bg, border: `1px solid ${border}`, display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: 12, color: isRight ? '#86efac' : isSelected && !isRight ? '#fca5a5' : '#6366f1', width: 20 }}>{OPTION_LABELS[oi]}</span>
                        <span style={{ fontSize: 14, color, flex: 1 }}>{opt}</span>
                        {isRight && <span style={{ fontSize: 12 }}>✓ Correct</span>}
                        {isSelected && !isRight && <span style={{ fontSize: 12, color: '#fca5a5' }}>Your answer</span>}
                      </div>
                    )
                  })}
                </div>

                <div style={{ padding: '12px 16px', background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#06b6d4', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>💡 Explanation</div>
                  <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>{q.explanation}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-primary" onClick={onBack} style={{ flex: 1 }}>← Back to Results</button>
        </div>
      </div>
    </div>
  )
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [answers, setAnswers] = useState<UserAnswer[]>([])
  const [timeTaken, setTimeTaken] = useState(0)
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    document.body.classList.toggle('light', !darkMode)
  }, [darkMode])

  const handleQuizFinish = (a: UserAnswer[], t: number) => {
    setAnswers(a)
    setTimeTaken(t)
    setScreen('result')
  }

  const handleReplay = () => {
    setAnswers([])
    setTimeTaken(0)
    setScreen('quiz')
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <Background />
      <Nav screen={screen} onNav={setScreen} darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {screen === 'home' && <HomePage onStart={() => setScreen('quiz')} />}
        {screen === 'quiz' && <QuizPage onFinish={handleQuizFinish} />}
        {screen === 'result' && <ResultPage answers={answers} time={timeTaken} onReplay={handleReplay} onHome={() => setScreen('home')} onReview={() => setScreen('review')} />}
        {screen === 'review' && <ReviewPage answers={answers} onBack={() => setScreen('result')} />}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .responsive-grid { grid-template-columns: 1fr !important; }
          .hide-mobile { display: none !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .features-grid { grid-template-columns: 1fr !important; }
          .action-btns { grid-template-columns: repeat(2, 1fr) !important; }
          .achievements-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .action-btns { grid-template-columns: 1fr !important; }
          .achievements-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
