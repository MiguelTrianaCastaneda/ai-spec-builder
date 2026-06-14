"use client"

import { useState } from "react"
import { SpecSections } from "@/lib/types"

interface Props {
  onResult: (spec: SpecSections) => void
}

export default function SpecForm({ onResult }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const idea = (e.currentTarget.elements.namedItem("idea") as HTMLTextAreaElement).value.trim()
    if (!idea) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, language: "es" }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message ?? "Ocurrió un error inesperado.")
        return
      }

      onResult(data.sections)
    } catch {
      setError("No se pudo conectar con el servidor. Verifica tu conexión e intenta nuevamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 bg-zinc-50">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-zinc-900 mb-2">AI Spec Builder</h1>
        <p className="text-zinc-500 mb-8">
          Describe tu idea de producto y genera una especificación estructurada lista para desarrollar.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            name="idea"
            rows={7}
            placeholder="Describe tu idea de producto... Por ejemplo: una app para que freelancers gestionen sus facturas"
            disabled={loading}
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none text-sm leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          />

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="self-end flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {loading ? "Generando..." : "Generar especificación"}
          </button>
        </form>
      </div>
    </div>
  )
}
