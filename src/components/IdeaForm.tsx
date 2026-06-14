"use client"

import { Language, LANGUAGES } from "@/lib/types"

interface Props {
  onGenerate: (idea: string) => void
  error: string | null
  disabled: boolean
  language: Language
  onLanguageChange: (lang: Language) => void
}

const UI_TEXT: Record<Language, {
  headline: string
  sub: string
  placeholder: string
  button: string
  hint: string
}> = {
  es: {
    headline: "Tu idea, convertida en especificación.",
    sub: "Describe tu producto y genera seis secciones estructuradas: visión, usuarios, funcionalidades, flujos, arquitectura y requisitos no funcionales.",
    placeholder: "Describe tu idea de producto... Por ejemplo: una app para que freelancers gestionen sus facturas, envíen recordatorios de pago y lleven seguimiento de sus clientes.",
    button: "Generar especificación",
    hint: "Cuanto más detalle incluyas, más precisa será la especificación.",
  },
  en: {
    headline: "Your idea, turned into a spec.",
    sub: "Describe your product and generate six structured sections: vision, users, features, flows, architecture, and non-functional requirements.",
    placeholder: "Describe your product idea... For example: an app for freelancers to manage invoices, send payment reminders, and track their clients.",
    button: "Generate specification",
    hint: "The more detail you include, the more precise the specification will be.",
  },
  qu: {
    headline: "Rurasqaykip yuyaynin, willakuypi tukunan.",
    sub: "Rurasqaykip yuyayninta qillqay, chaymantataq suqta killkasqa secciones-ta qosunki.",
    placeholder: "Rurasqaykip yuyayninta qillqay...",
    button: "Willakuyta ruway",
    hint: "Astawan willankiña, astawan allin willakuy kanqa.",
  },
}

function LogoIcon() {
  return (
    <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center shrink-0">
      <svg width="13" height="14" viewBox="0 0 13 14" fill="none">
        <path d="M2 1.5h7.5L12 4v8.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-11A.5.5 0 0 1 2 1.5Z" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="1.1" strokeLinejoin="round"/>
        <polyline points="9,1.5 9,4.5 12,4.5" stroke="white" strokeWidth="1.1" strokeLinejoin="round"/>
        <line x1="3.5" y1="7" x2="9.5" y2="7" stroke="white" strokeWidth="1" strokeLinecap="round"/>
        <line x1="3.5" y1="9" x2="9.5" y2="9" stroke="white" strokeWidth="1" strokeLinecap="round"/>
        <line x1="3.5" y1="11" x2="6.5" y2="11" stroke="white" strokeWidth="1" strokeLinecap="round"/>
      </svg>
    </div>
  )
}

export default function IdeaForm({ onGenerate, error, disabled, language, onLanguageChange }: Props) {
  const t = UI_TEXT[language]

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const idea = (e.currentTarget.elements.namedItem("idea") as HTMLTextAreaElement).value
    onGenerate(idea)
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LogoIcon />
          <span className="text-sm font-semibold text-slate-800">AI Spec Builder</span>
          <span className="text-[10px] font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full border border-indigo-100 ml-1">beta</span>
        </div>
        <div className="flex gap-1">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => onLanguageChange(lang.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                language === lang.id
                  ? "bg-indigo-600 text-white"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl">
          <h1 className="text-[2.4rem] font-bold text-slate-900 leading-tight mb-3 tracking-tight">
            {t.headline}
          </h1>
          <p className="text-slate-500 mb-8 text-base leading-relaxed max-w-xl">
            {t.sub}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <textarea
              name="idea"
              rows={7}
              placeholder={t.placeholder}
              disabled={disabled}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm leading-relaxed shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            />

            <p className="text-xs text-slate-400">{t.hint}</p>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-3.5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3A.75.75 0 0 1 8 4.5Zm0 7a.875.875 0 1 1 0-1.75.875.875 0 0 1 0 1.75Z"/>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={disabled}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white py-3 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {t.button}
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="2" y1="8" x2="13" y2="8"/>
                <polyline points="9,4 13,8 9,12"/>
              </svg>
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
