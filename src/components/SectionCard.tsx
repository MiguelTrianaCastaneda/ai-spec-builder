"use client"

import { SectionId } from "@/lib/types"

const SECTION_COLORS = [
  { border: "border-l-indigo-500",  headerBg: "bg-indigo-50",  badge: "bg-indigo-100 text-indigo-700"  },
  { border: "border-l-cyan-500",    headerBg: "bg-cyan-50",    badge: "bg-cyan-100 text-cyan-700"      },
  { border: "border-l-emerald-500", headerBg: "bg-emerald-50", badge: "bg-emerald-100 text-emerald-700"},
  { border: "border-l-amber-500",   headerBg: "bg-amber-50",   badge: "bg-amber-100 text-amber-700"   },
  { border: "border-l-rose-500",    headerBg: "bg-rose-50",    badge: "bg-rose-100 text-rose-700"     },
  { border: "border-l-violet-500",  headerBg: "bg-violet-50",  badge: "bg-violet-100 text-violet-700" },
]

interface Props {
  id: SectionId
  title: string
  content: string
  index: number
  regenerating: boolean
  onChange: (content: string) => void
  onRegenerate: () => void
}

export default function SectionCard({ title, content, index, regenerating, onChange, onRegenerate }: Props) {
  const colors = SECTION_COLORS[index % SECTION_COLORS.length]
  const sectionNumber = String(index + 1).padStart(2, "0")

  return (
    <div className={`rounded-xl border border-slate-200 bg-white overflow-hidden border-l-4 ${colors.border} shadow-sm`}>
      <div className={`px-4 py-3 border-b border-slate-100 ${colors.headerBg} flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <span className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${colors.badge}`}>
            {sectionNumber}
          </span>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={regenerating}
          className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {regenerating ? (
            <>
              <span className="w-3 h-3 border border-slate-300 border-t-slate-600 rounded-full animate-spin" />
              Regenerando...
            </>
          ) : (
            <>
              <svg className="w-3 h-3" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 7A5 5 0 1 1 7 2"/>
                <polyline points="7,0.5 10.5,2 9,5.5"/>
              </svg>
              Regenerar
            </>
          )}
        </button>
      </div>
      <textarea
        value={content}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
        disabled={regenerating}
        className="w-full px-4 py-3.5 text-sm text-slate-800 leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-200 disabled:opacity-60 transition-opacity"
      />
    </div>
  )
}
