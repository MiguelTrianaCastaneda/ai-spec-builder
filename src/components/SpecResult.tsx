"use client"

import { useState } from "react"
import { Language, SectionId, SpecSections, SECTION_IDS, SECTION_LABELS } from "@/lib/types"
import SectionCard from "./SectionCard"

const UI_TEXT: Record<Language, {
  back: string
  export: string
  exportLong: string
  heading: string
  sections: string
  generated: string
}> = {
  es: {
    back: "← Nueva idea",
    export: "Exportar .md",
    exportLong: "Exportar especificación completa (.md)",
    heading: "Especificación generada",
    sections: "6 secciones",
    generated: "Generada el",
  },
  en: {
    back: "← New idea",
    export: "Export .md",
    exportLong: "Export full specification (.md)",
    heading: "Generated specification",
    sections: "6 sections",
    generated: "Generated on",
  },
  qu: {
    back: "← Musuq yuyay",
    export: "Exportar .md",
    exportLong: "Exportar especificación completa (.md)",
    heading: "Rurasqa willakuy",
    sections: "6 secciones",
    generated: "Rurasqa",
  },
}

interface Props {
  initialSections: SpecSections
  idea: string
  language: Language
  onBack: () => void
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

export default function SpecResult({ initialSections, idea, language, onBack }: Props) {
  const [sections, setSections] = useState<SpecSections>(initialSections)
  const [regenerating, setRegenerating] = useState<SectionId | null>(null)
  const t = UI_TEXT[language]
  const labels = SECTION_LABELS[language]

  const ideaPreview = idea.length > 90 ? idea.slice(0, 90) + "…" : idea
  const dateStr = new Date().toLocaleDateString(language === "en" ? "en-US" : "es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  function handleChange(id: SectionId, content: string) {
    setSections((prev) => ({ ...prev, [id]: content }))
  }

  async function handleRegenerate(sectionId: SectionId) {
    setRegenerating(sectionId)
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, language, sectionId, existingSpec: sections }),
      })
      const data = await res.json()
      if (res.ok && data.sections) {
        setSections((prev) => ({ ...prev, [sectionId]: data.sections[sectionId] }))
      }
    } finally {
      setRegenerating(null)
    }
  }

  function handleExport() {
    const md = SECTION_IDS.map(
      (id) => `## ${labels[id]}\n\n${sections[id]}`
    ).join("\n\n---\n\n")

    const blob = new Blob([md], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `spec-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <LogoIcon />
          <span className="text-sm font-semibold text-slate-800">AI Spec Builder</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            {t.back}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 text-sm font-medium transition-colors shadow-sm"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 1v7M4 5l3 3 3-3M2 10v1.5A1.5 1.5 0 0 0 3.5 13h7A1.5 1.5 0 0 0 12 11.5V10"/>
            </svg>
            {t.export}
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">{t.heading}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug mb-1">
              {ideaPreview}
            </h1>
            <p className="text-xs text-slate-400">
              {t.sections} · {t.generated} {dateStr}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {SECTION_IDS.map((id, index) => (
              <SectionCard
                key={id}
                id={id}
                title={labels[id]}
                content={sections[id]}
                index={index}
                regenerating={regenerating === id}
                onChange={(content) => handleChange(id, content)}
                onRegenerate={() => handleRegenerate(id)}
              />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-6 py-3 text-sm font-medium transition-colors shadow-sm"
            >
              <svg className="w-4 h-4 text-slate-500" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 1v7M4 5l3 3 3-3M2 10v1.5A1.5 1.5 0 0 0 3.5 13h7A1.5 1.5 0 0 0 12 11.5V10"/>
              </svg>
              {t.exportLong}
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
