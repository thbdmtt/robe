"use client";

import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type FamilyId = "white" | "rose" | "red" | "maceration";
type IntensityId = "pale" | "medium" | "deep";
type ViewMode = "standard" | "glass";
type PanelId = "detail" | "method" | "install" | null;

type Tone = {
  id: string;
  label: string;
  shortLabel: string;
  observation: string;
  memory: string;
  evolution: string;
  l: number;
  c: number;
  h: number;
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

const families: Family[] = [
  {
    id: "white",
    label: "Blancs",
    section: "01",
    descriptor: "De la fraîcheur végétale à l’ambre",
    introduction:
      "Chez les blancs, l’œil suit surtout la montée du jaune, puis de l’or et des tonalités ambrées.",
    tones: [
      {
        id: "yellow-green",
        label: "Jaune-vert",
        shortLabel: "Vert",
        observation:
          "Un jaune très clair traversé d’une nuance verte, fréquent dans les robes les plus jeunes.",
        memory: "La lumière d’une peau de citron vert.",
        evolution: "Jeune",
        l: 0.87,
        c: 0.075,
        h: 112,
      },
      {
        id: "lemon",
        label: "Jaune citron",
        shortLabel: "Citron",
        observation:
          "Le jaune devient plus lisible sans perdre sa fraîcheur ni basculer vers le doré.",
        memory: "La chair pâle d’un citron fraîchement coupé.",
        evolution: "Jeune",
        l: 0.84,
        c: 0.09,
        h: 98,
      },
      {
        id: "gold",
        label: "Or",
        shortLabel: "Or",
        observation:
          "Une robe plus chaude et lumineuse, où le jaune gagne en densité et en profondeur.",
        memory: "Un métal doré éclairé par une lumière douce.",
        evolution: "En évolution",
        l: 0.76,
        c: 0.115,
        h: 82,
      },
      {
        id: "amber",
        label: "Ambré",
        shortLabel: "Ambré",
        observation:
          "Le jaune se rapproche de l’orange avec une sensation de matière plus profonde.",
        memory: "La transparence chaude d’une résine d’ambre.",
        evolution: "Évolué",
        l: 0.65,
        c: 0.125,
        h: 67,
      },
      {
        id: "brown-white",
        label: "Brun",
        shortLabel: "Brun",
        observation:
          "La luminosité baisse et la robe prend une dominante brune nettement évoluée.",
        memory: "Un caramel brun vu en transparence.",
        evolution: "Très évolué",
        l: 0.5,
        c: 0.075,
        h: 58,
      },
    ],
  },
  {
    id: "rose",
    label: "Rosés",
    section: "02",
    descriptor: "Du pétale au rose orangé",
    introduction:
      "Les rosés s’organisent entre la fraîcheur du rose, la douceur du saumon et les nuances orangées.",
    tones: [
      {
        id: "petal",
        label: "Pétale",
        shortLabel: "Pétale",
        observation:
          "Un rose presque transparent, à peine posé sur une base claire et lumineuse.",
        memory: "L’envers d’un pétale de rose pâle.",
        evolution: "Jeune",
        l: 0.83,
        c: 0.055,
        h: 8,
      },
      {
        id: "pink",
        label: "Rose",
        shortLabel: "Rose",
        observation:
          "Une teinte franchement rosée, fraîche et nette, sans dominante orangée.",
        memory: "Un pétale rose éclairé à contre-jour.",
        evolution: "Jeune",
        l: 0.75,
        c: 0.105,
        h: 14,
      },
      {
        id: "salmon",
        label: "Saumon",
        shortLabel: "Saumon",
        observation:
          "Le rose s’adoucit d’une composante orangée, sans devenir franchement cuivré.",
        memory: "Une chair de saumon très claire.",
        evolution: "Jeune à évolué",
        l: 0.73,
        c: 0.105,
        h: 34,
      },
      {
        id: "pink-orange",
        label: "Rose orangé",
        shortLabel: "Orangé",
        observation:
          "La composante orange domine désormais le rose et réchauffe nettement la robe.",
        memory: "La lumière d’un coucher de soleil filtrée par du rose.",
        evolution: "En évolution",
        l: 0.66,
        c: 0.125,
        h: 45,
      },
      {
        id: "onion-skin",
        label: "Pelure d’oignon",
        shortLabel: "Pelure",
        observation:
          "Une nuance cuivrée, douce et légèrement brune, à la frontière du rose et de l’ambre.",
        memory: "La peau sèche et brillante d’un oignon rosé.",
        evolution: "Évolué",
        l: 0.6,
        c: 0.095,
        h: 54,
      },
    ],
  },
  {
    id: "red",
    label: "Rouges",
    section: "03",
    descriptor: "Du violacé au tuilé",
    introduction:
      "Chez les rouges, observez le déplacement progressif du bleu vers l’orange, surtout dans la frange.",
    tones: [
      {
        id: "purple",
        label: "Violacé",
        shortLabel: "Violacé",
        observation:
          "Un rouge froid où la composante bleue reste évidente, particulièrement sur la frange.",
        memory: "Le reflet violet d’une mûre très mûre.",
        evolution: "Très jeune",
        l: 0.43,
        c: 0.165,
        h: 344,
      },
      {
        id: "ruby",
        label: "Rubis",
        shortLabel: "Rubis",
        observation:
          "Un rouge vif et équilibré, moins bleuté que le violacé et encore sans nuance orangée.",
        memory: "Une pierre de rubis traversée par la lumière.",
        evolution: "Jeune",
        l: 0.47,
        c: 0.175,
        h: 18,
      },
      {
        id: "garnet",
        label: "Grenat",
        shortLabel: "Grenat",
        observation:
          "Le rouge devient plus chaud et contenu ; la frange commence à perdre son éclat bleuté.",
        memory: "Une pierre de grenat sombre, plus chaude que le rubis.",
        evolution: "En évolution",
        l: 0.43,
        c: 0.145,
        h: 29,
      },
      {
        id: "tawny",
        label: "Tuilé",
        shortLabel: "Tuilé",
        observation:
          "Une dominante orange-brun se lit sur la frange tandis que le cœur conserve encore du rouge.",
        memory: "La chaleur mate d’une tuile ancienne après la pluie.",
        evolution: "Évolué",
        l: 0.48,
        c: 0.12,
        h: 44,
      },
      {
        id: "brown-red",
        label: "Brun",
        shortLabel: "Brun",
        observation:
          "Le rouge s’efface au profit du brun, avec une baisse nette de chroma et de luminosité.",
        memory: "Un bois sombre poli par le temps.",
        evolution: "Très évolué",
        l: 0.39,
        c: 0.07,
        h: 48,
      },
    ],
  },
  {
    id: "maceration",
    label: "Macération",
    section: "04",
    descriptor: "De l’or profond au cuivré",
    introduction:
      "Les vins de macération prolongent le registre des blancs vers l’orange, le cuivre et l’ambre brun.",
    tones: [
      {
        id: "deep-gold",
        label: "Or profond",
        shortLabel: "Or",
        observation:
          "Un or dense et soutenu, plus intense qu’un blanc doré mais encore sans orange dominant.",
        memory: "Un miel clair tenu face à la lumière.",
        evolution: "Variable",
        l: 0.74,
        c: 0.125,
        h: 82,
      },
      {
        id: "apricot",
        label: "Abricot",
        shortLabel: "Abricot",
        observation:
          "Une nuance douce entre le jaune et l’orange, encore claire et légèrement rosée.",
        memory: "La chair lumineuse d’un abricot mûr.",
        evolution: "Variable",
        l: 0.71,
        c: 0.12,
        h: 66,
      },
      {
        id: "orange",
        label: "Orange",
        shortLabel: "Orange",
        observation:
          "La composante orange est franche, sans la profondeur métallique du cuivre.",
        memory: "Une écorce d’orange éclairée en transparence.",
        evolution: "Variable",
        l: 0.64,
        c: 0.145,
        h: 53,
      },
      {
        id: "copper",
        label: "Cuivré",
        shortLabel: "Cuivré",
        observation:
          "Une tonalité orange-rouge plus sombre, évoquant un métal chaud et patiné.",
        memory: "Une feuille de cuivre sous une lumière diffuse.",
        evolution: "Variable",
        l: 0.56,
        c: 0.13,
        h: 43,
      },
      {
        id: "brown-amber",
        label: "Ambre brun",
        shortLabel: "Ambre",
        observation:
          "L’orange se densifie et se rapproche du brun tout en conservant une transparence chaude.",
        memory: "Une résine ancienne, sombre au cœur et claire sur le bord.",
        evolution: "Variable",
        l: 0.46,
        c: 0.09,
        h: 55,
      },
    ],
  },
];

const intensityOptions: Array<{
  id: IntensityId;
  label: string;
  technical: string;
  lightnessDelta: number;
  chromaScale: number;
}> = [
  {
    id: "pale",
    label: "Pâle",
    technical: "Faible profondeur",
    lightnessDelta: 0.085,
    chromaScale: 0.62,
  },
  {
    id: "medium",
    label: "Moyenne",
    technical: "Profondeur médiane",
    lightnessDelta: 0,
    chromaScale: 1,
  },
  {
    id: "deep",
    label: "Profonde",
    technical: "Forte profondeur",
    lightnessDelta: -0.085,
    chromaScale: 1.13,
  },
];

const initialToneMap: Record<FamilyId, number> = {
  white: 0,
  rose: 0,
  red: 1,
  maceration: 0,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function toColor(
  tone: Tone,
  intensity: (typeof intensityOptions)[number],
  lightnessShift = 0,
  chromaMultiplier = 1,
  hueShift = 0,
) {
  const lightness = clamp(
    tone.l + intensity.lightnessDelta + lightnessShift,
    0.25,
    0.96,
  );
  const chroma = clamp(
    tone.c * intensity.chromaScale * chromaMultiplier,
    0.025,
    0.23,
  );
  const hue = (tone.h + hueShift + 360) % 360;
  return `oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

function formatPosition(index: number, total: number) {
  return `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

export function RobeApp() {
  const [familyIndex, setFamilyIndex] = useState(0);
  const [toneMap, setToneMap] =
    useState<Record<FamilyId, number>>(initialToneMap);
  const [intensityIndex, setIntensityIndex] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("standard");
  const [panel, setPanel] = useState<PanelId>(null);
  const [isolated, setIsolated] = useState(false);
  const [isolatedLabel, setIsolatedLabel] = useState(true);
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const family = families[familyIndex];
  const toneIndex = toneMap[family.id];
  const tone = family.tones[toneIndex];
  const intensity = intensityOptions[intensityIndex];

  const sampleColor = useMemo(
    () => toColor(tone, intensity),
    [intensity, tone],
  );
  const coreColor = useMemo(
    () => toColor(tone, intensity, -0.07, 1.08),
    [intensity, tone],
  );
  const rimColor = useMemo(() => {
    const familyHueShift = family.id === "red" ? 8 : 4;
    return toColor(tone, intensity, 0.13, 0.58, familyHueShift);
  }, [family.id, intensity, tone]);

  const sampleStyle = {
    "--sample-color": sampleColor,
    "--core-color": coreColor,
    "--rim-color": rimColor,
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
      void navigator.serviceWorker.register("/sw.js");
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
        if (saved.viewMode === "standard" || saved.viewMode === "glass") {
          setViewMode(saved.viewMode);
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
        viewMode,
      }),
    );
  }, [familyIndex, hydrated, intensityIndex, toneMap, viewMode]);

  useEffect(() => {
    const modalOpen = Boolean(panel || isolated);
    document.body.classList.toggle("modal-open", modalOpen);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isolated) setIsolated(false);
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
      } else if (event.key.toLowerCase() === "g") {
        setViewMode((current) =>
          current === "standard" ? "glass" : "standard",
        );
      } else if (event.key.toLowerCase() === "f") {
        setIsolatedLabel(true);
        setIsolated(true);
      } else if (event.key.toLowerCase() === "i") {
        setPanel("detail");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("modal-open");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isolated, moveIntensity, moveTone, panel]);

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
      setIsolatedLabel(true);
      setIsolated(true);
      return;
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      moveTone(deltaX < 0 ? 1 : -1);
    } else {
      moveIntensity(deltaY < 0 ? -1 : 1);
    }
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

  const openIsolation = () => {
    setIsolatedLabel(true);
    setIsolated(true);
  };

  const previousTone =
    family.tones[Math.max(0, toneIndex - 1)]?.label ?? tone.label;
  const nextTone =
    family.tones[Math.min(family.tones.length - 1, toneIndex + 1)]?.label ??
    tone.label;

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
              <dd>Didactique · v0.1</dd>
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
            <span>{viewMode === "standard" ? "Étalon" : "Dans le verre"}</span>
          </div>

          <button
            type="button"
            className={`sample-lens ${viewMode}`}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              pointerStart.current = null;
            }}
            aria-label={`${tone.label}, intensité ${intensity.label}. Toucher pour isoler. Glisser horizontalement pour changer de teinte et verticalement pour changer d’intensité.`}
            aria-keyshortcuts="f ArrowLeft ArrowRight ArrowUp ArrowDown"
          >
            <span className="lens-highlight" aria-hidden="true" />
            <span className="lens-rim" aria-hidden="true" />
          </button>

          <p className="sample-hint">
            Glissez pour parcourir · touchez pour isoler
          </p>

          <div className="view-switch" aria-label="Mode de représentation">
            <button
              type="button"
              className={viewMode === "standard" ? "active" : ""}
              onClick={() => setViewMode("standard")}
            >
              Étalon
            </button>
            <button
              type="button"
              className={viewMode === "glass" ? "active" : ""}
              onClick={() => setViewMode("glass")}
              aria-keyshortcuts="g"
            >
              Dans le verre
            </button>
          </div>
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
            onClick={() => setIsolated(false)}
            autoFocus
          >
            Fermer
          </button>

          <button
            type="button"
            className={`isolated-lens ${viewMode}`}
            onClick={() => setIsolatedLabel((current) => !current)}
            aria-label={
              isolatedLabel
                ? "Masquer le nom de la couleur"
                : "Afficher le nom de la couleur"
            }
          >
            <span className="lens-highlight" aria-hidden="true" />
            <span className="lens-rim" aria-hidden="true" />
          </button>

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
                    Dans le mode « Dans le verre », comparez enfin le cœur et la
                    frange sans laisser la brillance décider à votre place.
                  </p>
                </section>

                <section className="status-note">
                  <span>Statut de la référence</span>
                  <p>
                    Prototype écran didactique. La position est cohérente dans le
                    continuum, mais n’est pas présentée comme une mesure
                    spectrophotométrique OIV.
                  </p>
                </section>
              </>
            )}

            {panel === "method" && (
              <>
                <p className="panel-kicker">Contrat de précision</p>
                <h2 id="panel-title">Regarder juste</h2>
                <p className="panel-lead">
                  L’atlas sépare la teinte, l’intensité et l’évolution afin de ne
                  pas transformer une impression globale en vocabulaire imprécis.
                </p>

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
                      <strong>Lire la frange</strong>
                      <p>
                        Dans le verre, observez le déplacement de teinte entre le
                        cœur et le bord.
                      </p>
                    </div>
                  </li>
                </ol>

                <section className="status-note">
                  <span>Bibliothèque v0.1</span>
                  <p>
                    Ces repères écran sont ordonnés dans un espace perceptuel et
                    clairement marqués comme didactiques. La bibliothèque
                    instrumentale intégrera ensuite des mesures documentées selon
                    la méthode OIV.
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
