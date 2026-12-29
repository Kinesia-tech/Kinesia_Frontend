import { useState } from "react"
import { useRemote } from "@/features/workspace/application/useRemote"
import {
  GAME_LABELS,
  type AnswerReceipt,
  type Category,
  type Content,
  type GameType,
  type Level,
  type Page,
  type Progress,
  type Round,
} from "@/features/workspace/domain/contracts"
import { request } from "@/features/workspace/application/gateway"
import {
  ActionForm,
  DataTable,
  Empty,
  Loading,
  Modal,
  Notice,
  Panel,
} from "@/features/workspace/presentation/components"
import { date, text } from "@/features/workspace/presentation/form-values"

export function Video({
  url,
  onExpired,
  onEnded,
}: {
  url: string
  onExpired?: () => void
  onEnded?: () => void
}) {
  const [failed, setFailed] = useState(false),
    [speed, setSpeed] = useState(1)
  return (
    <div className="real-video">
      <video
        key={url}
        src={url}
        controls
        autoPlay
        muted
        loop={!onEnded}
        onEnded={onEnded}
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        onLoadedData={() => setFailed(false)}
        ref={(video) => {
          if (video) video.playbackRate = speed
        }}
        aria-label="Video de la seña"
      />
      <label>
        Velocidad{" "}
        <select
          aria-label="Velocidad del video"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          {[0.5, 0.75, 1].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
      </label>
      {failed && (
        <Notice error>
          No pudimos reproducir el video.{" "}
          {onExpired && (
            <button className="real-link" onClick={onExpired}>
              Renovar el enlace
            </button>
          )}
        </Notice>
      )}
    </div>
  )
}
export function SpellingSequence({ urls }: { urls: string[] }) {
  const [index, setIndex] = useState(0)
  return (
    <section aria-label="Secuencia de deletreo">
      <p aria-live="polite">
        Letra {index + 1} de {urls.length}
      </p>
      <Video
        url={urls[index]}
        onEnded={() => setIndex((i) => Math.min(i + 1, urls.length - 1))}
      />
      <div className="real-inline">
        <button
          className="real-button secondary"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
        >
          Letra anterior
        </button>
        <button
          className="real-button secondary"
          disabled={index === urls.length - 1}
          onClick={() => setIndex((i) => i + 1)}
        >
          Letra siguiente
        </button>
        <button className="real-button secondary" onClick={() => setIndex(0)}>
          Repetir desde el inicio
        </button>
      </div>
    </section>
  )
}
const GAME_REQUIREMENTS: Record<GameType, string> = {
  PAIRS:
    "Requiere al menos 7 señas con video publicadas en este nivel para armar el tablero de parejas.",
  MULTIPLE_CHOICE:
    "Requiere al menos 7 señas con video publicadas en este nivel para generar las preguntas y opciones.",
  SPELLING:
    "Requiere al menos 7 palabras publicadas (de 3 a 12 letras) junto con los videos de cada letra del abecedario.",
  PHRASE_BUILDER:
    "Requiere al menos 7 frases publicadas en LSC con sus señas componentes validadas.",
}

export function Learning({
  tab,
  revision,
  changed,
}: {
  tab: string
  revision: number
  changed: () => void
}) {
  const levels = useRemote<Level[]>("/learning/levels", revision),
    progress = useRemote<Progress>("/progress/me", revision)
  const [levelCode, setLevelCode] = useState("BASIC"),
    [openedLevelCode, setOpenedLevelCode] = useState<string | null>(null),
    [categoryFilter, setCategoryFilter] = useState<string>("ALL"),
    [unavailableNotice, setUnavailableNotice] = useState<{
      title: string
      detail: string
    } | null>(null),
    [search, setSearch] = useState(""),
    [selected, setSelected] = useState<Content | null>(null)
  const [round, setRound] = useState<Round | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("")
  const activeLevelCode = openedLevelCode ?? levelCode
  const categories = useRemote<Category[]>(
    `/categories?level=${activeLevelCode}`,
    revision,
  )
  const categoryParam =
    openedLevelCode && categoryFilter !== "ALL"
      ? `&categoryId=${encodeURIComponent(categoryFilter)}`
      : ""
  const contents = useRemote<Page<Content>>(
    `/contents?level=${activeLevelCode}&pageSize=100&search=${encodeURIComponent(openedLevelCode ? "" : search)}${tab === "alphabet" ? "&type=LETTER" : ""}${categoryParam}`,
    revision,
  )
  const [page, setPage] = useState(1)
  const additional = useRemote<Page<Content>>(
    page > 1
      ? `/contents?level=${levelCode}&pageSize=100&page=${page}&search=${encodeURIComponent(search)}${tab === "alphabet" ? "&type=LETTER" : ""}`
      : null,
    revision,
  )
  const displayed = page === 1 ? contents : additional
  async function start(gameType: GameType) {
    setBusy(true)
    setError("")
    try {
      setRound(
        await request<Round>("/game-rounds", "POST", { gameType, levelCode }),
      )
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }
  if (round)
    return (
      <GamePlayer
        initial={round}
        onExit={() => {
          setRound(null)
          changed()
        }}
      />
    )
  if (levels.loading) return <Loading />
  if (levels.error) return <Notice error>{levels.error}</Notice>

  const openedLevel = openedLevelCode
    ? (levels.data?.find((l) => l.code === openedLevelCode) ?? null)
    : null
  const openedLevelIndex = openedLevel
    ? (levels.data?.findIndex((l) => l.code === openedLevel.code) ?? 0)
    : 0

  function openLevel(level: Level) {
    if (!level.unlocked) return
    setLevelCode(level.code)
    setCategoryFilter("ALL")
    setOpenedLevelCode(level.code)
  }

  function renderGamesGrid(targetLevelCode: string) {
    const level = levels.data?.find((l) => l.code === targetLevelCode)
    return (
      <div className="real-game-grid">
        {Object.entries(GAME_LABELS).map(([type, label]) => {
          const gameType = type as GameType
          const available = Boolean(
            level?.unlocked &&
              level.games.find((g) => g.type === gameType)?.available,
          )
          return (
            <article
              className={`real-game ${available ? "is-ready" : "is-unavailable"}`}
              key={type}
            >
              <div className="real-card-top">
                <span className="real-game-symbol" aria-hidden="true">
                  {type === "PAIRS"
                    ? "▦"
                    : type === "MULTIPLE_CHOICE"
                      ? "◉"
                      : type === "SPELLING"
                        ? "Aa"
                        : "▤"}
                </span>
                <span
                  className={`real-corner-badge ${
                    available
                      ? "is-ready"
                      : level?.unlocked
                        ? "is-pending"
                        : "is-locked"
                  }`}
                >
                  {available
                    ? "Disponible"
                    : level?.unlocked
                      ? "No disponible por ahora"
                      : "Nivel bloqueado"}
                </span>
              </div>
              <h3>{label}</h3>
              <p>
                7 {type === "PAIRS" ? "parejas" : "preguntas"} · Puntaje y
                progreso guardados
              </p>
              {available ? (
                <button
                  type="button"
                  className="real-button"
                  disabled={busy}
                  onClick={() => void start(gameType)}
                >
                  Jugar
                </button>
              ) : (
                <button
                  type="button"
                  className="real-button secondary"
                  onClick={() =>
                    setUnavailableNotice({
                      title: `${label} · ${level?.name ?? "Nivel"}`,
                      detail: level?.unlocked
                        ? `${GAME_REQUIREMENTS[gameType]} Actualmente este nivel tiene ${level.totalContents} contenidos publicados en el servidor.`
                        : "Primero debes completar al menos el 80% del nivel anterior para desbloquear este juego.",
                    })
                  }
                >
                  Jugar
                </button>
              )}
            </article>
          )
        })}
        <article className="real-game is-locked">
          <div className="real-card-top">
            <span className="real-game-symbol is-muted" aria-hidden="true">
              ◎
            </span>
            <span className="real-corner-badge is-pending">
              No disponible por ahora
            </span>
          </div>
          <h3>Imita el modelo</h3>
          <p>
            La práctica con cámara e inteligencia artificial estará activa
            cuando el modelo de reconocimiento esté validado. No afecta tu
            avance.
          </p>
          <button className="real-button" disabled>
            IA no disponible
          </button>
        </article>
      </div>
    )
  }

  return (
    <>
      {tab === "home" && !openedLevel && (
        <>
          <section className="real-welcome">
            <div>
              <span className="real-eyebrow">TU CAMINO DE APRENDIZAJE</span>
              <h1>Cada seña abre una puerta.</h1>
              <p>
                Explora, practica y sigue avanzando. Tu progreso se guarda en tu
                cuenta.
              </p>
            </div>
            <img src="/kinesia/kino.webp" alt="Kino te acompaña a aprender" />
          </section>
          <div className="real-metrics">
            <article>
              <span>Rondas completadas</span>
              <strong>{progress.data?.completedRounds ?? "—"}</strong>
            </article>
            <article>
              <span>Puntaje promedio</span>
              <strong>
                {progress.data?.averageScore ?? "—"}
                <small>/100</small>
              </strong>
            </article>
            <article>
              <span>Señas dominadas</span>
              <strong>
                {levels.data?.reduce((sum, l) => sum + l.masteredContents, 0) ??
                  0}
              </strong>
            </article>
          </div>
        </>
      )}
      {(tab === "home" || tab === "games") && openedLevel && (
        <>
          <div>
            <button
              type="button"
              className="real-link real-back-link"
              onClick={() => setOpenedLevelCode(null)}
            >
              ← Volver a tu ruta
            </button>
          </div>

          <Panel
            title={`Nivel 0${openedLevelIndex + 1} · ${openedLevel.name}`}
            extra={
              <span
                className={`real-corner-badge ${
                  openedLevel.totalContents > 0 ? "is-ready" : "is-pending"
                }`}
              >
                {openedLevel.totalContents > 0
                  ? `${openedLevel.totalContents} señas disponibles`
                  : "No disponible por ahora"}
              </span>
            }
          >
            <div className="real-level-detail-summary">
              <div>
                <p className="real-muted">
                  Explora las categorías y señas de este nivel antes de poner a
                  prueba tu memoria en los juegos.
                </p>
                {!!categories.data?.length && (
                  <div
                    className="real-category-chips"
                    role="tablist"
                    aria-label="Categorías del nivel"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={categoryFilter === "ALL"}
                      className={`real-chip ${categoryFilter === "ALL" ? "is-active" : ""}`}
                      onClick={() => setCategoryFilter("ALL")}
                    >
                      Todas las categorías
                    </button>
                    {categories.data.map((cat) => (
                      <button
                        type="button"
                        role="tab"
                        key={cat.id}
                        aria-selected={categoryFilter === cat.id}
                        className={`real-chip ${categoryFilter === cat.id ? "is-active" : ""}`}
                        onClick={() => setCategoryFilter(cat.id)}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="real-level-detail-progress">
                <span>
                  {openedLevel.masteredPercent}% dominado ·{" "}
                  {openedLevel.masteredContents}/{openedLevel.totalContents}
                </span>
                <progress
                  value={openedLevel.masteredPercent}
                  max={100}
                  aria-label={`Progreso de ${openedLevel.name}`}
                />
              </div>
            </div>

            {contents.loading ? (
              <Loading />
            ) : contents.error ? (
              <Notice error>{contents.error}</Notice>
            ) : contents.data?.items.length ? (
              <div className="real-content-grid">
                {contents.data.items.map((c) => (
                  <button
                    type="button"
                    className="real-content-card"
                    key={c.id}
                    onClick={() => setSelected(c)}
                  >
                    {c.thumbnailUrl ? (
                      <img src={c.thumbnailUrl} alt="" />
                    ) : (
                      <span aria-hidden="true">✋</span>
                    )}
                    <strong>{c.label}</strong>
                    <small>
                      {c.progress?.mastered
                        ? "Dominada"
                        : c.progress?.practiced
                          ? "Practicada"
                          : "Ver video de la seña"}
                    </small>
                  </button>
                ))}
              </div>
            ) : (
              <div className="real-unavailable-box">
                <img
                  src="/kinesia/anima.webp"
                  alt="Kino preparándose para enseñarte"
                />
                <div>
                  <span className="real-corner-badge is-pending">
                    No disponible por ahora
                  </span>
                  <h3>
                    Las lecciones en video de {openedLevel.name} están en
                    preparación
                  </h3>
                  <p className="real-muted">
                    {categories.data?.length
                      ? `Las categorías (${categories.data.map((c) => c.name).join(", ")}) ya están configuradas, pero aún no se han publicado videos validados en el servidor para esta sección.`
                      : "Todavía no se han publicado videos validados en el servidor para este nivel."}
                  </p>
                </div>
              </div>
            )}
          </Panel>

          <Panel title={`Juegos · ${openedLevel.name}`}>
            {renderGamesGrid(openedLevel.code)}
            {error && <Notice error>{error}</Notice>}
          </Panel>
        </>
      )}
      {(tab === "home" || tab === "games") && !openedLevel && (
        <>
          <Panel title="Tu ruta, paso a paso">
            <div className="real-level-grid">
              {levels.data?.map((level, index) => {
                const hasContent = level.totalContents > 0
                return (
                  <article
                    className={`real-level ${
                      level.unlocked ? "is-interactive" : "is-locked"
                    } ${levelCode === level.code && level.unlocked ? "is-selected" : ""}`}
                    key={level.id}
                    onClick={() => {
                      if (level.unlocked) openLevel(level)
                    }}
                  >
                    <div className="real-card-top">
                      <span className="real-level-number">0{index + 1}</span>
                      <span
                        className={`real-corner-badge ${
                          !level.unlocked
                            ? "is-locked"
                            : hasContent
                              ? "is-ready"
                              : "is-pending"
                        }`}
                      >
                        {!level.unlocked
                          ? "Bloqueado"
                          : hasContent
                            ? "Disponible"
                            : "Sin contenido por ahora"}
                      </span>
                    </div>
                    <h3>{level.name}</h3>
                    <p>
                      {hasContent
                        ? `${level.totalContents} contenidos publicados`
                        : "Videos en preparación"}
                    </p>
                    <progress
                      value={level.masteredPercent}
                      max={100}
                      aria-label={`Progreso de ${level.name}`}
                    />
                    <p>
                      {level.masteredPercent}% dominado ·{" "}
                      {level.masteredContents}/{level.totalContents}
                    </p>
                    <button
                      type="button"
                      className={
                        level.unlocked ? "real-button" : "real-button secondary"
                      }
                      onClick={(event) => {
                        event.stopPropagation()
                        openLevel(level)
                      }}
                      disabled={!level.unlocked}
                    >
                      {level.unlocked
                        ? "Abrir nivel"
                        : "Completa el 80% del nivel anterior"}
                    </button>
                  </article>
                )
              })}
            </div>
          </Panel>
          <Panel
            title={`Juegos · ${levels.data?.find((l) => l.code === levelCode)?.name ?? "Básico"}`}
          >
            {renderGamesGrid(levelCode)}
            {error && <Notice error>{error}</Notice>}
          </Panel>
          {!!progress.data?.activeRounds.length && (
            <Panel title="Continúa donde quedaste">
              <div className="real-inline">
                {progress.data.activeRounds.map((r) => (
                  <button
                    key={r.id}
                    className="real-button secondary"
                    onClick={() => setRound(r)}
                  >
                    Continuar {GAME_LABELS[r.gameType]}
                  </button>
                ))}
              </div>
            </Panel>
          )}
        </>
      )}
      {(tab === "dictionary" || tab === "alphabet") && (
        <Panel
          title={tab === "alphabet" ? "Abecedario LSC" : "Diccionario de señas"}
        >
          <div className="real-filters">
            <label>
              Nivel
              <select
                value={levelCode}
                onChange={(e) => {
                  setLevelCode(e.target.value)
                  setPage(1)
                }}
              >
                {levels.data?.map((l) => (
                  <option value={l.code} key={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <ActionForm
              label="Buscar"
              onSubmit={async (form) => {
                setSearch(text(form, "search"))
                setPage(1)
              }}
              reset={false}
            >
              <label className="real-field">
                <span>Buscar una seña</span>
                <input
                  name="search"
                  type="search"
                  placeholder="Escribe una palabra"
                />
              </label>
            </ActionForm>
          </div>
          <p className="real-muted">
            {categories.data?.map((c) => c.name).join(" · ")}
          </p>
          {displayed.loading ? (
            <Loading />
          ) : displayed.error ? (
            <Notice error>{displayed.error}</Notice>
          ) : displayed.data?.items.length ? (
            <div className="real-content-grid">
              {displayed.data.items.map((c) => (
                <button
                  className="real-content-card"
                  key={c.id}
                  onClick={() => setSelected(c)}
                >
                  {c.thumbnailUrl ? (
                    <img src={c.thumbnailUrl} alt="" />
                  ) : (
                    <span aria-hidden="true">✋</span>
                  )}
                  <strong>{c.label}</strong>
                  <small>
                    {c.progress?.mastered
                      ? "Dominada"
                      : c.progress?.practiced
                        ? "Practicada"
                        : "Explorar seña"}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <Empty>
              Todavía no hay contenido publicado en esta sección. Aparecerá aquí
              cuando esté listo.
            </Empty>
          )}
          {(displayed.data?.total ?? 0) > 100 && (
            <div className="real-inline">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </button>
              <span>Página {page}</span>
              <button
                disabled={page * 100 >= (displayed.data?.total ?? 0)}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </Panel>
      )}
      {tab === "progress" && (
        <Panel title="Tu progreso real">
          {progress.loading ? (
            <Loading />
          ) : progress.error ? (
            <Notice error>{progress.error}</Notice>
          ) : (
            <>
              <p>
                Las rondas completadas alimentan tu progreso. La práctica del
                diccionario se registra por separado.
              </p>
              <DataTable
                headers={["Juego", "Puntaje", "Fecha"]}
                rows={(progress.data?.recentRounds ?? []).map((r) => [
                  GAME_LABELS[r.gameType],
                  `${r.score}/100`,
                  date(r.completedAt),
                ])}
              />
            </>
          )}
        </Panel>
      )}
      {unavailableNotice && (
        <Modal
          title="Función no disponible por ahora"
          eyebrow={unavailableNotice.title.toUpperCase()}
          narrow
          onClose={() => setUnavailableNotice(null)}
        >
          <div className="real-unavailable-modal-body">
            <span className="real-corner-badge is-pending">
              No disponible por ahora
            </span>
            <p className="real-muted">{unavailableNotice.detail}</p>
          </div>
          <div className="real-modal-actions">
            <button
              type="button"
              className="real-button"
              onClick={() => setUnavailableNotice(null)}
            >
              Entendido
            </button>
          </div>
        </Modal>
      )}
      {selected && (
        <Modal
          title={selected.label}
          eyebrow="SEÑA EN LENGUA DE SEÑAS COLOMBIANA"
          onClose={() => {
            setSelected(null)
            setError("")
          }}
        >
          {selected.videoUrl ? (
            <Video
              url={selected.videoUrl}
              onExpired={() => {
                void request<Content>(`/contents/${selected.id}`)
                  .then(setSelected)
                  .catch((cause) => setError((cause as Error).message))
              }}
            />
          ) : (
            <Notice>El video aún no está disponible.</Notice>
          )}
          {error && <Notice error>{error}</Notice>}
          <ActionForm
            label="Marcar como practicada"
            onCancel={() => {
              setSelected(null)
              setError("")
            }}
            cancelLabel="Cerrar"
            onSubmit={async () => {
              await request(`/contents/${selected.id}/practice`, "POST")
              changed()
            }}
          />
        </Modal>
      )}
    </>
  )
}

export function GamePlayer({
  initial,
  onExit,
}: {
  initial: Round
  onExit: () => void
}) {
  const [round, setRound] = useState(initial),
    [receipt, setReceipt] = useState<AnswerReceipt | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false)
  const [cards, setCards] = useState<string[]>([]),
    [tiles, setTiles] = useState<string[]>([]),
    [hintQuestionId, setHintQuestionId] = useState<string | null>(null)
  const question = round.questions.find(
    (q) => q.id === round.pendingQuestionIds[0],
  )
  async function answer(body: object) {
    setBusy(true)
    setError("")
    try {
      setReceipt(
        await request<AnswerReceipt>(
          `/game-rounds/${round.id}/answers`,
          "POST",
          body,
        ),
      )
      setRound(await request<Round>(`/game-rounds/${round.id}`))
      setCards([])
      setTiles([])
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }
  if (round.result)
    return (
      <Panel title="Ronda completada">
        <div className="real-score">
          {round.result.score}
          <small>/100</small>
        </div>
        <p>
          {round.result.firstTryCorrect} aciertos al primer intento ·{" "}
          {round.result.secondTryCorrect} en segunda oportunidad
        </p>
        {round.result.unlockedLevel && (
          <Notice>¡Desbloqueaste el siguiente nivel!</Notice>
        )}
        {!!round.result.newlyMastered.length && (
          <Notice>
            Nuevas señas dominadas:{" "}
            {round.result.newlyMastered.map((c) => c.label).join(", ")}
          </Notice>
        )}
        {round.result.assignment && (
          <Notice>
            Tarea: {round.result.assignment.score}/100 ·{" "}
            {round.result.assignment.status}
          </Notice>
        )}
        <button className="real-button" onClick={onExit}>
          Volver a mis juegos
        </button>
      </Panel>
    )
  return (
    <Panel
      title={GAME_LABELS[round.gameType]}
      extra={
        <button className="real-link" onClick={onExit}>
          Salir y continuar después
        </button>
      }
    >
      <p className="real-muted">
        {round.gameType === "PAIRS"
          ? "Encuentra las siete parejas."
          : `Pregunta ${round.questions.findIndex((q) => q.id === question?.id) + 1} de 7. Las falladas se repiten al final.`}{" "}
        La ronda vence en 60 minutos.
      </p>
      {error && <Notice error>{error}</Notice>}
      {receipt && (
        <Notice>
          {receipt.isCorrect
            ? `¡Bien hecho! ${receipt.points ?? 0} puntos.`
            : receipt.correctAnswer
              ? `La respuesta era: ${receipt.correctAnswer}`
              : "Sigue intentando. Si es una pregunta, tendrás otra oportunidad al final."}
        </Notice>
      )}
      {round.gameType === "PAIRS" ? (
        <>
          <div className="real-pairs">
            {round.cards?.map((card) => (
              <button
                className={`real-pair ${cards.includes(card.id) || card.matched ? "is-open" : ""}`}
                key={card.id}
                disabled={busy || card.matched}
                aria-label={
                  card.matched
                    ? "Pareja resuelta"
                    : `Descubrir carta ${round.cards!.indexOf(card) + 1}`
                }
                onClick={() =>
                  setCards((previous) =>
                    previous.includes(card.id)
                      ? previous.filter((id) => id !== card.id)
                      : previous.length < 2
                        ? [...previous, card.id]
                        : previous,
                  )
                }
              >
                {cards.includes(card.id) || card.matched ? (
                  card.kind === "SIGN" ? (
                    <video
                      src={card.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      aria-label="Seña de la carta"
                    />
                  ) : (
                    card.label
                  )
                ) : (
                  "?"
                )}
              </button>
            ))}
          </div>
          <button
            className="real-button"
            disabled={busy || cards.length !== 2}
            onClick={() => void answer({ cardIds: cards })}
          >
            Comprobar pareja
          </button>
        </>
      ) : (
        question && (
          <>
            {question.videoUrl && <Video url={question.videoUrl} />}
            {question.letterVideoUrls && (
              <SpellingSequence
                key={question.id}
                urls={question.letterVideoUrls}
              />
            )}
            {question.options && (
              <div className="real-options">
                {question.options.map((option) => (
                  <button
                    disabled={busy}
                    className="real-button secondary"
                    key={option.id}
                    onClick={() =>
                      void answer({
                        questionId: question.id,
                        optionId: option.id,
                      })
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
            {question.letterVideoUrls && (
              <ActionForm
                key={question.id}
                label="Comprobar palabra"
                onSubmit={(form) =>
                  answer({
                    questionId: question.id,
                    text: text(form, "answer"),
                  })
                }
              >
                {question.firstLetter && (
                  <div>
                    <button
                      type="button"
                      className="real-link"
                      onClick={() => setHintQuestionId(question.id)}
                    >
                      Ver primera letra
                    </button>
                    {hintQuestionId === question.id && (
                      <p role="status">Primera letra: {question.firstLetter}</p>
                    )}
                  </div>
                )}
                <label className="real-field">
                  <span>¿Qué palabra viste?</span>
                  <input name="answer" required autoComplete="off" />
                </label>
              </ActionForm>
            )}
            {question.tiles && (
              <>
                <p>Construye la frase en el orden que viste.</p>
                <div className="real-options">
                  {question.tiles.map((tile) => (
                    <button
                      key={tile.id}
                      disabled={busy || tiles.includes(tile.id)}
                      className="real-button secondary"
                      onClick={() => setTiles((ids) => [...ids, tile.id])}
                    >
                      {tile.label}
                    </button>
                  ))}
                </div>
                <p className="real-selected-tiles">
                  {tiles
                    .map(
                      (id) => question.tiles!.find((t) => t.id === id)?.label,
                    )
                    .join(" · ") || "Selecciona las fichas"}
                </p>
                <div className="real-inline">
                  <button
                    className="real-button secondary"
                    onClick={() => setTiles([])}
                  >
                    Reiniciar orden
                  </button>
                  <button
                    className="real-button"
                    disabled={busy || !tiles.length}
                    onClick={() =>
                      void answer({ questionId: question.id, tileIds: tiles })
                    }
                  >
                    Comprobar frase
                  </button>
                </div>
              </>
            )}
          </>
        )
      )}
    </Panel>
  )
}
