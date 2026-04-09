import React, { useState, useEffect, useCallback, useRef } from 'react'
import zxcvbn from 'zxcvbn'

// ─── Translations ─────────────────────────────────────────────────────────────

const TRANSLATIONS = {
  en: {
    dir:              'ltr',
    htmlLang:         'en',
    appSubtitle:      'Smart Password Strength Analyzer',
    heroTitle:        'How strong is your password?',
    heroSub:          'Type below and get instant analysis 🔒',
    inputLabel:       'Password',
    inputPlaceholder: 'Type here...',
    copyTitle:        'Copy password',
    showPw:           'Show password',
    hidePw:           'Hide password',
    aiLabel:          'AI Commentary',
    crackTitle:       'Estimated Crack Time',
    crack1:           'Throttled online attack',
    crack2:           'Fast online attack',
    crack3:           'Offline GPU attack',
    tipsTitle:        '💡 Tips to improve your password',
    emptyMain:        'Start typing your password above 👆',
    emptySub:         'Runs entirely in your browser',
    footerText:      'Designed and developed by Ali Al-Ahmad (Aliu005)',
    langToggle:       'عربي',
    charChecks: {
      uppercase: 'Uppercase (A–Z)',
      lowercase: 'Lowercase (a–z)',
      number:    'Numbers (0–9)',
      special:   'Special (!@#…)',
      minLength: 'Min 8 chars',
    },
    strengths: [
      { label: 'Very Weak',   commentary: "A toddler could guess this in seconds 😅" },
      { label: 'Weak',        commentary: "Nice try... but the hacker is still laughing 😏" },
      { label: 'Fair',        commentary: "Not bad, but needs a little more brainpower 🤔" },
      { label: 'Strong',      commentary: "Alright 👌 you're getting the hang of it" },
      { label: 'Very Strong', commentary: "Excellent 🔥 even the hacker needs coffee before cracking this" },
    ],
  },
  ar: {
    dir:              'rtl',
    htmlLang:         'ar',
    appSubtitle:      'ناقد كلمات المرور الذكي',
    heroTitle:        'ما مدى قوة كلمة مرورك؟',
    heroSub:          'اكتب وسنقيّمها فوراً  🔒',
    inputLabel:       'كلمة المرور',
    inputPlaceholder: 'اكتب هنا...',
    copyTitle:        'نسخ كلمة المرور',
    showPw:           'إظهار كلمة المرور',
    hidePw:           'إخفاء كلمة المرور',
    aiLabel:          'تقييم الذكاء الاصطناعي',
    crackTitle:       'وقت الاختراق المتوقع',
    crack1:           'هجوم إلكتروني محدود',
    crack2:           'هجوم إلكتروني سريع',
    crack3:           'هجوم Offline متقدم',
    tipsTitle:        '💡 نصائح لتحسين كلمة المرور',
    emptyMain:        'ابدأ بكتابة كلمة المرور أعلاه 👆',
    emptySub:         'يعمل بالكامل في المتصفح',
    footerText:      'تصميم وتطوير علي الاحمد (Aliu005)',
    langToggle:       'English',
    charChecks: {
      uppercase: 'أحرف كبيرة (A–Z)',
      lowercase: 'أحرف صغيرة (a–z)',
      number:    'أرقام (0–9)',
      special:   'رموز خاصة (!@#…)',
      minLength: 'الحد الأدنى ٨ أحرف',
    },
    strengths: [
      { label: 'ضعيف جداً',  commentary: 'هذه الكلمة سيخمنها طفل خلال ثواني 😅' },
      { label: 'ضعيف',       commentary: 'حاولت... لكن الهاكر ما زال يضحك 😏' },
      { label: 'مقبول',      commentary: 'مو سيئة، لكن تحتاج شوية ذكاء' },
      { label: 'قوي',        commentary: 'تمام 👌 بدأت تفهم اللعبة' },
      { label: 'قوي جداً',   commentary: 'ممتاز 🔥 حتى الهاكر يحتاج قهوة قبل ما يكسرها' },
    ],
  },
}

// ─── Strength visual config (language-agnostic) ───────────────────────────────

