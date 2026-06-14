import { GoogleGenerativeAI, SchemaType, type Schema } from "@google/generative-ai"
import { SectionId, SpecSections } from "@/lib/types"

const REQUIRED_KEYS: SectionId[] = [
  "vision",
  "usuarios",
  "funcionalidades",
  "flujos",
  "arquitectura",
  "no_funcionales",
]

const SYSTEM_INSTRUCTION = `Eres un experto en product management y especificaciones técnicas.
Tu tarea es analizar una idea de producto y generar una especificación estructurada completa.
Escribe contenido detallado y útil en cada sección.
FORMATO OBLIGATORIO: usa únicamente texto plano con Markdown. Nunca uses etiquetas HTML (<ul>, <li>, <b>, <br>, etc.).
Para listas usa guiones (- item). Para negrita usa **texto**. Para listas numeradas usa 1. 2. 3.
Responde únicamente con el JSON solicitado, sin texto adicional.`

const STRING_SCHEMA: Schema = { type: SchemaType.STRING }

const RESPONSE_SCHEMA: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    vision: STRING_SCHEMA,
    usuarios: STRING_SCHEMA,
    funcionalidades: STRING_SCHEMA,
    flujos: STRING_SCHEMA,
    arquitectura: STRING_SCHEMA,
    no_funcionales: STRING_SCHEMA,
  },
  required: REQUIRED_KEYS,
}

const LANGUAGE_NAMES: Record<string, string> = {
  es: "Spanish",
  en: "English",
  qu: "Quechua",
}

function buildFullPrompt(idea: string, language: string): string {
  const langName = LANGUAGE_NAMES[language] ?? "Spanish"
  return `Analyze the following product idea and generate a structured specification.
Write ALL content exclusively in ${langName}. Every word in every section must be in ${langName}.

IDEA:
${idea}

Use ONLY plain text with Markdown (- for bullets, **bold**, numbered lists). No HTML tags whatsoever.

Generate a complete specification with these six sections (keys must remain exactly as shown):
- vision: What problem it solves and the core value of the product.
- usuarios: Who the main users are and their use cases.
- funcionalidades: List of key product features.
- flujos: Main user flows step by step.
- arquitectura: Technology stack and system components.
- no_funcionales: Performance, security, scalability requirements, etc.`
}

function buildSectionPrompt(
  idea: string,
  language: string,
  sectionId: SectionId,
  existingSpec: Partial<SpecSections>
): string {
  const langName = LANGUAGE_NAMES[language] ?? "Spanish"
  const context = REQUIRED_KEYS.filter((k) => k !== sectionId && existingSpec[k])
    .map((k) => `[${k}]: ${existingSpec[k]}`)
    .join("\n\n")

  return `You are regenerating a single section of a product specification. The rest of the spec is provided for context — keep the new section coherent with it.
Write ALL content exclusively in ${langName}.
Use ONLY plain text with Markdown (- for bullets, **bold**, numbered lists). No HTML tags whatsoever.

ORIGINAL IDEA:
${idea}

EXISTING SECTIONS (for context only, do not regenerate them):
${context}

Regenerate ONLY the "${sectionId}" section with improved, detailed content. Return all six keys in your JSON response but keep the other five sections identical to the context above.`
}

function isCompleteSpec(data: unknown): data is SpecSections {
  if (!data || typeof data !== "object") return false
  return REQUIRED_KEYS.every(
    (k) =>
      k in (data as Record<string, unknown>) &&
      typeof (data as Record<string, unknown>)[k] === "string" &&
      ((data as Record<string, unknown>)[k] as string).trim().length > 0
  )
}

export async function POST(request: Request) {
  let idea: string
  let language: string
  let sectionId: SectionId | undefined
  let existingSpec: Partial<SpecSections> | undefined

  try {
    const body = await request.json()
    idea = body?.idea ?? ""
    language = body?.language ?? "es"
    sectionId = body?.sectionId
    existingSpec = body?.existingSpec
  } catch {
    return Response.json(
      { error: "INSUFFICIENT_IDEA", message: "La solicitud no es válida." },
      { status: 422 }
    )
  }

  if (!idea.trim()) {
    return Response.json(
      { error: "INSUFFICIENT_IDEA", message: "La idea no puede estar vacía." },
      { status: 422 }
    )
  }

  if (!sectionId && idea.trim().split(/\s+/).length < 5) {
    return Response.json(
      {
        error: "INSUFFICIENT_IDEA",
        message:
          "La idea es demasiado breve. Por favor, añade más contexto sobre el producto.",
      },
      { status: 422 }
    )
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error("GEMINI_API_KEY no configurada")
    return Response.json(
      { error: "UPSTREAM_ERROR", message: "Error de configuración del servidor." },
      { status: 502 }
    )
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: SYSTEM_INSTRUCTION,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  })

  const prompt =
    sectionId && existingSpec
      ? buildSectionPrompt(idea, language, sectionId, existingSpec)
      : buildFullPrompt(idea, language)

  let sections: SpecSections | null = null

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await model.generateContent(prompt)
      const text = result.response.text()
      const parsed = JSON.parse(text)

      if (isCompleteSpec(parsed)) {
        sections = parsed
        break
      }
    } catch (err) {
      if (attempt === 2) {
        console.error("Error llamando a Gemini:", err)
        return Response.json(
          {
            error: "UPSTREAM_ERROR",
            message:
              "No se pudo conectar con el modelo de IA. Intenta nuevamente.",
          },
          { status: 502 }
        )
      }
    }
  }

  if (!sections) {
    return Response.json(
      {
        error: "INCOMPLETE_SPEC",
        message:
          "El modelo no generó todas las secciones. Intenta nuevamente.",
      },
      { status: 500 }
    )
  }

  return Response.json({ sections })
}
