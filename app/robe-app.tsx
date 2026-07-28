import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  datasetVersion,
  families as canonicalFamilies,
  intensityOptions as canonicalIntensityOptions,
  librarySummary,
  methodologySources,
  targetProtocol,
  type ToneStatus,
} from "../src/data/wine-colors";

type FamilyId = "white" | "rose" | "red" | "maceration";
type PanelId = "detail" | "method" | "install" | null;

type Tone = {
  id: string;
  label: string;
  shortLabel: string;
  observation: string;
  memory: string;
  evolution: string;
  status: ToneStatus;
  l: number;
  c: number;
  h: number;
  provenance: {
    method: string;
    datasetVersion: string;
    sourceRefs: string[];
  };
};

type Family = {
  id: FamilyId;
  label: string;
  section: string;
  descriptor: string;
  introduction: string;
  tones: Tone[];
};

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const families: Family[] = canonicalFamilies;
const intensityOptions = canonicalIntensityOptions;

const initialToneMap: Record<FamilyId, number> = {
  white: 0,
  rose: 0,
  red: 1,
  maceration: 0,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function resolveDisplayModel(
  tone: Tone,
  intensity: (typeof intensityOptions)[number],
) {
  return {
    l: tone.l + intensity.lightnessDelta,
    c: tone.c * intensity.chromaScale,
    h: tone.h,
  };
}

function toCssColor(model: { l: number; c: number; h: number }) {
  return `oklch(${model.l.toFixed(3)} ${model.c.toFixed(3)} ${model.h.toFixed(1)})`;
}

function formatPosition(index: number, total: number) {
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function RobeApp() {
  const [familyIndex, setFamilyIndex] = useState(0);
  const [toneMap, setToneMap] =
    useState<Record<FamilyId, number>>(initialToneMap);
  const [intensityIndex, setIntensityIndex] = useState(1);
  const [panel, setPanel] = useState<PanelId>(null);
  const [isolated, setIsolated] = useState(false);
  const [isolatedLabel, setIsolatedLabel] = useState(true);
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const sampleButtonRef = useRef<HTMLButtonElement>(null);

  const family = families[familyIndex];
  const toneIndex = toneMap[family.id];
  const tone = family.tones[toneIndex];
  const intensity = intensityOptions[intensityIndex];

  const sampleModel = useMemo(
    () => resolveDisplayModel(tone, intensity),
    [intensity, tone],
  );
  const sampleColor = toCssColor(sampleModel);

  const sampleStyle = {
    "--sample-color": sampleColor,
  } as CSSProperties;

  const setToneIndex = useCallback(
    (next: number) => {
      setToneMap((current) => ({
        ...current,
        [family.id]: clamp(next, 0, family.tones.length - 1),
      }));
    },
    [family.id, family.tones.length],
  );

  const moveTone = useCallback(
    (delta: number) => setToneIndex(toneIndex + delta),
    [setToneIndex, toneIndex],
  );

  const moveIntensity = useCallback((delta: number) => {
    setIntensityIndex((current) =>
      clamp(current + delta, 0, intensityOptions.length - 1),
    );
  }, []);

  useEffect(() => {
    let cancelled = false;

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleInstall);

    if ("serviceWorker" in navigator) {
      const baseUrl =
        (
          import.meta as ImportMeta & {
            env?: { BASE_URL?: string };
          }
        ).env?.BASE_URL ?? "/";
      const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
      void navigator.serviceWorker.register(`${normalizedBase}sw.js`, {
        scope: normalizedBase,
      });
    }

    queueMicrotask(() => {
      if (cancelled) return;

      try {
        const saved = JSON.parse(
          localStorage.getItem("robe-atlas-state") || "{}",
        );
        if (typeof saved.familyIndex === "number") {
          setFamilyIndex(clamp(saved.familyIndex, 0, families.length - 1));
        }
        if (saved.toneMap) {
          const restoredToneMap = { ...initialToneMap };
          for (const item of families) {
            const savedIndex = Number(saved.toneMap[item.id]);
            if (Number.isFinite(savedIndex)) {
              restoredToneMap[item.id] = clamp(
                savedIndex,
                0,
                item.tones.length - 1,
              );
            }
          }
          setToneMap(restoredToneMap);
        }
        if (typeof saved.intensityIndex === "number") {
          setIntensityIndex(
            clamp(saved.intensityIndex, 0, intensityOptions.length - 1),
          );
        }
      } catch {
        // A damaged local preference must never block the atlas.
      }

      setOnline(navigator.onLine);
      setStandalone(
        window.matchMedia("(display-mode: standalone)").matches ||
          ("standalone" in navigator &&
            Boolean(
              (navigator as Navigator & { standalone?: boolean }).standalone,
            )),
      );
      setHydrated(true);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleInstall);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      "robe-atlas-state",
      JSON.stringify({
        familyIndex,
        toneMap,
        intensityIndex,
      }),
    );
  }, [familyIndex, hydrated, intensityIndex, toneMap]);

  const openIsolation = useCallback(() => {
    setIsolatedLabel(true);
    setIsolated(true);
  }, []);

  const closeIsolation = useCallback(() => {
    setIsolated(false);
    requestAnimationFrame(() => sampleButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    const modalOpen = Boolean(panel || isolated);
    document.body.classList.toggle("modal-open", modalOpen);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isolated) closeIsolation();
        else if (panel) setPanel(null);
        return;
      }

      if ((panel || isolated) && event.key === "Tab") {
        const modal = document.querySelector<HTMLElement>(
          isolated ? ".isolation-room" : ".info-panel",
        );
        const controls = modal
          ? [
              ...modal.querySelectorAll<HTMLElement>(
                'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
              ),
            ]
          : [];

        if (controls.length > 0) {
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        return;
      }

      if (panel || isolated) return;
      if (event.target instanceof HTMLInputElement) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveTone(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveTone(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveIntensity(-1);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        moveIntensity(1);
      } else if (event.key.toLowerCase() === "f") {
        openIsolation();
      } else if (event.key.toLowerCase() === "i") {
        setPanel("detail");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeIsolation, isolated, moveIntensity, moveTone, openIsolation, panel]);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const primary = Math.max(Math.abs(deltaX), Math.abs(deltaY));

    if (primary < 44) {
      openIsolation();
      return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      moveTone(deltaX < 0 ? 1 : -1);
    } else {
      moveIntensity(deltaY < 0 ? -1 : 1);
    }
  };

  const onSampleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) openIsolation();
  };

  const selectFamily = (index: number) => {
    setFamilyIndex(index);
    setPanel(null);
  };

  const handleInstall = async () => {
    if (!installPrompt) {
      setPanel("install");
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setStandalone(true);
    setInstallPrompt(null);
  };

  const previousTone =
    family.tones[Math.max(0, toneIndex - 1)]?.label ?? tone.label;
  const nextTone =
    family.tones[Math.min(family.tones.length - 1, toneIndex + 1)]?.label ??
    tone.label;
  const provenanceSources = tone.provenance.sourceRefs.map(
    (sourceRef) =>
      methodologySources.find((source) => source.id === sourceRef)?.title ??
      sourceRef,
  );

  return (
    <main className={`robe-app family-${family.id}`} style={sampleStyle}>
      <header className="topbar">
        <button
          className="wordmark"
          type="button"
          onClick={() => {
            setFamilyIndex(0);
            setToneMap((current) => ({ ...current, white: 0 }));
          }}
          aria-label="Revenir au début de l’atlas"
        >
          <span className="folio">R</span>
          <span>
            <strong>Robe</strong>
            <small>Atlas chromatique du vin</small>
          </span>
        </button>

        <nav className="family-tabs" aria-label="Familles de vin">
          {families.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={index === familyIndex ? "active" : ""}
              onClick={() => selectFamily(index)}
              aria-current={index === familyIndex ? "page" : undefined}
            >
              <span>{item.section}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <span className={`network-state ${online ? "online" : ""}`}>
            {online ? "En ligne" : "Hors ligne"}
          </span>
          {!standalone && (
            <button
              className="text-action install-action"
              type="button"
              onClick={handleInstall}
            >
              Installer
            </button>
          )}
          <button
            className="text-action"
            type="button"
            onClick={() => setPanel("method")}
          >
            Méthode
          </button>
        </div>
      </header>

      <section className="atlas-stage" aria-labelledby="current-tone">
        <div className="section-intro">
          <p className="section-kicker">
            Section {family.section} · {family.label}
          </p>
          <h1 id="current-tone">{tone.label}</h1>
          <p className="family-descriptor">{family.descriptor}</p>
          <p className="tone-observation">{tone.observation}</p>

          <dl className="tone-meta">
            <div>
              <dt>Intensité</dt>
              <dd>{intensity.label}</dd>
            </div>
            <div>
              <dt>Évolution</dt>
              <dd>{tone.evolution}</dd>
            </div>
            <div>
              <dt>Référence</dt>
              <dd>Didactique · v{datasetVersion}</dd>
            </div>
          </dl>

          <button
            type="button"
            className="detail-link"
            onClick={() => setPanel("detail")}
            aria-keyshortcuts="i"
          >
            Lire la fiche <span aria-hidden="true">↗</span>
          </button>
        </div>

        <div className="sample-column">
          <div className="sample-index" aria-hidden="true">
            <span>{formatPosition(toneIndex, family.tones.length)}</span>
            <span>Étalon uniforme</span>
          </div>

          <button
            ref={sampleButtonRef}
            type="button"
            className="sample-lens"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onClick={onSampleClick}
            onPointerCancel={() => {
              pointerStart.current = null;
            }}
            aria-label={`${tone.label}, intensité ${intensity.label}. Activer pour isoler. Glisser horizontalement pour changer de teinte et verticalement pour changer d’intensité.`}
            aria-keyshortcuts="f ArrowLeft ArrowRight ArrowUp ArrowDown"
          />

          <p className="sample-hint">
            Glissez pour parcourir · touchez pour isoler
          </p>

        </div>

        <aside className="intensity-rail" aria-label="Choisir l’intensité">
          <span className="rail-label">Intensité</span>
          <div className="rail-line" aria-hidden="true" />
          {intensityOptions.map((option, index) => (
            <button
              key={option.id}
              type="button"
              className={index === intensityIndex ? "active" : ""}
              onClick={() => setIntensityIndex(index)}
              aria-pressed={index === intensityIndex}
            >
              <span className="rail-dot" aria-hidden="true" />
              <span>{option.label}</span>
              <small>{option.technical}</small>
            </button>
          ))}
          <button
            type="button"
            className="isolate-action"
            onClick={openIsolation}
            aria-keyshortcuts="f"
          >
            Isoler
          </button>
        </aside>
      </section>

      <section className="tone-navigator" aria-label="Continuum de teinte">
        <div className="tone-context">
          <span>Teinte</span>
          <p>{family.introduction}</p>
        </div>

        <div className="tone-track">
          <div className="track-line" aria-hidden="true" />
          {family.tones.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={index === toneIndex ? "active" : ""}
              onClick={() => setToneIndex(index)}
              aria-current={index === toneIndex ? "step" : undefined}
            >
              <span className="tone-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="tone-marker" aria-hidden="true" />
              <span className="tone-name">{item.shortLabel}</span>
            </button>
          ))}
        </div>

        <div className="navigator-arrows">
          <button
            type="button"
            onClick={() => moveTone(-1)}
            disabled={toneIndex === 0}
            aria-label={`Teinte précédente : ${previousTone}`}
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => moveTone(1)}
            disabled={toneIndex === family.tones.length - 1}
            aria-label={`Teinte suivante : ${nextTone}`}
          >
            →
          </button>
        </div>
      </section>

      {isolated && (
        <section
          className="isolation-room"
          role="dialog"
          aria-modal="true"
          aria-label={`Observation isolée : ${tone.label}`}
          style={sampleStyle}
        >
          <button
            type="button"
            className="isolation-close"
            onClick={closeIsolation}
            autoFocus
          >
            Fermer
          </button>

          <button
            type="button"
            className="isolated-lens"
            onClick={() => setIsolatedLabel((current) => !current)}
            aria-label={
              isolatedLabel
                ? "Masquer le nom de la couleur"
                : "Afficher le nom de la couleur"
            }
          />

          <div
            className={`isolation-caption ${isolatedLabel ? "visible" : ""}`}
            aria-hidden={!isolatedLabel}
          >
            <span>
              {family.label} · {intensity.label}
            </span>
            <strong>{tone.label}</strong>
            <small>Toucher l’étalon pour masquer le nom</small>
          </div>
        </section>
      )}

      {panel && (
        <div
          className="panel-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setPanel(null);
          }}
        >
          <aside
            className="info-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="panel-title"
          >
            <button
              type="button"
              className="panel-close"
              onClick={() => setPanel(null)}
              autoFocus
              aria-label="Fermer le panneau"
            >
              ×
            </button>

            {panel === "detail" && (
              <>
                <p className="panel-kicker">
                  {family.label} · {intensity.label}
                </p>
                <h2 id="panel-title">{tone.label}</h2>
                <p className="panel-lead">{tone.observation}</p>

                <section className="memory-note">
                  <span>Repère mental</span>
                  <p>« {tone.memory} »</p>
                </section>

                <section className="panel-section">
                  <h3>Voisins chromatiques</h3>
                  <div className="neighbor-grid">
                    <button
                      type="button"
                      disabled={toneIndex === 0}
                      onClick={() => {
                        setToneIndex(toneIndex - 1);
                        setPanel(null);
                      }}
                    >
                      <span>Avant</span>
                      {previousTone}
                    </button>
                    <button
                      type="button"
                      disabled={toneIndex === family.tones.length - 1}
                      onClick={() => {
                        setToneIndex(toneIndex + 1);
                        setPanel(null);
                      }}
                    >
                      <span>Après</span>
                      {nextTone}
                    </button>
                  </div>
                </section>

                <section className="panel-section">
                  <h3>Comment regarder</h3>
                  <p>
                    Commencez par la teinte, puis jugez séparément la profondeur.
                    Isolez ensuite l’étalon sur le fond neutre et masquez son nom
                    pour vérifier votre perception sans indice verbal.
                  </p>
                </section>

                <section className="status-note">
                  <span>Statut et provenance</span>
                  <p>
                    Prototype écran didactique (statut{" "}
                    <code>{tone.status}</code>). Rendu sélectionné&nbsp;:
                    <code>
                      OKLCH {sampleModel.l.toFixed(3)}{" "}
                      {sampleModel.c.toFixed(3)} {sampleModel.h.toFixed(1)}°
                    </code>
                    . {tone.provenance.method}, jeu v
                    {tone.provenance.datasetVersion}. Source&nbsp;:{" "}
                    {provenanceSources.join(" · ")}. Cette position n’est pas
                    présentée comme une mesure spectrophotométrique OIV.
                  </p>
                </section>
              </>
            )}

            {panel === "method" && (
              <>
                <p className="panel-kicker">Contrat scientifique</p>
                <h2 id="panel-title">Regarder juste</h2>
                <p className="panel-lead">
                  L’atlas sépare la teinte, l’intensité et l’évolution afin de ne
                  pas transformer une impression globale en vocabulaire imprécis.
                </p>

                <dl className="method-summary">
                  <div>
                    <dt>Bibliothèque</dt>
                    <dd>{librarySummary.total}</dd>
                    <small>repères</small>
                  </div>
                  <div>
                    <dt>Didactiques</dt>
                    <dd>{librarySummary.didactic}</dd>
                    <small>déclarés</small>
                  </div>
                  <div>
                    <dt>Mesurés</dt>
                    <dd>{librarySummary.measured}</dd>
                    <small>à ce jour</small>
                  </div>
                </dl>

                <ol className="method-list">
                  <li>
                    <span>01</span>
                    <div>
                      <strong>Stabiliser l’écran</strong>
                      <p>
                        Désactivez les filtres de confort visuel et gardez une
                        luminosité constante.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <strong>Nommer la teinte</strong>
                      <p>
                        Placez d’abord la couleur entre ses deux voisins sur le
                        continuum.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <strong>Juger la profondeur</strong>
                      <p>
                        Passez de pâle à profonde sans confondre densité et
                        évolution.
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>04</span>
                    <div>
                      <strong>Isoler l’étalon</strong>
                      <p>
                        Ouvrez la chambre neutre et masquez le nom pour observer
                        la couleur sans élément adjacent.
                      </p>
                    </div>
                  </li>
                </ol>

                <section className="protocol-card">
                  <span>Cible instrumentale</span>
                  <strong>
                    {targetProtocol.reference} · {targetProtocol.methodType}
                  </strong>
                  <dl>
                    <div>
                      <dt>Spectre</dt>
                      <dd>
                        {targetProtocol.spectralRangeNm.start}–
                        {targetProtocol.spectralRangeNm.end} nm · pas{" "}
                        {targetProtocol.spectralRangeNm.step} nm ·{" "}
                        {targetProtocol.spectralRangeNm.sampleCount} mesures
                      </dd>
                    </div>
                    <div>
                      <dt>Observation</dt>
                      <dd>
                        Illuminant {targetProtocol.illuminant} · observateur{" "}
                        {targetProtocol.observerDeg}°
                      </dd>
                    </div>
                    <div>
                      <dt>Normalisation</dt>
                      <dd>
                        Trajet optique{" "}
                        {targetProtocol.normalizedPathLengthMm} mm · différences{" "}
                        {targetProtocol.differenceFormula}
                      </dd>
                    </div>
                  </dl>
                  <a
                    href={
                      methodologySources.find(
                        (source) => source.id === targetProtocol.sourceRef,
                      )?.url ?? undefined
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Consulter la méthode OIV <span aria-hidden="true">↗</span>
                  </a>
                </section>

                <section className="status-note">
                  <span>Bibliothèque v{datasetVersion}</span>
                  <p>
                    Les coordonnées visibles restent des constructions
                    didactiques. Le schéma accepte désormais des spectres
                    instrumentaux documentés, mais aucune valeur ne changera de
                    statut sans mesure et provenance complètes. La vue « Dans
                    le verre » restera fermée jusqu’à une couverture mesurée de
                    vingt étalons sur vingt.
                  </p>
                </section>
              </>
            )}

            {panel === "install" && (
              <>
                <p className="panel-kicker">Application installable</p>
                <h2 id="panel-title">Garder Robe avec vous</h2>
                <p className="panel-lead">
                  Une fois installée, l’application s’ouvre sans barre de
                  navigateur et reste consultable hors connexion.
                </p>

                <ol className="method-list compact">
                  <li>
                    <span>iOS</span>
                    <div>
                      <strong>Safari</strong>
                      <p>
                        Touchez Partager, puis « Sur l’écran d’accueil ».
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>AND</span>
                    <div>
                      <strong>Chrome</strong>
                      <p>
                        Ouvrez le menu du navigateur, puis « Installer
                        l’application ».
                      </p>
                    </div>
                  </li>
                  <li>
                    <span>DESK</span>
                    <div>
                      <strong>Ordinateur</strong>
                      <p>
                        Utilisez l’icône d’installation proposée dans la barre
                        d’adresse.
                      </p>
                    </div>
                  </li>
                </ol>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
