"use client"

import { useState } from "react"
import IdeaForm from "@/components/IdeaForm"
import SpecResult from "@/components/SpecResult"
import { Language, SpecSections } from "@/lib/types"

type AppState = "input" | "loading" | "result"

const SKELETON_COLORS = [
  "border-l-indigo-400",
  "border-l-cyan-400",
  "border-l-emerald-400",
  "border-l-amber-400",
  "border-l-rose-400",
  "border-l-violet-400",
]

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center gap-2">
        <div className="w-6 h-6 bg-indigo-600 rounded shrink-0" />
        <span className="text-sm font-semibold text-slate-800">AI Spec Builder</span>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-44 mb-3" />
            <div className="h-6 bg-slate-200 rounded w-full max-w-md mb-2" />
            <div className="h-3 bg-slate-200 rounded w-48" />
          </div>

          <div className="flex flex-col gap-5">
            {SKELETON_COLORS.map((color, i) => (
              <div
                key={i}
                className={`rounded-xl border border-slate-200 bg-white overflow-hidden border-l-4 ${color} shadow-sm animate-pulse`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2.5">
                  <div className="w-7 h-5 bg-slate-200 rounded" />
                  <div className="h-4 bg-slate-200 rounded w-40" />
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6" />
                  <div className="h-3 bg-slate-100 rounded w-4/6" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <div className="inline-flex items-center gap-2 text-sm text-slate-500">
              <span className="w-4 h-4 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
              Generando especificación...
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function Home() {
  const [state, setState] = useState<AppState>("input")
  const [sections, setSections] = useState<SpecSections | null>(null)
  const [idea, setIdea] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<Language>("es")

  async function handleGenerate(submittedIdea: string) {
    setState("loading")
    setError(null)
    setIdea(submittedIdea)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: submittedIdea, language }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message ?? "Ocurrió un error inesperado.")
        setState("input")
        return
      }

      setSections(data.sections)
      setState("result")
    } catch {
      setError("No se pudo conectar con el servidor. Verifica tu conexión e intenta nuevamente.")
      setState("input")
    }
  }

  function handleBack() {
    setState("input")
    setSections(null)
    setIdea("")
    setError(null)
  }

  if (state === "loading") return <LoadingSkeleton />

  if (state === "result" && sections) {
    return <SpecResult initialSections={sections} idea={idea} language={language} onBack={handleBack} />
  }

  return (
    <IdeaForm
      onGenerate={handleGenerate}
      error={error}
      disabled={false}
      language={language}
      onLanguageChange={setLanguage}
    />
  )
}
