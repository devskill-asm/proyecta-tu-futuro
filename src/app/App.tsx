import { useState } from "react";
import {
  Menu, X, LogIn, UserPlus, Building2, Award,
  GraduationCap, ArrowRight, LogOut, Star, CheckCircle,
  Compass, ChevronRight, BookOpen, ChevronDown, User,
  Briefcase, TrendingUp,
} from "lucide-react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import heroIllustration from "@/imports/image-2.png";
import heroIllustrationMobile from "@/imports/image-3.png";
// ── Types ─────────────────────────────────────────────────────────────────────

type View = "home" | "login" | "register" | "test" | "careers" | "universities" | "scholarships" | "profile";
type CareerCat = "tech" | "science" | "medicine" | "education" | "arts" | "business" | "law";

interface UserRecord {
  id: string;
  fullName: string;
  age: number;
  username: string;
  password: string;
  testResult?: TestResult;
}

interface TestResult {
  scores: Record<CareerCat, number>;
  topCategories: CareerCat[];
  topCareers: string[];
  uniRecommendations: { abbr: string; name: string; careers: string[] }[];
}

// ── Storage ───────────────────────────────────────────────────────────────────

const SK = { users: "ptf_users", session: "ptf_session" };

const db = {
  users: (): UserRecord[] => JSON.parse(localStorage.getItem(SK.users) || "[]"),
  save: (users: UserRecord[]) => localStorage.setItem(SK.users, JSON.stringify(users)),
  session: (): UserRecord | null => {
    const id = localStorage.getItem(SK.session);
    return id ? db.users().find((u) => u.id === id) ?? null : null;
  },
  login: (user: UserRecord) => localStorage.setItem(SK.session, user.id),
  logout: () => localStorage.removeItem(SK.session),
};

// ── Career Data ───────────────────────────────────────────────────────────────

const careerData: Record<
  CareerCat,
  { label: string; shortLabel: string; careers: string[]; gradient: string; emoji: string; desc: string; workDesc: string }
> = {
  tech: {
    label: "Tecnología e Ingeniería de Sistemas",
    shortLabel: "Ingeniería y Tecnología",
    careers: ["Ingeniería de Sistemas", "Ingeniería Informática", "Ingeniería de Software", "Ingeniería en Inteligencia Artificial", "Ingeniería Electrónica", "Ingeniería Mecatrónica", "Ingeniería en Redes y Telecomunicaciones", "Ingeniería Electromecánica", "Ingeniería Mecatrónica y Robótica"],
    gradient: "from-blue-500 to-indigo-600",
    emoji: "💻",
    desc: "Tienes habilidades analíticas, te gusta resolver problemas y te interesa la tecnología y la innovación.",
    workDesc: "Desarrollo de software, análisis de sistemas, seguridad informática, inteligencia artificial, administración de redes y más.",
  },
  science: {
    label: "Ciencias Exactas e Ingeniería Aplicada",
    shortLabel: "Ciencias e Ingeniería",
    careers: ["Ingeniería Civil", "Ingeniería Industrial", "Ingeniería Agronómica", "Ingeniería Petrolera", "Bioquímica", "Ingeniería Industrial y de Sistemas", "Ingeniería Económica", "Ingeniería Financiera"],
    gradient: "from-emerald-500 to-teal-600",
    emoji: "🔬",
    desc: "Tienes mente analítica, te apasionan los desafíos técnicos y disfrutas construir soluciones concretas.",
    workDesc: "Diseño de infraestructura, gestión de proyectos industriales, investigación aplicada y desarrollo técnico.",
  },
  medicine: {
    label: "Salud y Ciencias Médicas",
    shortLabel: "Ciencias de la Salud",
    careers: ["Medicina", "Odontología", "Enfermería", "Farmacia", "Bioquímica y Farmacia", "Medicina Veterinaria", "Kinesiología y Fisioterapia", "Nutrición y Dietética"],
    gradient: "from-rose-500 to-pink-600",
    emoji: "🩺",
    desc: "Tienes vocación de servicio, empatía natural y genuino interés en el bienestar de las personas.",
    workDesc: "Atención clínica, diagnóstico, tratamiento, investigación biomédica, salud pública y prevención.",
  },
  education: {
    label: "Educación, Comunicación y Ciencias Sociales",
    shortLabel: "Comunicación y Ciencias Sociales",
    careers: ["Psicología", "Trabajo Social", "Ciencias de la Comunicación", "Comunicación Estratégica", "Ciencias de la Comunicación Social"],
    gradient: "from-amber-500 to-orange-500",
    emoji: "📚",
    desc: "Tienes facilidad para conectar con las personas, comunicar ideas y promover el bienestar colectivo.",
    workDesc: "Orientación psicológica, comunicación institucional, gestión social y desarrollo comunitario.",
  },
  arts: {
    label: "Arquitectura, Arte y Diseño",
    shortLabel: "Arquitectura y Diseño",
    careers: ["Arquitectura", "Diseño Gráfico", "Diseño Industrial"],
    gradient: "from-violet-500 to-purple-600",
    emoji: "🎨",
    desc: "Tienes sensibilidad estética, visión espacial y la capacidad de crear experiencias visuales memorables.",
    workDesc: "Diseño arquitectónico, identidad visual, productos industriales, espacios urbanos y creatividad aplicada.",
  },
  business: {
    label: "Negocios, Administración y Finanzas",
    shortLabel: "Negocios y Administración",
    careers: ["Administración de Empresas", "Ingeniería Comercial", "Contaduría Pública", "Economía", "Marketing y Publicidad", "Auditoría y Finanzas", "Comercio Internacional", "Ingeniería Financiera"],
    gradient: "from-cyan-500 to-sky-600",
    emoji: "📊",
    desc: "Tienes mentalidad estratégica, liderazgo natural y habilidades para gestionar recursos y personas.",
    workDesc: "Gestión empresarial, análisis financiero, marketing, comercio internacional, emprendimiento y consultoría.",
  },
  law: {
    label: "Derecho y Ciencias Jurídicas",
    shortLabel: "Derecho",
    careers: ["Derecho"],
    gradient: "from-slate-500 to-slate-700",
    emoji: "⚖️",
    desc: "Tienes pensamiento crítico, sentido de la justicia y habilidades argumentativas sobresalientes.",
    workDesc: "Litigio, derecho corporativo, notariado, asesoría legal, derechos humanos y gestión pública.",
  },
};

// ── University-Career Map ─────────────────────────────────────────────────────

