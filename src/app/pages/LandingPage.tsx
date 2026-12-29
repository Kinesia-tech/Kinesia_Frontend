import { Link } from "react-router"
import type { BadgeTone, IconName } from "@/shared/ui/types"
import { BrandLogo } from "@/shared/ui/BrandLogo"
import { Icon } from "@/shared/ui/Icon"
import { KinoIllustration } from "@/shared/ui/KinoIllustration"
import { Pill } from "@/shared/ui/Pill"
import {
  CARD_CLASS,
  PAGE_WRAP_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "@/shared/ui/styles"

interface FeatureItem {
  icon: IconName
  title: string
  tag: string
  text: string
  color: string
  tone: BadgeTone
}

const FEATURES: readonly FeatureItem[] = [
  {
    icon: "book",
    title: "Cursos estructurados",
    tag: "Sin presiones",
    text: "Empieza con saludos, explora el alfabeto y avanza a tu ritmo.",
    color: "bg-[#e8f2fc] text-kin",
    tone: "blue",
  },
  {
    icon: "spark",
    title: "Juegos interactivos",
    tag: "Aprende jugando",
    text: "Ejercita la memoria visual, el reconocimiento y el deletreo.",
    color: "bg-[#e2f7f3] text-[#116b62]",
    tone: "mint",
  },
  {
    icon: "camera",
    title: "Práctica con cámara",
    tag: "Próximamente",
    text: "La práctica con IA estará disponible cuando exista un modelo validado. Mientras tanto, puedes avanzar con los juegos disponibles.",
    color: "bg-[#eff6ff] text-kin",
    tone: "blue",
  },
]

interface AudienceItem {
  icon: IconName
  title: string
  text: string
}

const AUDIENCES: readonly AudienceItem[] = [
  {
    icon: "spark",
    title: "Niños y jóvenes",
    text: "Desarrollan inteligencia emocional, empatía temprana y respeto por la diversidad mientras aprenden jugando con Kino.",
  },
  {
    icon: "hand",
    title: "Adultos y familias",
    text: "Crean entornos afectivos seguros donde cada persona puede expresar sus emociones y sentirse realmente escuchada.",
  },
  {
    icon: "community",
    title: "Colegios y comunidades",
    text: "Fortalecen la convivencia y el sentido de pertenencia, transformando el aula en un espacio libre de aislamiento.",
  },
]

/**
 * Portada pública de KINESIA fiel al diseño exportado de Figma.
 */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a href="#main-content" className="skip-link">
        Saltar al contenido
      </a>

      {/* Encabezado público */}
      <header className="border-b border-slate-100">
        <div
          className={`${PAGE_WRAP_CLASS} flex min-h-[76px] items-center justify-between gap-3`}
        >
          <a href="#inicio" aria-label="KINESIA, inicio">
            <BrandLogo />
          </a>

          <nav
            aria-label="Navegación pública"
            className="hidden items-center gap-8 text-sm font-bold text-slate-600 md:flex"
          >
            <a href="#metodo" className="py-4 hover:text-kin">
              Cómo funciona
            </a>
            <a href="#experiencias" className="py-4 hover:text-kin">
              Experiencias
            </a>
          </nav>

          <Link to="/login" viewTransition className={SECONDARY_BUTTON_CLASS}>
            Iniciar sesión
          </Link>
        </div>
      </header>

      <main id="main-content">
        {/* Sección principal (Hero) */}
        <section
          id="inicio"
          className={`${PAGE_WRAP_CLASS} grid items-center gap-10 pb-14 pt-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pb-19 lg:pt-17`}
        >
          <div>
            <Pill tone="mint">
              <span className="size-2 shrink-0 rounded-full bg-kin-turquoise" />
              Empatía, emoción y LSC · Con Kino
            </Pill>

            <h1 className="mt-5 max-w-[540px] text-balance text-[clamp(1.85rem,3.4vw,3rem)] font-extrabold leading-[1.15] tracking-[-0.045em] text-[#0F172A] lg:text-[clamp(2.75rem,3.4vw,3rem)]">
              Detrás de cada seña hay una{" "}
              <span className="text-[#0F4C81]">
                emoción esperando ser comprendida.
              </span>
            </h1>

            <p className="mt-5 max-w-[540px] text-base leading-relaxed text-slate-600 sm:text-lg">
              El lenguaje no solo comunica ideas: construye vínculos, calma la
              distancia y genera pertenencia. Niños y adultos aprendiendo Lengua
              de Señas Colombiana de forma práctica y visual junto a Kino.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/register"
                viewTransition
                className={`${PRIMARY_BUTTON_CLASS} px-5`}
              >
                Empieza a conectar gratis <Icon name="arrow" size={18} />
              </Link>
              <a className={SECONDARY_BUTTON_CLASS} href="#metodo">
                Ver cómo funciona
              </a>
            </div>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-slate-600">
              <span className="text-[#087d75]">
                <Icon name="check" size={18} />
              </span>
              Sin experiencia previa
            </p>
          </div>

          {/* Tarjeta visual de Kino con órbita y etiquetas flotantes */}
          <div className="relative isolate flex min-h-[320px] flex-col items-center justify-end overflow-hidden rounded-[32px] border border-[#d9eafa] bg-[#edf6ff] px-4 pt-14 sm:min-h-[420px]">
            <svg
              className="pointer-events-none absolute inset-0 size-full"
              viewBox="0 0 520 460"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <circle cx="264" cy="250" r="185" fill="#dfedfd" />
              <circle
                cx="264"
                cy="250"
                r="211"
                fill="none"
                stroke="#c8e1f6"
                strokeDasharray="5 9"
              />
              <circle cx="90" cy="135" r="7" fill="#2ec4b6" />
              <path
                d="M418 133v23m-12-12h24"
                stroke="#1e88e5"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M112 311v18m-9-9h18"
                stroke="#00a896"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="451" cy="305" r="7" fill="#ffc857" />
            </svg>

            <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-2 text-xs font-extrabold text-kin sm:left-6 sm:top-6">
              01 / TU GUÍA VISUAL
            </span>
            <span className="absolute right-4 top-14 z-10 rounded-2xl rounded-bl-sm border border-blue-100 bg-white px-4 py-2 text-sm font-extrabold text-kin shadow-sm sm:right-7 sm:top-14">
              ¡Hola, soy Kino!
            </span>

            <KinoIllustration
              eager
              className="relative z-0 mt-10 w-[min(83%,370px)] object-contain drop-shadow-[0_12px_20px_#0f4c8120]"
            />

            <p className="relative z-10 -mt-4 mb-4 flex max-w-[290px] items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm font-semibold leading-snug text-kin shadow-sm sm:mb-5">
              <span className="shrink-0 text-[#087d75]">
                <Icon name="hand" size={18} />
              </span>
              Expresar lo que sientes también se aprende con las manos
            </p>
          </div>
        </section>

        {/* El método KINESIA */}
        <section
          id="metodo"
          aria-labelledby="metodo-title"
          className="scroll-mt-6 border-y border-slate-200 bg-slate-50 py-14 sm:py-18"
        >
          <div className={PAGE_WRAP_CLASS}>
            <div className="mb-8">
              <p className="text-sm font-extrabold text-kin">
                EL MÉTODO KINESIA
              </p>
              <h2
                id="metodo-title"
                className="mt-2 text-3xl font-extrabold tracking-tight"
              >
                Tres formas de aprender
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className={`${CARD_CLASS} p-6 shadow-[0_8px_24px_#0f4c810a] sm:p-7`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`grid size-11 place-items-center rounded-xl ${feature.color}`}
                    >
                      <Icon name={feature.icon} />
                    </span>
                    <Pill tone={feature.tone}>{feature.tag}</Pill>
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Experiencias / Audiencias */}
        <section
          id="experiencias"
          aria-labelledby="experiencias-title"
          className={`${PAGE_WRAP_CLASS} scroll-mt-6 py-14 sm:py-18`}
        >
          <p className="text-sm font-extrabold text-kin">
            APRENDER TAMBIÉN ES INCLUIR
          </p>
          <h2
            id="experiencias-title"
            className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            ¿Cómo transforma KINESIA tus espacios?
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {AUDIENCES.map((item) => (
              <article
                key={item.title}
                className={`${CARD_CLASS} flex items-start gap-4 p-5 sm:p-6`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eff6ff] text-kin">
                  <Icon name={item.icon} />
                </span>
                <div>
                  <h3 className="font-extrabold text-slate-800">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Banner de cierre */}
        <section aria-labelledby="cierre-title" className="bg-kin text-white">
          <div
            className={`${PAGE_WRAP_CLASS} grid items-center gap-5 pt-10 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] sm:gap-10 sm:pt-8`}
          >
            <div className="sm:py-8">
              <h2
                id="cierre-title"
                className="max-w-[690px] text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
              >
                Nadie debería sentir el silencio de no ser comprendido. ¿Das el
                primer paso hoy?
              </h2>
              <Link
                to="/register"
                viewTransition
                className={`${SECONDARY_BUTTON_CLASS} mt-6 border-transparent focus-visible:outline-white`}
              >
                Crear cuenta gratis <Icon name="arrow" size={18} />
              </Link>
            </div>

            <KinoIllustration
              mood="celebra"
              className="w-[min(75%,260px)] self-end justify-self-center object-contain"
            />
          </div>
        </section>
      </main>

      {/* Pie de página */}
      <footer className="bg-[#102d49] text-white">
        <div
          className={`${PAGE_WRAP_CLASS} grid gap-8 py-10 sm:grid-cols-[1.5fr_1fr_1fr]`}
        >
          <div>
            <BrandLogo light />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-200">
              Abrimos más formas de conversar con respeto por la comunidad sorda
              colombiana.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-extrabold">Explora</h2>
            <a
              href="#metodo"
              className="flex min-h-11 items-center text-sm text-slate-200 hover:underline"
            >
              Cómo funciona
            </a>
            <Link
              to="/login"
              viewTransition
              className="flex min-h-11 items-center text-left text-sm text-slate-200 hover:underline"
            >
              Entrar a mi espacio
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-extrabold">Tu cuenta</h2>
            <Link
              to="/register"
              viewTransition
              className="flex min-h-11 items-center text-sm text-slate-200 hover:underline"
            >
              Crear cuenta
            </Link>
            <Link
              to="/login"
              viewTransition
              className="flex min-h-11 items-center text-sm text-slate-200 hover:underline"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>

        <div className="border-t border-white/20">
          <div
            className={`${PAGE_WRAP_CLASS} flex flex-wrap items-center justify-between gap-4 py-5 text-sm text-slate-200`}
          >
            <span>KINESIA · Lengua de Señas Colombiana</span>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/terminos"
                className="text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline"
              >
                Términos y Condiciones
              </Link>
              <Link
                to="/privacidad"
                className="text-sm text-slate-200 underline-offset-4 hover:text-white hover:underline"
              >
                Política de Privacidad
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