const STRENGTHS = [
  {
    score:   0,
    emoji:   '😱',
    color:   '#ef4444',
    bars:    1,
    barCss:  'bg-gradient-to-r from-red-500 to-rose-500',
    textCss: 'text-red-400',
    badgeCss:'bg-red-500/15 text-red-300 border-red-500/30',
    glow:    'rgba(239,68,68,0.35)',
    cardBg:  'rgba(239,68,68,0.07)',
  },
  {
    score:   1,
    emoji:   '😅',
    color:   '#f97316',
    bars:    2,
    barCss:  'bg-gradient-to-r from-orange-500 to-amber-400',
    textCss: 'text-orange-400',
    badgeCss:'bg-orange-500/15 text-orange-300 border-orange-500/30',
    glow:    'rgba(249,115,22,0.35)',
    cardBg:  'rgba(249,115,22,0.07)',
  },
  {
    score:   2,
    emoji:   '🤔',
    color:   '#eab308',
    bars:    3,
    barCss:  'bg-gradient-to-r from-yellow-400 to-amber-400',
    textCss: 'text-yellow-400',
    badgeCss:'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
    glow:    'rgba(234,179,8,0.35)',
    cardBg:  'rgba(234,179,8,0.07)',
  },
  {
    score:   3,
    emoji:   '💪',
    color:   '#22c55e',
    bars:    4,
    barCss:  'bg-gradient-to-r from-green-500 to-emerald-400',
    textCss: 'text-green-400',
    badgeCss:'bg-green-500/15 text-green-300 border-green-500/30',
    glow:    'rgba(34,197,94,0.35)',
    cardBg:  'rgba(34,197,94,0.07)',
  },
  {
    score:   4,
    emoji:   '🔥',
    color:   '#10b981',
    bars:    5,
    barCss:  'bg-gradient-to-r from-emerald-400 to-teal-400',
    textCss: 'text-emerald-400',
    badgeCss:'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    glow:    'rgba(16,185,129,0.4)',
    cardBg:  'rgba(16,185,129,0.07)',
  },
]

// ─── Custom scoring (overlays zxcvbn with char-composition rules) ─────────────────

function computeCustomScore(password, zxResult) {
  const len        = password.length
  const hasUpper   = /[A-Z]/.test(password)
  const hasLower   = /[a-z]/.test(password)
  const hasNumber  = /[0-9]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)
  const typeCount  = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length

  // Obvious repetition: same char 5+ times in a row (aaaaaaa, 111111)
  const hasRepetition = /(.)(\1{4,})/.test(password)

  const zScore = zxResult.score

  // ─ Always Very Weak if any hard disqualifier exists
  if (len < 6 || hasRepetition || typeCount <= 1 || zScore === 0) return 0

  // ─ Char-composition score (length + diversity)
  let charScore
  if      (len > 12  && typeCount === 4)  charScore = 4
  else if (len >= 10 && typeCount >= 3)   charScore = 3
  else if (len >= 8  && typeCount >= 3)   charScore = 2
  else if (len >= 6  && typeCount >= 2)   charScore = 1
  else                                    charScore = 0

  // Final score = most conservative of the two signals
  return Math.min(charScore, zScore)
}

// ─── Small icon components ────────────────────────────────────────────────────

function IconEyeOff() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  )
}

function IconEyeOn() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
}

function IconCopy() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  )
}

function IconMoon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
    </svg>
  )
}

function IconSun() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
  )
}

function IconClock() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  )
}

function IconShield() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor" className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    </svg>
  )
}

// ─── Character requirement checklist ───────────────────────────────────────────