const uniCareerMap: Record<CareerCat, { abbr: string; name: string; careers: string[] }[]> = {
  tech: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Ingeniería de Sistemas", "Ingeniería Informática", "Ingeniería Mecatrónica", "Ingeniería Electromecánica"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Ingeniería de Software", "Ingeniería en Inteligencia Artificial", "Ingeniería Mecatrónica"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Ingeniería de Sistemas", "Ingeniería Electrónica", "Ingeniería Mecatrónica y Robótica"] },
    { abbr: "UTEPSA", name: "Universidad Tecnológica Privada (UTEPSA)", careers: ["Ingeniería de Sistemas", "Ingeniería Electrónica", "Ingeniería en Redes y Telecomunicaciones"] },
    { abbr: "UPDS", name: "Universidad Privada Domingo Savio", careers: ["Ingeniería de Sistemas", "Ingeniería en Redes y Telecomunicaciones"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Ingeniería de Sistemas"] },
  ],
  science: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Ingeniería Civil", "Ingeniería Industrial", "Ingeniería Agronómica", "Ingeniería Petrolera", "Bioquímica"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Ingeniería Industrial", "Ingeniería Civil"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Ingeniería Civil", "Ingeniería Industrial y de Sistemas", "Ingeniería Económica", "Ingeniería Financiera"] },
    { abbr: "UTEPSA", name: "Universidad Tecnológica Privada (UTEPSA)", careers: ["Ingeniería Industrial"] },
    { abbr: "UPDS", name: "Universidad Privada Domingo Savio", careers: ["Ingeniería Industrial"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Ingeniería Industrial"] },
  ],
  medicine: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Medicina", "Odontología", "Enfermería", "Farmacia", "Bioquímica", "Medicina Veterinaria"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Medicina", "Odontología", "Enfermería", "Kinesiología y Fisioterapia"] },
    { abbr: "UPDS", name: "Universidad Privada Domingo Savio", careers: ["Medicina", "Odontología", "Bioquímica y Farmacia", "Fisioterapia y Kinesiología", "Nutrición y Dietética"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Medicina", "Odontología", "Farmacia"] },
  ],
  education: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Psicología", "Trabajo Social", "Ciencias de la Comunicación"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Psicología"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Psicología", "Comunicación Estratégica"] },
    { abbr: "UTEPSA", name: "Universidad Tecnológica Privada (UTEPSA)", careers: ["Psicología"] },
    { abbr: "UPDS", name: "Universidad Privada Domingo Savio", careers: ["Ciencias de la Comunicación Social"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Psicología"] },
  ],
  arts: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Arquitectura"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Arquitectura", "Diseño Gráfico"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Arquitectura", "Diseño Industrial", "Diseño Gráfico"] },
  ],
  business: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Administración de Empresas", "Contaduría Pública", "Economía", "Ingeniería Comercial"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Administración de Empresas", "Ingeniería Comercial", "Marketing"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Administración de Empresas", "Auditoría y Finanzas", "Comercio Internacional", "Marketing y Publicidad", "Ingeniería Financiera"] },
    { abbr: "UTEPSA", name: "Universidad Tecnológica Privada (UTEPSA)", careers: ["Administración de Empresas", "Contaduría Pública"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Administración de Empresas", "Contaduría Pública"] },
  ],
  law: [
    { abbr: "UAGRM", name: "Universidad Autónoma Gabriel René Moreno", careers: ["Derecho"] },
    { abbr: "UCB", name: "Universidad Católica Boliviana", careers: ["Derecho"] },
    { abbr: "UPSA", name: "Universidad Privada de Santa Cruz de la Sierra (UPSA)", careers: ["Derecho"] },
    { abbr: "UTEPSA", name: "Universidad Tecnológica Privada (UTEPSA)", careers: ["Derecho"] },
    { abbr: "UPDS", name: "Universidad Privada Domingo Savio", careers: ["Derecho"] },
    { abbr: "UDABOL", name: "Universidad de Aquino Bolivia", careers: ["Derecho"] },
  ],
};

// ── Universities ──────────────────────────────────────────────────────────────

const allUniversities = [
  {
    name: "Universidad Autónoma Gabriel René Moreno",
    abbr: "UAGRM",
    type: "Pública",
    gradient: "from-blue-500 to-blue-700",
    desc: "La universidad pública de referencia regional con más de 80,000 estudiantes y la mayor oferta académica disponible.",
    careers: ["Administración de Empresas", "Arquitectura", "Bioquímica", "Ciencias de la Comunicación", "Contaduría Pública", "Derecho", "Economía", "Enfermería", "Farmacia", "Ingeniería Agronómica", "Ingeniería Civil", "Ingeniería Comercial", "Ingeniería de Sistemas", "Ingeniería Electromecánica", "Ingeniería Industrial", "Ingeniería Informática", "Ingeniería Mecatrónica", "Ingeniería Petrolera", "Medicina", "Medicina Veterinaria", "Odontología", "Psicología", "Trabajo Social"],
  },
  {
    name: "Universidad Católica Boliviana",
    abbr: "UCB",
    type: "Privada",
    gradient: "from-indigo-500 to-indigo-700",
    desc: "Universidad privada de prestigio con fuerte énfasis en tecnología de punta, ciencias de la salud y humanidades.",
    careers: ["Medicina", "Odontología", "Kinesiología y Fisioterapia", "Psicología", "Enfermería", "Ingeniería Industrial", "Ingeniería Civil", "Ingeniería Mecatrónica", "Ingeniería de Software", "Ingeniería en Inteligencia Artificial", "Administración de Empresas", "Ingeniería Comercial", "Derecho", "Arquitectura", "Diseño Gráfico", "Marketing"],
  },
  {
    name: "Universidad Privada de Santa Cruz de la Sierra",
    abbr: "UPSA",
    type: "Privada",
    gradient: "from-violet-500 to-purple-700",
    desc: "Reconocida por su excelencia académica y su enfoque en negocios, diseño, derecho y carreras tecnológicas.",
    careers: ["Arquitectura", "Diseño Industrial", "Administración de Empresas", "Auditoría y Finanzas", "Comercio Internacional", "Ingeniería Comercial", "Ingeniería Económica", "Ingeniería Financiera", "Marketing y Publicidad", "Derecho", "Ingeniería Civil", "Ingeniería Electrónica", "Ingeniería Mecatrónica y Robótica", "Ingeniería Industrial y de Sistemas", "Ingeniería de Sistemas", "Comunicación Estratégica", "Diseño Gráfico", "Psicología"],
  },
  {
    name: "Universidad Tecnológica Privada de Santa Cruz",
    abbr: "UTEPSA",
    type: "Privada",
    gradient: "from-rose-500 to-pink-600",
    desc: "Especializada en tecnología y carreras empresariales, con fuerte énfasis en la transformación digital.",
    careers: ["Ingeniería de Sistemas", "Ingeniería Electrónica", "Ingeniería Industrial", "Ingeniería en Redes y Telecomunicaciones", "Administración de Empresas", "Contaduría Pública", "Derecho", "Psicología"],
  },
  {
    name: "Universidad Privada Domingo Savio",
    abbr: "UPDS",
    type: "Privada",
    gradient: "from-amber-500 to-orange-600",
    desc: "Referente en ciencias de la salud con una sólida oferta complementaria de carreras tecnológicas y jurídicas.",
    careers: ["Medicina", "Odontología", "Bioquímica y Farmacia", "Fisioterapia y Kinesiología", "Nutrición y Dietética", "Ingeniería Industrial", "Ingeniería de Sistemas", "Ingeniería en Redes y Telecomunicaciones", "Derecho", "Ciencias de la Comunicación Social"],
  },
  {
    name: "Universidad de Aquino Bolivia",
    abbr: "UDABOL",
    type: "Privada",
    gradient: "from-emerald-500 to-teal-600",
    desc: "Ofrece una amplia cobertura académica en salud, ingeniería, negocios y derecho con atención personalizada.",
    careers: ["Medicina", "Odontología", "Farmacia", "Ingeniería Industrial", "Ingeniería de Sistemas", "Administración de Empresas", "Derecho", "Contaduría Pública", "Psicología"],
  },
];

// ── 30 Questions ──────────────────────────────────────────────────────────────

const questions = [
  { q: "¿Qué actividad disfrutas más en tu tiempo libre?", emoji: "🌟", block: "Intereses y Pasiones", options: [
    { text: "Programar, armar dispositivos o explorar nuevas tecnologías", cat: "tech" as CareerCat },
    { text: "Cuidar a alguien enfermo o hacer voluntariado en salud", cat: "medicine" as CareerCat },
    { text: "Dibujar, diseñar, fotografiar o hacer música", cat: "arts" as CareerCat },
    { text: "Leer sobre negocios, inversiones o emprendimiento", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de contenido consumes con más frecuencia?", emoji: "📱", block: "Intereses y Pasiones", options: [
    { text: "Videos de tecnología, IA, programación o electrónica", cat: "tech" as CareerCat },
    { text: "Documentales científicos, naturaleza o investigación", cat: "science" as CareerCat },
    { text: "Contenido sobre psicología, educación o sociedad", cat: "education" as CareerCat },
    { text: "Noticias de leyes, política, economía o justicia", cat: "law" as CareerCat },
  ]},
  { q: "Si tuvieras un año libre sin obligaciones, ¿qué harías?", emoji: "🗓️", block: "Intereses y Pasiones", options: [
    { text: "Aprender a programar o crear mi propia app o sistema de IA", cat: "tech" as CareerCat },
    { text: "Trabajar como voluntario/a en salud en comunidades que lo necesiten", cat: "medicine" as CareerCat },
    { text: "Crear una obra artística o aprender diseño y arquitectura", cat: "arts" as CareerCat },
    { text: "Lanzar y escalar mi propio negocio o startup", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de problema resolviste con más entusiasmo en tu vida?", emoji: "🧩", block: "Intereses y Pasiones", options: [
    { text: "Un puzzle lógico o matemático muy difícil", cat: "science" as CareerCat },
    { text: "Un conflicto entre personas o ayudar a alguien en crisis emocional", cat: "education" as CareerCat },
    { text: "Crear algo visualmente impactante desde cero", cat: "arts" as CareerCat },
    { text: "Organizar un evento, administrar un presupuesto o negociar", cat: "business" as CareerCat },
  ]},
  { q: "¿Cuál de estas actividades harías voluntariamente sin que te paguen?", emoji: "❤️", block: "Intereses y Pasiones", options: [
    { text: "Programar apps o explorar nuevas tecnologías", cat: "tech" as CareerCat },
    { text: "Atender pacientes o investigar enfermedades y remedios", cat: "medicine" as CareerCat },
    { text: "Diseñar logos, ilustraciones o planos arquitectónicos", cat: "arts" as CareerCat },
    { text: "Desarrollar planes de negocio o analizar mercados", cat: "business" as CareerCat },
  ]},
  { q: "¿Cuál área del conocimiento te genera más curiosidad?", emoji: "🔭", block: "Tipo de Conocimiento", options: [
    { text: "Informática, electrónica, robótica y sistemas inteligentes", cat: "tech" as CareerCat },
    { text: "Biología, química, física y ciencias exactas", cat: "science" as CareerCat },
    { text: "Psicología, sociología y ciencias de la comunicación", cat: "education" as CareerCat },
    { text: "Derecho, filosofía, ética y ciencias políticas", cat: "law" as CareerCat },
  ]},
  { q: "¿Qué asignatura escolar te resultó más interesante?", emoji: "📚", block: "Tipo de Conocimiento", options: [
    { text: "Computación, matemáticas o física", cat: "tech" as CareerCat },
    { text: "Biología, química o anatomía", cat: "science" as CareerCat },
    { text: "Arte, literatura, música o educación visual", cat: "arts" as CareerCat },
    { text: "Economía, emprendimiento o ciencias sociales", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de libro o artículo leerías con gusto en tu tiempo libre?", emoji: "📖", block: "Tipo de Conocimiento", options: [
    { text: "Manual técnico de programación, redes o electrónica", cat: "tech" as CareerCat },
    { text: "Estudio sobre enfermedades, biotecnología o farmacología", cat: "science" as CareerCat },
    { text: "Libro de diseño, arquitectura o historia del arte", cat: "arts" as CareerCat },
    { text: "Caso de éxito empresarial o análisis económico", cat: "business" as CareerCat },
  ]},
  { q: "¿Cuál de estos avances recientes te genera más admiración?", emoji: "💡", block: "Tipo de Conocimiento", options: [
    { text: "Una IA que supera a los humanos en diagnósticos médicos", cat: "tech" as CareerCat },
    { text: "Un tratamiento que cura una enfermedad antes incurable", cat: "medicine" as CareerCat },
    { text: "Un edificio icónico que fusiona naturaleza, arte y tecnología", cat: "arts" as CareerCat },
    { text: "Un modelo económico que redujo la pobreza en un país entero", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de noticias te llaman más la atención?", emoji: "📰", block: "Tipo de Conocimiento", options: [
    { text: "Avances tecnológicos, ciberseguridad, robótica o IA", cat: "tech" as CareerCat },
    { text: "Pandemias, avances médicos o nuevos fármacos", cat: "medicine" as CareerCat },
    { text: "Innovación social, educación o derechos humanos", cat: "education" as CareerCat },
    { text: "Nuevas leyes, mercados financieros o geopolítica", cat: "law" as CareerCat },
  ]},
  { q: "¿Cuál es tu forma preferida de trabajar?", emoji: "⚙️", block: "Forma de Trabajar", options: [
    { text: "Solo/a, con concentración total en sistemas, datos o código", cat: "tech" as CareerCat },
    { text: "Acompañando directamente a personas que necesitan cuidado", cat: "medicine" as CareerCat },
    { text: "Con libertad creativa, explorando sin muchas restricciones", cat: "arts" as CareerCat },
    { text: "Coordinando equipos y tomando decisiones estratégicas", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué entorno de trabajo te imaginas con más entusiasmo?", emoji: "🏢", block: "Forma de Trabajar", options: [
    { text: "Laboratorio tecnológico, servidores o escritorio de desarrollo", cat: "tech" as CareerCat },
    { text: "Hospital, clínica, consultorio o campo de atención en salud", cat: "medicine" as CareerCat },
    { text: "Estudio de diseño, constructora, agencia creativa o galería", cat: "arts" as CareerCat },
    { text: "Oficina ejecutiva, sala de juntas o empresa multinacional", cat: "business" as CareerCat },
  ]},
  { q: "¿Cuándo te sientes más productivo/a y en estado de flujo?", emoji: "🌊", block: "Forma de Trabajar", options: [
    { text: "Cuando descifro un problema técnico que nadie pudo resolver", cat: "tech" as CareerCat },
    { text: "Cuando logro que alguien se sienta mejor o se recupere", cat: "medicine" as CareerCat },
    { text: "Cuando tengo libertad creativa total para diseñar algo", cat: "arts" as CareerCat },
    { text: "Cuando supero una meta de negocio o cierro un trato", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de trabajo te agota más rápidamente?", emoji: "😓", block: "Forma de Trabajar", options: [
    { text: "Atender personas todo el día sin resolver algo concreto", cat: "tech" as CareerCat },
    { text: "Trabajar frente a pantallas sin ningún contacto humano", cat: "medicine" as CareerCat },
    { text: "Hacer tareas repetitivas sin espacio para crear o innovar", cat: "arts" as CareerCat },
    { text: "Ejecutar órdenes sin poder opinar ni tomar ninguna decisión", cat: "law" as CareerCat },
  ]},
  { q: "¿Cuál es tu rol natural dentro de un grupo de trabajo?", emoji: "👥", block: "Forma de Trabajar", options: [
    { text: "El que construye y resuelve los problemas técnicos del equipo", cat: "tech" as CareerCat },
    { text: "El que escucha, media y cuida la armonía del grupo", cat: "education" as CareerCat },
    { text: "El que genera ideas disruptivas y las hace visuales", cat: "arts" as CareerCat },
    { text: "El que organiza, fija metas y toma las riendas del proyecto", cat: "law" as CareerCat },
  ]},
  { q: "¿Cuál consideras tu mayor habilidad natural?", emoji: "💎", block: "Habilidades y Fortalezas", options: [
    { text: "Razonamiento lógico, análisis y resolución de problemas exactos", cat: "science" as CareerCat },
    { text: "Empatía, escucha activa y cuidado genuino de las personas", cat: "medicine" as CareerCat },
    { text: "Creatividad, estética e innovación visual o espacial", cat: "arts" as CareerCat },
    { text: "Persuasión, organización y pensamiento estratégico", cat: "business" as CareerCat },
  ]},
  { q: "¿Para qué te piden ayuda con más frecuencia?", emoji: "🙋", block: "Habilidades y Fortalezas", options: [
    { text: "Resolver problemas tecnológicos, cálculos o análisis de datos", cat: "tech" as CareerCat },
    { text: "Apoyar emocionalmente, orientar o mediar en situaciones difíciles", cat: "education" as CareerCat },
    { text: "Diseñar algo, crear contenido visual o dar ideas creativas", cat: "arts" as CareerCat },
    { text: "Tomar decisiones, planificar actividades o coordinar proyectos", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de habilidad aprendes más rápido y con menos esfuerzo?", emoji: "⚡", block: "Habilidades y Fortalezas", options: [
    { text: "Lenguajes de programación y herramientas digitales o de sistemas", cat: "tech" as CareerCat },
    { text: "Conceptos de salud, bienestar, anatomía o nutrición", cat: "medicine" as CareerCat },
    { text: "Técnicas artísticas, herramientas de diseño o arquitectura", cat: "arts" as CareerCat },
    { text: "Conceptos de economía, finanzas, contabilidad o administración", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de error te resulta más difícil de aceptar en ti mismo/a?", emoji: "😔", block: "Habilidades y Fortalezas", options: [
    { text: "Un error de cálculo o lógica que debí haber evitado", cat: "science" as CareerCat },
    { text: "Descuidar el bienestar de alguien que dependía de mí", cat: "medicine" as CareerCat },
    { text: "Entregar un trabajo visualmente mediocre o sin calidad estética", cat: "arts" as CareerCat },
    { text: "Tomar una mala decisión estratégica o de negocio costosa", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué habilidad te gustaría dominar por completo a lo largo de tu carrera?", emoji: "🎯", block: "Habilidades y Fortalezas", options: [
    { text: "Programación avanzada, inteligencia artificial o desarrollo de sistemas", cat: "tech" as CareerCat },
    { text: "Diagnóstico clínico especializado, cirugía o tratamiento médico", cat: "medicine" as CareerCat },
    { text: "Diseño arquitectónico, gráfico o comunicación visual de alto nivel", cat: "arts" as CareerCat },
    { text: "Gestión financiera, liderazgo ejecutivo y estrategia empresarial", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué es lo más importante para ti en tu vida profesional?", emoji: "⭐", block: "Valores y Motivaciones", options: [
    { text: "Estar siempre en la frontera del avance tecnológico global", cat: "tech" as CareerCat },
    { text: "Tener impacto directo y tangible en la salud de las personas", cat: "medicine" as CareerCat },
    { text: "Dejar una obra creativa que perdure y marque una época", cat: "arts" as CareerCat },
    { text: "Construir un legado empresarial y poder económico duradero", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de impacto quieres tener en el mundo?", emoji: "🌍", block: "Valores y Motivaciones", options: [
    { text: "Crear tecnología que resuelva problemas a escala global", cat: "tech" as CareerCat },
    { text: "Mejorar la salud y calidad de vida de comunidades enteras", cat: "medicine" as CareerCat },
    { text: "Promover la educación, igualdad y bienestar social", cat: "education" as CareerCat },
    { text: "Aplicar la ley y garantizar justicia para todos los ciudadanos", cat: "law" as CareerCat },
  ]},
  { q: "¿Qué te motiva realmente a esforzarte cada día?", emoji: "☀️", block: "Valores y Motivaciones", options: [
    { text: "El desafío intelectual de resolver algo completamente nuevo", cat: "science" as CareerCat },
    { text: "Saber que alguien necesita mi ayuda y yo puedo dársela", cat: "medicine" as CareerCat },
    { text: "La posibilidad de crear algo único que no existía antes", cat: "arts" as CareerCat },
    { text: "Construir algo propio, crecer y superar mis metas ambiciosas", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué principio define mejor tu filosofía de vida?", emoji: "🧭", block: "Valores y Motivaciones", options: [
    { text: "\"El pensamiento científico y analítico es la base del progreso\"", cat: "science" as CareerCat },
    { text: "\"Vivir es servir: la mayor riqueza está en ayudar a los demás\"", cat: "education" as CareerCat },
    { text: "\"La creatividad y la belleza hacen al mundo más humano\"", cat: "arts" as CareerCat },
    { text: "\"El éxito económico y la justicia son los pilares de la sociedad\"", cat: "law" as CareerCat },
  ]},
  { q: "¿Por qué quieres que te recuerden al final de tu vida profesional?", emoji: "🏅", block: "Valores y Motivaciones", options: [
    { text: "Por haber creado una tecnología que cambió la historia", cat: "tech" as CareerCat },
    { text: "Por haber salvado o transformado la vida de muchas personas", cat: "medicine" as CareerCat },
    { text: "Por haber dejado obras hermosas que inspiraron generaciones", cat: "arts" as CareerCat },
    { text: "Por haber construido una empresa o institución que perduró", cat: "business" as CareerCat },
  ]},
  { q: "¿Cómo te imaginas en tu trabajo ideal dentro de 10 años?", emoji: "🔭", block: "Proyección Futura", options: [
    { text: "Liderando un equipo de desarrollo tecnológico o de inteligencia artificial", cat: "tech" as CareerCat },
    { text: "Ejerciendo como médico/a, odontólogo/a o especialista de salud", cat: "medicine" as CareerCat },
    { text: "Dirigiendo proyectos de diseño, arquitectura o comunicación visual", cat: "arts" as CareerCat },
    { text: "Gerenciando mi propia empresa o liderando una gran organización", cat: "business" as CareerCat },
  ]},
  { q: "¿En qué tipo de proyecto soñarías con participar?", emoji: "🚀", block: "Proyección Futura", options: [
    { text: "Crear el sistema de transporte inteligente de mi ciudad", cat: "tech" as CareerCat },
    { text: "Implementar un programa de salud gratuito en comunidades rurales", cat: "medicine" as CareerCat },
    { text: "Diseñar el centro cultural más icónico de tu ciudad", cat: "arts" as CareerCat },
    { text: "Lanzar una empresa que genere cientos de empleos en la región", cat: "business" as CareerCat },
  ]},
  { q: "¿Cuál de estos logros te haría sentir más realizado/a?", emoji: "🏆", block: "Proyección Futura", options: [
    { text: "Publicar un paper científico en una revista internacional reconocida", cat: "science" as CareerCat },
    { text: "Que un paciente en estado crítico logre recuperarse gracias a ti", cat: "medicine" as CareerCat },
    { text: "Ver tu diseño o edificio citado como referencia en libros de arquitectura", cat: "arts" as CareerCat },
    { text: "Que tu empresa sea reconocida como la más innovadora del sector", cat: "business" as CareerCat },
  ]},
  { q: "¿Qué tipo de desafío profesional te emociona más enfrentar?", emoji: "💪", block: "Proyección Futura", options: [
    { text: "Crear un algoritmo que resuelva un problema que nadie antes resolvió", cat: "tech" as CareerCat },
    { text: "Diagnosticar y tratar una enfermedad compleja y de difícil manejo", cat: "medicine" as CareerCat },
    { text: "Transformar un espacio visualmente mediocre en algo memorable", cat: "arts" as CareerCat },
    { text: "Rescatar una empresa en quiebra y convertirla en rentable", cat: "business" as CareerCat },
  ]},
  { q: "Si el dinero no fuera un factor, ¿qué carrera elegirías estudiar?", emoji: "🎓", block: "Proyección Futura", options: [
    { text: "Ingeniería de Sistemas, Inteligencia Artificial o Electrónica", cat: "tech" as CareerCat },
    { text: "Medicina, Odontología, Psicología o Nutrición", cat: "medicine" as CareerCat },
    { text: "Arquitectura, Diseño Gráfico o Diseño Industrial", cat: "arts" as CareerCat },
    { text: "Administración de Empresas, Economía, Derecho o Marketing", cat: "business" as CareerCat },
  ]},
];

// ── Result Calculator ─────────────────────────────────────────────────────────

function calcResult(answers: CareerCat[]): TestResult {
  const appearances = { tech: 0, science: 0, medicine: 0, education: 0, arts: 0, business: 0, law: 0 } as Record<CareerCat, number>;
  questions.forEach((q) => q.options.forEach((o) => appearances[o.cat]++));
  const counts = { tech: 0, science: 0, medicine: 0, education: 0, arts: 0, business: 0, law: 0 } as Record<CareerCat, number>;
  answers.forEach((a) => counts[a]++);
  const scores = Object.fromEntries(
    (Object.entries(counts) as [CareerCat, number][]).map(([cat, n]) => [cat, Math.round((n / appearances[cat]) * 100)])
  ) as Record<CareerCat, number>;
  const sorted = (Object.entries(scores) as [CareerCat, number][]).sort((a, b) => b[1] - a[1]);
  const topCategories = sorted.slice(0, 2).map(([cat]) => cat);
  const topCareers = topCategories.flatMap((cat) => careerData[cat].careers.slice(0, 3));
  const uniRecommendations = uniCareerMap[topCategories[0]].slice(0, 4);
  return { scores, topCategories, topCareers, uniRecommendations };
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<View>("home");
  const [user, setUser] = useState<UserRecord | null>(db.session());
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingView, setPendingView] = useState<View | null>(null);
  const [testStep, setTestStep] = useState(0);
  const [testAnswers, setTestAnswers] = useState<CareerCat[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [regForm, setRegForm] = useState({ fullName: "", age: "", username: "", password: "" });
  const [regError, setRegError] = useState("");

  function nav(v: View) {
    setMenuOpen(false);
    if (v === "test" && !user) { setPendingView("test"); setView("login"); return; }
    if (v === "test") { setTestStep(0); setTestAnswers([]); setSelectedOption(null); }
    setView(v);
  }

  function afterAuth(loggedUser: UserRecord) {
    const target = pendingView ?? "home";
    setPendingView(null);
    if (target === "test") { setTestStep(0); setTestAnswers([]); setSelectedOption(null); }
    setView(target);
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const found = db.users().find((u) => u.username === loginForm.username && u.password === loginForm.password);
    if (!found) { setLoginError("Usuario o contraseña incorrectos."); return; }
    db.login(found); setUser(found); setLoginError(""); setLoginForm({ username: "", password: "" }); afterAuth(found);
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const { fullName, age, username, password } = regForm;
    if (!fullName || !age || !username || !password) { setRegError("Completa todos los campos."); return; }
    const users = db.users();
    if (users.find((u) => u.username === username)) { setRegError("El usuario ya existe."); return; }
    const newUser: UserRecord = { id: Date.now().toString(), fullName, age: parseInt(age), username, password };
    db.save([...users, newUser]); db.login(newUser); setUser(newUser); setRegError("");
    setRegForm({ fullName: "", age: "", username: "", password: "" }); afterAuth(newUser);
  }

  function handleLogout() { db.logout(); setUser(null); setView("home"); setMenuOpen(false); }

  function handleAnswer(cat: CareerCat, idx: number) {
    setSelectedOption(idx);
    setTimeout(() => {
      const newAnswers = [...testAnswers, cat];
      if (testStep === questions.length - 1) {
        const result = calcResult(newAnswers);
        const updatedUser = { ...user!, testResult: result };
        db.save(db.users().map((u) => (u.id === user!.id ? updatedUser : u)));
        db.login(updatedUser); setUser(updatedUser);
        setTestAnswers([]); setTestStep(0); setSelectedOption(null);
        setView("profile");
      } else {
        setTestAnswers(newAnswers); setTestStep(testStep + 1); setSelectedOption(null);
      }
    }, 350);
  }

  const navLinks: { label: string; view: View; icon: React.ReactNode }[] = [
    { label: "Inicio", view: "home", icon: null },
    { label: "Test Vocacional", view: "test", icon: null },
    { label: "Carreras", view: "careers", icon: null },
    { label: "Universidades", view: "universities", icon: null },
    { label: "Becas", view: "scholarships", icon: null },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <button onClick={() => nav("home")} className="flex items-center gap-2 hover:opacity-80 transition-opacity flex-shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-sm text-slate-900 tracking-tight">
                ProyectaTu<span className="text-indigo-600">Futuro</span>
              </span>
            </button>

            {/* Center nav links */}
            <div className="hidden lg:flex items-center gap-0.5">
              {navLinks.map((item) => (
                <button key={item.view} onClick={() => nav(item.view)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    view === item.view
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}>
                  {item.label}
                </button>
              ))}
            </div>

            {/* Right: auth */}
            <div className="hidden lg:flex items-center gap-2">
              {user ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => nav("profile")}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${view === "profile" ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                      <span className="text-xs text-white font-bold">{user.fullName[0].toUpperCase()}</span>
                    </div>
                    {user.fullName.split(" ")[0]}
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors">
                    <LogOut className="w-3.5 h-3.5" />Salir
                  </button>
                </div>
              ) : (
                <>
                  <button onClick={() => nav("login")} className="px-4 py-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-50">
                    Iniciar sesión
                  </button>
                  <button onClick={() => nav("register")} className="px-4 py-1.5 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                    Registrarse
                  </button>
                </>
              )}
            </div>

            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pb-4">
            <div className="flex flex-col gap-1 pt-2">
              {navLinks.map((item) => (
                <button key={item.view} onClick={() => nav(item.view)} className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${view === item.view ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`}>
                  {item.label}
                </button>
              ))}
              <div className="border-t border-slate-100 my-1" />
              {user ? (
                <>
                  <button onClick={() => nav("profile")} className={`flex items-center gap-2 text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${view === "profile" ? "bg-indigo-50 text-indigo-600" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"}`}>
                    <User className="w-4 h-4" />Mi Perfil — {user.fullName.split(" ")[0]}
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4" />Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => nav("login")} className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 transition-colors">Iniciar sesión</button>
                  <button onClick={() => nav("register")} className="text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white mt-1">Registrarse</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <main className="pt-14">
        {view === "home" && <HomePage user={user} onNavigate={nav} />}
        {view === "login" && <AuthPage mode="login" form={loginForm as any} setForm={setLoginForm as any} error={loginError} onSubmit={handleLogin} onSwitch={() => { setLoginError(""); nav("register"); }} />}
        {view === "register" && <AuthPage mode="register" form={regForm as any} setForm={setRegForm as any} error={regError} onSubmit={handleRegister} onSwitch={() => { setRegError(""); nav("login"); }} />}
        {view === "test" && user && <TestPage step={testStep} total={questions.length} question={questions[testStep]} selectedOption={selectedOption} onAnswer={handleAnswer} />}
        {view === "profile" && user && <ProfilePage user={user} onNavigate={nav} />}
        {view === "careers" && <CareersPage />}
        {view === "universities" && <UniversitiesPage />}
        {view === "scholarships" && <ScholarshipsPage />}
      </main>
    </div>
  );
}

// ── Home Page ─────────────────────────────────────────────────────────────────

function HomePage({ user, onNavigate }: { user: UserRecord | null; onNavigate: (v: View) => void }) {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white sm:min-h-[calc(100vh-3.5rem)] sm:flex sm:items-center">

        {/* Imagen — Mobile: define el alto de la sección con su proporción natural (se ve completa) */}
        <div className="relative w-full sm:hidden">
          <ImageWithFallback
            src={heroIllustrationMobile}
            alt="Estudiante con mochila junto a señalización de caminos: Conócete, Explora, Decide, Triunfa"
            className="w-full h-auto block"
          />
        </div>

        {/* Imagen — Desktop: fondo absoluto con overlay degradado suave */}
        <div className="hidden sm:block absolute inset-0">
          <ImageWithFallback
            src={heroIllustration}
            alt="Estudiante con mochila junto a señalización de caminos: Conócete, Explora, Decide, Triunfa"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,white_0%,white_28%,rgba(255,255,255,0.15)_55%,transparent_75%)]" />
        </div>

        {/* Texto — Mobile: superpuesto sobre la zona de cielo de la imagen */}
        <div className="absolute top-0 inset-x-0 sm:hidden px-4 pt-10">
          <div className="max-w-md">
            <h1 className="text-4xl font-extrabold text-white leading-[1.1] mb-4 tracking-tight drop-shadow-sm">
              Descubre tu camino,{" "}
              <span className="text-indigo-600">proyecta tu futuro</span>
            </h1>
            <p className="text-white/90 text-base mb-6 leading-relaxed">
              Realiza nuestro test vocacional, conoce tus habilidades e intereses y encuentra la carrera ideal para ti.
            </p>
            <button
              onClick={() => onNavigate("test")}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 transition-colors shadow-lg"
            >
              Realizar test vocacional
              <ArrowRight className="w-4 h-4" />
            </button>

            {user?.testResult && (
              <div className="mt-4">
                <button onClick={() => onNavigate("profile")} className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 text-white font-semibold text-xs rounded-xl border border-white/30 hover:bg-white/25 transition-colors">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Ver mis resultados →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Texto — Desktop */}
        <div className="hidden sm:block relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-5 tracking-tight">
              Descubre tu camino,{" "}
              <span className="text-indigo-600">proyecta tu futuro</span>
            </h1>
            <p className="text-slate-500 text-lg mb-8 leading-relaxed max-w-lg">
              Realiza nuestro test vocacional, conoce tus habilidades e intereses y encuentra la carrera ideal para ti.
            </p>
            <button
              onClick={() => onNavigate("test")}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-indigo-600 text-white font-bold text-base rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Realizar test vocacional
              <ArrowRight className="w-5 h-5" />
            </button>

            {user?.testResult && (
              <div className="mt-6">
                <button onClick={() => onNavigate("profile")} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-50 text-indigo-700 font-semibold text-sm rounded-xl border border-indigo-100 hover:bg-indigo-100 transition-colors">
                  <CheckCircle className="w-4 h-4" />
                  Ver mis resultados →
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* ¿Qué te ofrecemos? */}
      <section className="bg-slate-50/60 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-8">
            <CheckCircle className="w-5 h-5 text-indigo-600" />
            <h2 className="text-2xl font-extrabold text-slate-900">¿Qué te ofrecemos?</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: <Compass className="w-6 h-6" />, title: "Test vocacional", desc: "Descubre tus intereses, habilidades y aptitudes con nuestro test.", color: "bg-indigo-100 text-indigo-600", action: () => onNavigate("test") },
              { icon: <BookOpen className="w-6 h-6" />, title: "Carreras", desc: "Explora información completa de carreras y campos laborales.", color: "bg-emerald-100 text-emerald-600", action: () => onNavigate("careers") },
              { icon: <Building2 className="w-6 h-6" />, title: "Universidades", desc: "Conoce universidades y sus programas académicos.", color: "bg-violet-100 text-violet-600", action: () => onNavigate("universities") },
              { icon: <Award className="w-6 h-6" />, title: "Becas", desc: "Encuentra becas y apoyos económicos disponibles.", color: "bg-amber-100 text-amber-600", action: () => onNavigate("scholarships") },
              { icon: <Star className="w-6 h-6" />, title: "Recomendaciones", desc: "Recibe recomendaciones personalizadas según tu perfil.", color: "bg-rose-100 text-rose-600", action: () => onNavigate("test") },
            ].map((card, i) => (
              <button key={i} onClick={card.action} className="group text-left bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:shadow-slate-100 hover:-translate-y-0.5 transition-all">
                <div className={`w-11 h-11 rounded-xl ${card.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  {card.icon}
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1.5">{card.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{card.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-6 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-400">
          <div className="flex items-center gap-2 font-bold text-slate-600">
            <Compass className="w-4 h-4 text-indigo-600" />
            ProyectaTuFuturo
          </div>
          <span className="text-xs">© 2025 ProyectaTuFuturo · Orienta tu futuro profesional</span>
          <span className="text-xs">Datos guardados localmente en tu dispositivo</span>
        </div>
      </footer>
    </div>
  );
}

// ── Profile Page ──────────────────────────────────────────────────────────────

function ProfilePage({ user, onNavigate }: { user: UserRecord; onNavigate: (v: View) => void }) {
  const result = user.testResult;
  if (!result) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center px-4 py-16 bg-slate-50/40">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
            <User className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-3">Aún no has realizado el test</h2>
          <p className="text-slate-500 mb-6">Completa el test vocacional para ver tus resultados y recomendaciones personalizadas.</p>
          <button onClick={() => onNavigate("test")} className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
            Realizar el test <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const top = result.topCategories[0];
  const topData = careerData[top];
  const matchScore = Math.min(99, Math.max(70, result.scores[top]));
  const topCareersToShow = result.topCareers.slice(0, 5);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-slate-50/40 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Profile header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
            <span className="text-xl text-white font-black">{user.fullName[0].toUpperCase()}</span>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">Perfil de</p>
            <h1 className="text-lg font-extrabold text-slate-900">{user.fullName}</h1>
          </div>
        </div>

        {/* Result Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100 overflow-hidden">
          {/* Card header */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-slate-900">Resultado del test</h2>
          </div>

          {/* Main result */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left: Profile summary */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="flex items-start gap-4">
                  <div className="text-5xl leading-none flex-shrink-0 mt-1">🏆</div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 font-semibold mb-1">Tu perfil vocacional es:</p>
                    <h3 className="text-xl font-extrabold text-slate-900 leading-snug mb-2">{topData.shortLabel}</h3>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm font-semibold text-slate-500">Coincidencia:</span>
                      <span className="text-2xl font-black text-indigo-600">{matchScore}%</span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${topData.gradient}`}
                        style={{ width: `${matchScore}%` }}
                      />
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">{topData.desc}</p>
                  </div>
                </div>
              </div>

              {/* Right: Recommended careers */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <GraduationCap className="w-4 h-4 text-indigo-500" />
                  <h4 className="text-sm font-extrabold text-slate-800">Carreras recomendadas</h4>
                </div>
                <ul className="space-y-2">
                  {topCareersToShow.map((career, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-slate-700">{career}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Universities */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-500" />
                  <h4 className="text-sm font-extrabold text-slate-800">Universidades recomendadas</h4>
                </div>
                <button onClick={() => onNavigate("universities")} className="text-xs text-indigo-600 font-semibold hover:underline">
                  Ver más universidades →
                </button>
              </div>
              <div className="space-y-2">
                {result.uniRecommendations.map((uni, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs flex-shrink-0 bg-gradient-to-br ${i === 0 ? "from-blue-500 to-indigo-600" : i === 1 ? "from-indigo-500 to-purple-600" : i === 2 ? "from-violet-500 to-purple-700" : "from-emerald-500 to-teal-600"}`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{uni.name}</p>
                      <p className="text-xs text-slate-400">{uni.abbr}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Campo laboral */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  <h4 className="text-sm font-extrabold text-indigo-800">Campo laboral</h4>
                </div>
                <p className="text-sm text-indigo-600 leading-relaxed">{topData.workDesc}</p>
                <button onClick={() => onNavigate("careers")} className="mt-4 w-full py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors">
                  Explorar carreras →
                </button>
              </div>

              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-slate-600" />
                  <h4 className="text-sm font-extrabold text-slate-800">Todas tus áreas</h4>
                </div>
                <div className="space-y-2">
                  {(Object.entries(result.scores) as [CareerCat, number][])
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 4)
                    .map(([cat, score]) => (
                      <div key={cat} className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 w-24 truncate">{careerData[cat].shortLabel}</span>
                        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full bg-gradient-to-r ${careerData[cat].gradient}`} style={{ width: `${Math.min(100, score)}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-600 w-8 text-right">{score}%</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Retake */}
            <button onClick={() => onNavigate("test")} className="mt-5 w-full py-2.5 rounded-xl border-2 border-slate-200 text-sm font-semibold text-slate-500 hover:text-indigo-700 hover:border-indigo-200 hover:bg-indigo-50 transition-all">
              Repetir el test →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Auth Page ─────────────────────────────────────────────────────────────────

function AuthPage({ mode, form, setForm, error, onSubmit, onSwitch }: {
  mode: "login" | "register"; form: Record<string, string>;
  setForm: (f: Record<string, string>) => void;
  error: string; onSubmit: (e: React.FormEvent) => void; onSwitch: () => void;
}) {
  const isLogin = mode === "login";
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-16 bg-slate-50/50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            {isLogin ? <LogIn className="w-7 h-7 text-white" /> : <UserPlus className="w-7 h-7 text-white" />}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">{isLogin ? "Bienvenido de vuelta" : "Crea tu cuenta"}</h1>
          <p className="text-slate-500 mt-1.5 text-sm">{isLogin ? "Inicia sesión para acceder al test y tus resultados" : "Regístrate para guardar tus resultados y recomendaciones"}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-xl shadow-slate-100">
          <form onSubmit={onSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Nombre completo</label>
                  <input type="text" placeholder="Ej: María García López" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Edad</label>
                  <input type="number" placeholder="Ej: 18" min="10" max="100" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all text-sm" />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Usuario</label>
              <input type="text" placeholder="Ej: maria_garcia" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all text-sm" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Contraseña</label>
              <input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all text-sm" />
            </div>
            {error && <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">⚠️ {error}</div>}
            <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 text-sm">
              {isLogin ? "Iniciar sesión" : "Crear cuenta"}
            </button>
          </form>
          <div className="mt-4 text-center text-sm text-slate-500">
            {isLogin ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
            <button onClick={onSwitch} className="text-indigo-600 font-bold hover:underline">{isLogin ? "Regístrate gratis" : "Inicia sesión"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Test Page ─────────────────────────────────────────────────────────────────

function TestPage({ step, total, question, selectedOption, onAnswer }: {
  step: number; total: number; question: typeof questions[0];
  selectedOption: number | null; onAnswer: (cat: CareerCat, idx: number) => void;
}) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center px-4 py-12 bg-slate-50/50">
      <div className="w-full max-w-2xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{question.block}</span>
          <span className="text-xs font-bold text-slate-400">{step + 1} / {total}</span>
        </div>
        <div className="mb-6">
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-700 ease-out" style={{ width: `${(step / total) * 100}%` }} />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-10 shadow-xl shadow-slate-100">
          <div className="text-5xl mb-5 text-center">{question.emoji}</div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 text-center mb-8 leading-snug">{question.q}</h2>
          <div className="flex flex-col gap-3">
            {question.options.map((opt, i) => (
              <button key={i} onClick={() => selectedOption === null && onAnswer(opt.cat, i)} disabled={selectedOption !== null}
                className={`group text-left p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 ${
                  selectedOption === i
                    ? "border-indigo-500 bg-indigo-50 scale-[0.99]"
                    : selectedOption !== null ? "border-slate-100 opacity-30 cursor-default"
                    : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 cursor-pointer hover:shadow-sm"
                }`}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-black flex-shrink-0 transition-all ${selectedOption === i ? "border-indigo-500 bg-indigo-500 text-white" : "border-slate-200 text-slate-400 group-hover:border-indigo-300 group-hover:text-indigo-500"}`}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <span className="font-semibold text-slate-700 text-sm sm:text-base leading-snug">{opt.text}</span>
                  {selectedOption === i && <CheckCircle className="w-5 h-5 text-indigo-500 ml-auto flex-shrink-0" />}
                </div>
              </button>
            ))}
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 mt-4 font-medium">
          Elige la opción que mejor te describe — no hay respuestas correctas o incorrectas
        </p>
      </div>
    </div>
  );
}

// ── Careers Page ──────────────────────────────────────────────────────────────

function CareersPage() {
  const [selected, setSelected] = useState<CareerCat | null>(null);
  const cats = Object.entries(careerData) as [CareerCat, typeof careerData[CareerCat]][];
  return (
    <div className="min-h-[calc(100vh-3.5rem)] py-12 px-4 sm:px-6 bg-slate-50/40">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Explora todas las carreras</h1>
          <p className="text-slate-500">Haz clic en cualquier área para ver las carreras disponibles.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {cats.map(([cat, data]) => (
            <button key={cat} onClick={() => setSelected(selected === cat ? null : cat)}
              className={`text-left rounded-2xl border-2 overflow-hidden transition-all duration-200 hover:shadow-lg hover:shadow-slate-100 ${selected === cat ? "border-indigo-400 shadow-xl shadow-indigo-50" : "border-slate-100 bg-white hover:border-indigo-200 hover:-translate-y-0.5"}`}>
              <div className={`bg-gradient-to-br ${data.gradient} p-5`}>
                <div className="text-3xl mb-2">{data.emoji}</div>
                <h3 className="font-extrabold text-white text-sm leading-snug">{data.label}</h3>
              </div>
              <div className="bg-white p-4">
                <p className="text-slate-500 text-xs mb-3 leading-relaxed">{data.desc}</p>
                {selected === cat ? (
                  <ul className="space-y-2">
                    {data.careers.map((c, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <CheckCircle className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />{c}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-indigo-600 font-bold">{data.careers.length} carrera{data.careers.length !== 1 ? "s" : ""} disponible{data.careers.length !== 1 ? "s" : ""} →</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Universities Page ─────────────────────────────────────────────────────────

function UniversitiesPage() {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="min-h-[calc(100vh-3.5rem)] py-12 px-4 sm:px-6 bg-slate-50/40">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Universidades</h1>
          <p className="text-slate-500">Conoce la oferta académica completa de cada institución.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {allUniversities.map((u) => (
            <div key={u.abbr} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-slate-100 transition-all">
              <div className={`bg-gradient-to-r ${u.gradient} p-6`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold mb-2 ${u.type === "Pública" ? "bg-amber-300/20 text-amber-100 border border-amber-300/30" : "bg-white/15 text-white/80 border border-white/20"}`}>{u.type}</span>
                    <h3 className="font-extrabold text-white text-lg leading-snug">{u.name}</h3>
                    <p className="text-white/50 text-xs font-bold mt-0.5">{u.abbr}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-black text-xs">{u.abbr.slice(0, 3)}</span>
                  </div>
                </div>
                <p className="text-white/60 text-sm mt-3 leading-relaxed">{u.desc}</p>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{u.careers.length} carreras disponibles</span>
                  <button onClick={() => setExpanded(expanded === u.abbr ? null : u.abbr)} className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline">
                    {expanded === u.abbr ? "Ocultar" : "Ver carreras"}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded === u.abbr ? "rotate-180" : ""}`} />
                  </button>
                </div>
                {expanded === u.abbr ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {u.careers.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
                        <CheckCircle className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-700">{c}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {u.careers.slice(0, 4).map((c, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full bg-slate-50 text-slate-600 text-xs font-semibold border border-slate-100">{c}</span>
                    ))}
                    {u.careers.length > 4 && (
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100">+{u.careers.length - 4} más</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Scholarships Page ─────────────────────────────────────────────────────────

const scholarships = [
  { name: "Beca Excelencia Académica", org: "Universidad Autónoma Gabriel René Moreno", amount: "Descuento total en matrícula", deadline: "15 de marzo 2026", requirements: ["Promedio bachillerato ≥ 85/100", "Inscripción en el primer semestre", "Baja situación económica"], gradient: "from-blue-500 to-indigo-600", emoji: "🏅" },
  { name: "Beca Talento Tecnológico", org: "UTEPSA + Empresas Tech", amount: "50% de descuento en toda la carrera", deadline: "30 de abril 2026", requirements: ["Carrera tecnológica o ingeniería", "Prueba de aptitud técnica", "Carta de motivación"], gradient: "from-indigo-500 to-purple-600", emoji: "💻" },
  { name: "Beca Salud Comunitaria", org: "Ministerio de Salud", amount: "Bs. 2,500 mensuales + matrícula", deadline: "1 de mayo 2026", requirements: ["Carrera del área de salud", "Compromiso de trabajo en área rural", "Promedio ≥ 80/100"], gradient: "from-rose-500 to-pink-600", emoji: "🩺" },
  { name: "Beca Mujer STEM", org: "Fundación Innova", amount: "USD 3,000 anuales", deadline: "20 de junio 2026", requirements: ["Identidad femenina", "Carrera STEM o arquitectura", "Ensayo de 400 palabras"], gradient: "from-amber-500 to-orange-500", emoji: "🔬" },
  { name: "Beca Arte y Diseño", org: "Fundación Cultural", amount: "Matrícula cubierta + materiales", deadline: "10 de julio 2026", requirements: ["Arquitectura o Diseño Gráfico/Industrial", "Portfolio de trabajos", "Entrevista creativa"], gradient: "from-violet-500 to-purple-600", emoji: "🎨" },
  { name: "Beca Primera Generación", org: "Red Universidades Privadas", amount: "40% de descuento permanente", deadline: "31 de agosto 2026", requirements: ["Primer universitario en la familia", "Promedio bachillerato ≥ 75/100", "Entrevista personal"], gradient: "from-emerald-500 to-teal-600", emoji: "⭐" },
];

function ScholarshipsPage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] py-12 px-4 sm:px-6 bg-slate-50/40">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Becas Disponibles</h1>
          <p className="text-slate-500">Encuentra financiamiento para tu carrera y haz posible tu futuro universitario.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {scholarships.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-slate-100 transition-all hover:-translate-y-1">
              <div className={`bg-gradient-to-r ${s.gradient} p-5`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{s.emoji}</span>
                  <Award className="w-5 h-5 text-white/40" />
                </div>
                <p className="text-white/60 text-xs font-semibold mb-1">{s.org}</p>
                <h3 className="font-extrabold text-white text-sm leading-snug mb-3">{s.name}</h3>
                <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/20 border border-white/20">
                  <span className="text-white text-xs font-bold">{s.amount}</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4 font-medium">
                  📅 Cierre: <span className="font-bold text-slate-700">{s.deadline}</span>
                </div>
                <p className="text-xs font-black text-slate-700 uppercase tracking-widest mb-3">Requisitos</p>
                <ul className="space-y-2 mb-5">
                  {s.requirements.map((r, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-slate-500">
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />{r}
                    </li>
                  ))}
                </ul>
                <button className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 text-sm font-bold text-slate-600 hover:text-indigo-700 transition-all">
                  Ver más información →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
