export type SectionId =
  | "vision"
  | "usuarios"
  | "funcionalidades"
  | "flujos"
  | "arquitectura"
  | "no_funcionales"

export type SpecSections = Record<SectionId, string>

export type Language = "es" | "en" | "qu"

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: "es", label: "Español" },
  { id: "en", label: "English" },
  { id: "qu", label: "Quechua" },
]

export const SECTION_IDS: SectionId[] = [
  "vision",
  "usuarios",
  "funcionalidades",
  "flujos",
  "arquitectura",
  "no_funcionales",
]

export const SECTION_LABELS: Record<Language, Record<SectionId, string>> = {
  es: {
    vision: "Visión del producto",
    usuarios: "Usuarios y casos de uso",
    funcionalidades: "Funcionalidades",
    flujos: "Flujos de usuario",
    arquitectura: "Arquitectura",
    no_funcionales: "Requisitos no funcionales",
  },
  en: {
    vision: "Product Vision",
    usuarios: "Users & Use Cases",
    funcionalidades: "Features",
    flujos: "User Flows",
    arquitectura: "Architecture",
    no_funcionales: "Non-functional Requirements",
  },
  qu: {
    vision: "Rurasqap Rikch'aynin",
    usuarios: "Llamkaqkuna",
    funcionalidades: "Ruranakuna",
    flujos: "Llamkaq Ñankuna",
    arquitectura: "Llank'ay Wakichiy",
    no_funcionales: "Huk Munaynintin",
  },
}