function CharChecks({ password, labels, dark }) {
  const checks = [
    { key: 'uppercase', met: /[A-Z]/.test(password) },
    { key: 'lowercase', met: /[a-z]/.test(password) },
    { key: 'number',    met: /[0-9]/.test(password) },
    { key: 'special',   met: /[^A-Za-z0-9]/.test(password) },
    { key: 'minLength', met: password.length >= 8 },
  ]
  return (
    <div className="grid grid-cols-2 gap-1.5 mt-3" dir="ltr">
      {checks.map(({ key, met }) => (
        <div
          key={key}
          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-all duration-300 ${
            met
              ? dark ? 'bg-emerald-500/12 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
              : dark ? 'bg-white/5 text-gray-500'           : 'bg-black/5 text-gray-400'
          }`}
        >
          <span className={`text-base leading-none transition-transform duration-200 ${
            met ? 'scale-110' : 'opacity-40'
          }`}>
            {met ? '✅' : '⬜'}
          </span>
          <span className="font-medium truncate">{labels[key]}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Strength meter bars ──────────────────────────────────────────────────────

function StrengthBars({ strength, dark }) {
  return (
    <div className="flex gap-1.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const active = i < strength.bars
        return (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-500 origin-left ${
              active ? strength.barCss : dark ? 'bg-white/10' : 'bg-black/10'
            }`}
            style={{
              transitionDelay: `${i * 60}ms`,
              boxShadow: active ? `0 0 6px ${strength.glow}` : 'none',
            }}
          />
        )
      })}
    </div>
  )
}

// ─── Crack time row ───────────────────────────────────────────────────────────

function CrackTimeRow({ icon, label, value, strength, dark }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-colors duration-300 ${
      dark ? 'bg-white/5' : 'bg-black/5'
    }`}>
      <div className={`flex items-center gap-1.5 text-xs shrink-0 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
        {icon}
        <span>{label}</span>
      </div>
      <span
        className="text-sm font-bold tabular-nums"
        dir="ltr"
        style={{ color: strength.color }}
      >
        {value}
      </span>
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [dark,     setDark]     = useState(true)
  const [lang,     setLang]     = useState('en')   // 'en' | 'ar'
  const [copied,   setCopied]   = useState(false)
  const [result,   setResult]   = useState(null)
  const [animKey,  setAnimKey]  = useState(0)
  const prevScoreRef            = useRef(null)

  const t = TRANSLATIONS[lang]
  const isRtl = lang === 'ar'

  // Run zxcvbn on every keystroke (synchronous, local)
  useEffect(() => {
    if (!password) {
      setResult(null)
      prevScoreRef.current = null
      return
    }
    const res = zxcvbn(password)
    setResult(res)
    if (res.score !== prevScoreRef.current) {
      setAnimKey((k) => k + 1)
      prevScoreRef.current = res.score
    }
  }, [password])

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  // Sync dir + lang on <html>
  useEffect(() => {
    document.documentElement.setAttribute('dir', t.dir)
    document.documentElement.setAttribute('lang', t.htmlLang)
  }, [lang, t.dir, t.htmlLang])

  const handleCopy = useCallback(async () => {
    if (!password) return
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable — silent fail
    }
  }, [password])

  const customScore = result ? computeCustomScore(password, result) : null
  const strength  = customScore !== null ? STRENGTHS[customScore] : null
  const tStrength = customScore !== null ? t.strengths[customScore] : null
  const hasWarning     = !!result?.feedback?.warning
  const hasSuggestions = result?.feedback?.suggestions?.length > 0

  const card = dark ? 'glass-dark rounded-2xl' : 'glass-light rounded-2xl'

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        dark
          ? 'bg-[#0d0f17] text-white'
          : 'bg-gradient-to-br from-slate-100 to-indigo-50 text-gray-900'
      }`}
      dir={t.dir}
    >
      {/* Ambient background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none select-none" aria-hidden>
        <div
          className="absolute -top-48 -right-48 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 transition-all duration-700"
          style={{ background: strength ? strength.color : '#6366f1' }}
        />
        <div
          className="absolute -bottom-48 -left-48 w-[500px] h-[500px] rounded-full blur-[120px] opacity-15 transition-all duration-700"
          style={{ background: strength ? strength.color : '#8b5cf6' }}
        />
      </div>

      <div className="relative flex flex-col min-h-screen">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <header className={`flex items-center justify-between px-6 py-4 border-b transition-colors duration-300 ${
          dark ? 'border-white/8' : 'border-black/8'
        }`}>
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <span className="text-2xl animate-float">🔐</span>
            <div>
              <span className={`font-black text-base tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
                AI Password Critic
              </span>
              <span className={`block text-xs leading-none mt-0.5 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
                {t.appSubtitle}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={() => setLang((l) => l === 'en' ? 'ar' : 'en')}
              aria-label="Toggle language"
              className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                dark
                  ? 'bg-white/8 text-gray-300 hover:bg-white/15'
                  : 'bg-black/8 text-gray-600 hover:bg-black/15'
              }`}
            >
              {t.langToggle}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle dark mode"
              className={`p-2.5 rounded-xl transition-all duration-300 ${
                dark
                  ? 'bg-white/8 text-yellow-300 hover:bg-white/15'
                  : 'bg-black/8 text-gray-600 hover:bg-black/15'
              }`}
            >
              {dark ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </header>

        {/* ── Main ───────────────────────────────────────────────────────── */}
        <main className="flex-1 flex items-center justify-center p-6 py-10">
          <div className="w-full max-w-md space-y-5">

            {/* Hero */}
            <div className="text-center space-y-2 pb-2">
              <div
                key={strength?.emoji ?? 'idle'}
                className="text-6xl mb-3 animate-float inline-block"
                style={{ filter: strength ? `drop-shadow(0 0 20px ${strength.glow})` : undefined }}
              >
                {strength ? strength.emoji : '🔐'}
              </div>
              <h1 className={`text-2xl font-black tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>
                {t.heroTitle}
              </h1>
              <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
                {t.heroSub}
              </p>
            </div>

            {/* ── Input card ─────────────────────────────────────────── */}
            <div
              className={`${card} p-5 transition-all duration-500`}
              style={{
                boxShadow: strength
                  ? `0 0 0 1px ${strength.color}40, 0 8px 40px ${strength.glow}`
                  : undefined,
              }}
            >
              <label
                htmlFor="pw-input"
                className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                  dark ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {t.inputLabel}
              </label>

              {/* Input wrapper always LTR — passwords are always typed left-to-right */}
              <div className="relative flex items-center" dir="ltr">
                <input
                  id="pw-input"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.inputPlaceholder}
                  autoComplete="new-password"
                  spellCheck={false}
                  dir="ltr"
                  className={`w-full pl-4 pr-[5.5rem] py-4 rounded-xl text-base font-mono outline-none border transition-all duration-300 ${
                    dark
                      ? 'bg-white/5 text-white placeholder-gray-600 border-white/10 focus:border-indigo-500'
                      : 'bg-white text-gray-900 placeholder-gray-300 border-gray-200 focus:border-indigo-400'
                  }`}
                  style={{
                    borderColor: strength && password ? `${strength.color}80` : undefined,
                  }}
                />

                <div className="absolute right-2 flex items-center gap-0.5">
                  <button
                    onClick={handleCopy}
                    disabled={!password}
                    title={t.copyTitle}
                    aria-label={t.copyTitle}
                    className={`p-2 rounded-lg transition-all duration-200 disabled:opacity-30 ${
                      copied
                        ? 'text-green-400 bg-green-500/15'
                        : dark
                          ? 'text-gray-500 hover:text-white hover:bg-white/10'
                          : 'text-gray-400 hover:text-gray-700 hover:bg-black/5'
                    }`}
                  >
                    {copied ? <IconCheck /> : <IconCopy />}
                  </button>
                  <button
                    onClick={() => setShowPw((s) => !s)}
                    title={showPw ? t.hidePw : t.showPw}
                    aria-label={showPw ? t.hidePw : t.showPw}
                    className={`p-2 rounded-lg transition-all duration-200 ${
                      dark
                        ? 'text-gray-500 hover:text-white hover:bg-white/10'
                        : 'text-gray-400 hover:text-gray-700 hover:bg-black/5'
                    }`}
                  >
                    {showPw ? <IconEyeOff /> : <IconEyeOn />}
                  </button>
                </div>
              </div>

              {/* Character requirement checklist */}
              {password && (
                <CharChecks password={password} labels={t.charChecks} dark={dark} />
              )}

              {/* Strength meter */}
              {password && strength && tStrength && (
                <div className="mt-4 space-y-2 animate-slide-up">
                  <div className="flex items-center justify-between" dir="ltr">
                    <span className={`text-sm font-bold ${strength.textCss}`}>
                      {tStrength.label}
                    </span>
                    {/* In Arabic mode, show the English score name in the badge for clarity */}
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${strength.badgeCss}`}>
                      {isRtl ? TRANSLATIONS.en.strengths[customScore].label : tStrength.label}
                    </span>
                  </div>
                  <StrengthBars strength={strength} dark={dark} />
                </div>
              )}
            </div>

            {/* ── Results section ─────────────────────────────────────── */}
            {result && strength && tStrength && (
              <div key={animKey} className="space-y-4 animate-slide-up">

                {/* Commentary */}
                <div
                  className={`${card} p-5`}
                  style={{
                    background: dark
                      ? `linear-gradient(135deg, ${strength.cardBg}, transparent 60%)`
                      : `linear-gradient(135deg, ${strength.cardBg}, rgba(255,255,255,0.9) 60%)`,
                    boxShadow: `0 4px 24px ${strength.glow}`,
                    border: `1px solid ${strength.color}30`,
                  }}
                >
                  <p className={`text-xs font-semibold uppercase tracking-widest mb-2 ${strength.textCss}`}>
                    {t.aiLabel}
                  </p>
                  <div className="flex items-start gap-3">
                    <span className="text-3xl leading-none flex-shrink-0 animate-float">{strength.emoji}</span>
                    <p className={`text-xl font-bold leading-snug ${dark ? 'text-white' : 'text-gray-900'}`}>
                      {tStrength.commentary}
                    </p>
                  </div>
                </div>

                {/* Crack time */}
                <div className={`${card} p-5`}>
                  <div className={`flex items-center gap-2 mb-3 text-sm font-semibold ${dark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <IconClock />
                    <span>{t.crackTitle}</span>
                  </div>
                  <div className="space-y-2">
                    <CrackTimeRow
                      icon={<IconShield />}
                      label={t.crack1}
                      value={result.crack_times_display.online_throttling_100_per_hour}
                      strength={strength}
                      dark={dark}
                    />
                    <CrackTimeRow
                      icon={<IconShield />}
                      label={t.crack2}
                      value={result.crack_times_display.online_no_throttling_10_per_second}
                      strength={strength}
                      dark={dark}
                    />
                    <CrackTimeRow
                      icon={<IconShield />}
                      label={t.crack3}
                      value={result.crack_times_display.offline_fast_hashing_1e10_per_second}
                      strength={strength}
                      dark={dark}
                    />
                  </div>
                </div>

                {/* Warnings & suggestions — zxcvbn output is always English */}
                {(hasWarning || hasSuggestions) && (
                  <div className={`${card} p-5`}>
                    <p className={`text-sm font-semibold mb-3 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {t.tipsTitle}
                    </p>

                    {hasWarning && (
                      <div
                        className={`flex items-start gap-2.5 mb-3 px-3 py-2.5 rounded-xl ${
                          dark ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-yellow-50 border border-yellow-200'
                        }`}
                        dir="ltr"
                      >
                        <span className="text-yellow-400 mt-0.5 text-base">⚠️</span>
                        <p className={`text-sm leading-relaxed ${dark ? 'text-yellow-200' : 'text-yellow-800'}`}>
                          {result.feedback.warning}
                        </p>
                      </div>
                    )}

                    {hasSuggestions && (
                      <ul className="space-y-2" dir="ltr">
                        {result.feedback.suggestions.map((s, i) => (
                          <li
                            key={i}
                            className={`flex items-start gap-2.5 text-sm px-3 py-2 rounded-lg ${
                              dark ? 'bg-white/4' : 'bg-black/4'
                            }`}
                          >
                            <span style={{ color: strength.color }} className="mt-0.5 font-bold shrink-0">→</span>
                            <span className={dark ? 'text-gray-300' : 'text-gray-600'}>{s}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Empty state */}
            {!password && (
              <div className={`text-center py-6 space-y-1 ${dark ? 'text-gray-600' : 'text-gray-400'}`}>
                <p className="text-base">{t.emptyMain}</p>
                <p className="text-xs">{t.emptySub}</p>
              </div>
            )}
          </div>
        </main>

        {/* ── Footer ─────────────────────────────────────────────────────── */}
        <footer
          className={`text-center py-4 text-xs transition-colors duration-300 ${
            dark ? 'text-gray-700' : 'text-gray-400'
          }`}
          dir="ltr"
        >
          &nbsp;•&nbsp; {t.footerText}
        </footer>

      </div>
    </div>
  )
}
