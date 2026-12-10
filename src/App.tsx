import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  RisoDitherBackdrop,
  type RisoDitherConfig,
  type SampleImageStatus,
} from './components/RisoDitherBackdrop';
import { type FluidSmokeConfig } from './components/FluidSmokeBackdrop';
import { FluidSmokeStudio } from './components/FluidSmokeStudio';
import { type FlutedGlassConfig } from './components/FlutedGlassBackdrop';
import { FlutedGlassStudio } from './components/FlutedGlassStudio';
import { SliderField } from './components/SliderField';
import {
  FLUID_SMOKE_PRESETS,
  generateFluidSmokeHtmlSnippet,
} from './lib/fluidSmokePresets';
import {
  FLUTED_GLASS_PRESETS,
  generateFlutedGlassHtmlSnippet,
} from './lib/flutedGlassPresets';
import {
  DEMO_SAMPLE_IMAGE,
  RISO_PRESETS,
  RISO_SPOT_INKS,
  buildPaletteFromColor,
  colorDistance,
  generateHtmlSnippet,
  generateReactSnippet,
  getPresetMinDistance,
  parseColorCode,
  type RisoPreset,
} from './lib/risoPresets';

type DesignId = 'riso-dither' | 'fluid-smoke' | 'fluted-glass';
type CodeTab = 'html' | 'react';
type ColorStopKey = 'color0' | 'color1' | 'color2' | 'color3';

const STOP_LABELS: Record<ColorStopKey, string> = {
  color0: 'Deep Base',
  color1: 'Primary Ink',
  color2: 'Midtone Ink',
  color3: 'Core Light',
};

export default function App() {
  const [activeDesign, setActiveDesign] = useState<DesignId>('riso-dither');
  const [activePresetId, setActivePresetId] = useState<string>(RISO_PRESETS[0].id);
  const [config, setConfig] = useState<RisoDitherConfig>(RISO_PRESETS[0].config);
  const [fluidPresetId, setFluidPresetId] = useState<string>(FLUID_SMOKE_PRESETS[0].id);
  const [fluidConfig, setFluidConfig] = useState<FluidSmokeConfig>(
    FLUID_SMOKE_PRESETS[0].config
  );
  const [glassPresetId, setGlassPresetId] = useState<string>(FLUTED_GLASS_PRESETS[0].id);
  const [glassConfig, setGlassConfig] = useState<FlutedGlassConfig>(
    FLUTED_GLASS_PRESETS[0].config
  );
  const [cleanCanvasMode, setCleanCanvasMode] = useState<boolean>(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('html');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [colorSearch, setColorSearch] = useState<string>('');
  const [selectedStop, setSelectedStop] = useState<ColorStopKey>('color2');
  const [spotSearch, setSpotSearch] = useState<string>('');
  const [stopDrafts, setStopDrafts] = useState<Partial<Record<ColorStopKey, string>>>({});
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [imageStatus, setImageStatus] = useState<SampleImageStatus>('idle');
  const [imageError, setImageError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePreset = useMemo<RisoPreset>(
    () => RISO_PRESETS.find((p) => p.id === activePresetId) ?? RISO_PRESETS[0],
    [activePresetId]
  );

  const parsedSearchColor = useMemo(() => parseColorCode(colorSearch), [colorSearch]);
  const parsedSpotColor = useMemo(() => parseColorCode(spotSearch), [spotSearch]);

  const filteredPresets = useMemo(() => {
    const query = colorSearch.trim().toLowerCase();
    if (!query) return RISO_PRESETS;

    if (parsedSearchColor) {
      return [...RISO_PRESETS].sort(
        (a, b) =>
          getPresetMinDistance(a, parsedSearchColor) -
          getPresetMinDistance(b, parsedSearchColor)
      );
    }

    const cleanHexQuery = query.replace(/^#/, '');
    return RISO_PRESETS.filter((preset) => {
      const stops = [
        preset.config.color0,
        preset.config.color1,
        preset.config.color2,
        preset.config.color3,
      ];
      const textMatch =
        preset.name.toLowerCase().includes(query) ||
        preset.inkNote.toLowerCase().includes(query);
      const hexMatch = stops.some((hex) =>
        hex.toLowerCase().replace(/^#/, '').includes(cleanHexQuery)
      );
      return textMatch || hexMatch;
    });
  }, [colorSearch, parsedSearchColor]);

  const filteredSpotInks = useMemo(() => {
    const query = spotSearch.trim().toLowerCase();
    if (!query) return RISO_SPOT_INKS;

    if (parsedSpotColor) {
      return [...RISO_SPOT_INKS].sort(
        (a, b) =>
          colorDistance(a.hex, parsedSpotColor) -
          colorDistance(b.hex, parsedSpotColor)
      );
    }

    const cleanHexQuery = query.replace(/^#/, '');
    return RISO_SPOT_INKS.filter(
      (ink) =>
        ink.name.toLowerCase().includes(query) ||
        ink.hex.toLowerCase().replace(/^#/, '').includes(cleanHexQuery)
    );
  }, [spotSearch, parsedSpotColor]);

  const htmlSnippet = useMemo(() => generateHtmlSnippet(config), [config]);
  const fluidHtmlSnippet = useMemo(
    () => generateFluidSmokeHtmlSnippet(fluidConfig),
    [fluidConfig]
  );
  const glassHtmlSnippet = useMemo(
    () => generateFlutedGlassHtmlSnippet(glassConfig),
    [glassConfig]
  );
  const activeHtmlSnippet =
    activeDesign === 'riso-dither'
      ? htmlSnippet
      : activeDesign === 'fluid-smoke'
        ? fluidHtmlSnippet
        : glassHtmlSnippet;
  const reactSnippet = useMemo(() => generateReactSnippet(config), [config]);
  const displayedCode = codeTab === 'html' ? htmlSnippet : reactSnippet;

  const handleSelectPreset = (preset: RisoPreset) => {
    setActivePresetId(preset.id);
    setStopDrafts({});
    setConfig((prev) => ({
      ...preset.config,
      sampleImageUrl: prev.sampleImageUrl,
      paused: prev.paused,
    }));
  };

  const handleReset = () => {
    setStopDrafts({});
    setImageUrlInput('');
    setImageError('');
    setImageStatus('idle');
    setConfig({ ...activePreset.config, sampleImageUrl: '', paused: false });
  };

  const handleApplySampleImageUrl = (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    setImageError('');
    setConfig((prev) => ({ ...prev, sampleImageUrl: trimmed }));
  };

  const handleUploadLocalImage = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrlInput('');
        setImageError('');
        setConfig((prev) => ({ ...prev, sampleImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplySearchedPalette = (hex: string) => {
    const palette = buildPaletteFromColor(hex);
    setStopDrafts({});
    setConfig((prev) => ({ ...prev, ...palette }));
  };

  const handleApplySearchedStop = (key: ColorStopKey, hex: string) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setConfig((prev) => ({ ...prev, [key]: hex }));
  };

  const handleStopInputChange = (key: ColorStopKey, rawValue: string) => {
    setStopDrafts((prev) => ({ ...prev, [key]: rawValue }));
    const parsed = parseColorCode(rawValue);
    if (parsed) {
      setConfig((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  const handleStopInputBlur = (key: ColorStopKey) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-zinc-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#faf9f6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#preview"
            className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            Backdrop Studio
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <a
              href="#preview"
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Preview
            </a>
            <a
              href="#tune"
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Controls
            </a>
            <a
              href="#export"
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Drop-In Code
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(activeHtmlSnippet, 'header')}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'header' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied HTML</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy HTML</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Separate Design Workspace Selector */}
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
            <button
              type="button"
              onClick={() => setActiveDesign('riso-dither')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDesign === 'riso-dither'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              01. Riso Dither
            </button>
            <button
              type="button"
              onClick={() => setActiveDesign('fluid-smoke')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDesign === 'fluid-smoke'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              02. Fluid Smoke
            </button>
            <button
              type="button"
              onClick={() => setActiveDesign('fluted-glass')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDesign === 'fluted-glass'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              03. Fluted Glass
            </button>
          </div>

          <p className="text-xs text-zinc-500">
            {activeDesign === 'riso-dither'
              ? 'Design 01 · 8×8 Bayer Halftone & Image Dither'
              : activeDesign === 'fluid-smoke'
                ? 'Design 02 · Volumetric Domain-Warped Curl Smoke'
                : 'Design 03 · Cylindrical Fluted Glass Optical Refraction'}
          </p>
        </div>
      </div>

      <main>
        {activeDesign === 'fluid-smoke' ? (
          <FluidSmokeStudio
            config={fluidConfig}
            setConfig={setFluidConfig}
            activePresetId={fluidPresetId}
            setActivePresetId={setFluidPresetId}
            htmlSnippet={fluidHtmlSnippet}
            copiedId={copiedId}
            onCopy={handleCopy}
          />
        ) : activeDesign === 'fluted-glass' ? (
          <FlutedGlassStudio
            config={glassConfig}
            setConfig={setGlassConfig}
            activePresetId={glassPresetId}
            setActivePresetId={setGlassPresetId}
            htmlSnippet={glassHtmlSnippet}
            copiedId={copiedId}
            onCopy={handleCopy}
          />
        ) : (
          <>
        {/* Live Backdrop Stage using exact relative isolate + -z-10 structure */}
        <section
          id="preview"
          className="relative isolate flex min-h-[540px] md:min-h-[600px] items-end border-b border-zinc-200"
        >
          <RisoDitherBackdrop
            config={config}
            onImageStatusChange={(status, message) => {
              setImageStatus(status);
              setImageError(message ?? '');
            }}
          />

          {/* Subtle contrast scrim when foreground card is shown */}
          {!cleanCanvasMode && (
            <div
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
              aria-hidden="true"
            />
          )}

          <div className="mx-auto w-full max-w-6xl px-6 py-10 md:py-14">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              {!cleanCanvasMode ? (
                <div className="max-w-2xl text-white">
                  <p className="text-xs font-medium tracking-wide text-white/80">
                    Self-Contained WebGL Shader · Zero External Scripts · Zero Watermark
                  </p>
                  <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                    Clean Risograph Bayer dithering, ready to paste.
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
                    The third-party <code className="font-mono text-sm text-white">cdn.aidesigner.ai</code>{' '}
                    runtime injects a watermark from its remote script. This local WebGL backdrop replaces
                    it inside your <code className="font-mono text-sm text-white">relative isolate</code>{' '}
                    section with identical 8×8 Bayer quantization and zero overlays.
                  </p>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-3 self-start md:self-end">
                <button
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, paused: !prev.paused }))}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-zinc-950/75 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-md hover:bg-zinc-950/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {config.paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Resume Motion</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Motion</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setCleanCanvasMode((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-zinc-950/75 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-md hover:bg-zinc-950/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {cleanCanvasMode ? (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Show Overlay Text</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Inspect Clean Backdrop</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Controls & Palette Section */}
        <section id="tune" className="mx-auto max-w-6xl px-6 py-14 md:py-16">
          <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950">
                Ink Palette &amp; Shader Controls
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Adjust ink stops, pixel scale, and ribbon turbulence. Changes update the exported snippet in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Preset</span>
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Column: Search + Presets + Custom Ink Stops */}
            <div className="lg:col-span-6 space-y-8">
              <div>
                <label htmlFor="colour-code-search" className="text-sm font-semibold text-zinc-950">
                  Search by Colour Code or Ink Name
                </label>
                <div className="relative mt-2.5">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    aria-hidden="true"
                  />
                  <input
                    id="colour-code-search"
                    type="text"
                    value={colorSearch}
                    onChange={(e) => setColorSearch(e.target.value)}
                    placeholder="Enter hex or RGB (e.g. #ff5d4d, 1d4ed8, rgb(255,93,77)) or ink name..."
                    className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
                  />
                  {colorSearch && (
                    <button
                      type="button"
                      onClick={() => setColorSearch('')}
                      aria-label="Clear colour search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {parsedSearchColor && (
                  <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-6 w-6 rounded-md border border-black/15 shrink-0"
                          style={{ backgroundColor: parsedSearchColor }}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs font-medium text-zinc-900 uppercase tabular-nums">
                          {parsedSearchColor}
                        </span>
                        <span className="text-xs text-zinc-500">
                          Matched colour code
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplySearchedPalette(parsedSearchColor)}
                        className="rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Build 4-Stop Palette
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-2.5">
                      <span className="text-xs text-zinc-500 mr-1">Apply to stop:</span>
                      {(
                        [
                          { key: 'color0', label: 'Base' },
                          { key: 'color1', label: 'Primary' },
                          { key: 'color2', label: 'Midtone' },
                          { key: 'color3', label: 'Core' },
                        ] as const
                      ).map(({ key, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleApplySearchedStop(key, parsedSearchColor)}
                          className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-semibold text-zinc-950">
                    {parsedSearchColor ? 'Closest Risograph Presets' : 'Risograph Ink Presets'}
                  </h3>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {filteredPresets.length} {filteredPresets.length === 1 ? 'preset' : 'presets'}
                  </span>
                </div>

                {filteredPresets.length > 0 ? (
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {filteredPresets.map((preset) => {
                      const isActive = preset.id === activePresetId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-zinc-950 bg-white text-zinc-950 shadow-sm'
                              : 'border-zinc-200 bg-white/70 text-zinc-700 hover:border-zinc-300 hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{preset.name}</div>
                            <div className="mt-0.5 text-xs text-zinc-500 truncate">
                              {preset.inkNote}
                            </div>
                          </div>
                          <div className="flex shrink-0 -space-x-1" aria-hidden="true">
                            {[
                              preset.config.color0,
                              preset.config.color1,
                              preset.config.color2,
                              preset.config.color3,
                            ].map((swatch, idx) => (
                              <span
                                key={idx}
                                className="h-4 w-4 rounded-full border border-black/15"
                                style={{ backgroundColor: swatch }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-5 text-sm text-zinc-600">
                    No preset matched &ldquo;{colorSearch}&rdquo;. Enter a full 3- or 6-digit hex code (for example{' '}
                    <code className="font-mono text-xs text-zinc-900">#ff5d4d</code>) to generate a custom palette or apply it directly.
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-950">Custom Ink Stops</h3>
                  <span className="text-xs text-zinc-500">
                    Editing: <strong className="font-medium text-zinc-900">{STOP_LABELS[selectedStop]}</strong>
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      { key: 'color0', label: 'Deep Base' },
                      { key: 'color1', label: 'Primary Ink' },
                      { key: 'color2', label: 'Midtone Ink' },
                      { key: 'color3', label: 'Core Light' },
                    ] as const
                  ).map(({ key, label }) => {
                    const isSelected = selectedStop === key;
                    return (
                      <div
                        key={key}
                        onClick={() => setSelectedStop(key)}
                        className={`flex flex-col gap-2 rounded-xl border bg-white p-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-zinc-950 shadow-sm'
                            : 'border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-medium text-zinc-700">{label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            aria-label={`${label} colour picker`}
                            value={config[key]}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStop(key);
                            }}
                            onChange={(e) => {
                              setStopDrafts((prev) => {
                                const next = { ...prev };
                                delete next[key];
                                return next;
                              });
                              setConfig((prev) => ({ ...prev, [key]: e.target.value }));
                            }}
                            className="h-7 w-7 shrink-0 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
                          />
                          <input
                            type="text"
                            aria-label={`${label} hex code`}
                            value={stopDrafts[key] ?? config[key]}
                            onFocus={() => setSelectedStop(key)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStopInputChange(key, e.target.value)}
                            onBlur={() => handleStopInputBlur(key)}
                            spellCheck={false}
                            className="w-full min-w-0 rounded border border-transparent bg-transparent px-1 py-0.5 font-mono text-xs text-zinc-800 uppercase tabular-nums focus:border-zinc-300 focus:bg-zinc-50 focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Search with colour code inside Custom Ink Stops */}
                <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <label htmlFor="spot-ink-search" className="text-xs font-medium text-zinc-700">
                      Search colour code or ink spot for {STOP_LABELS[selectedStop]}
                    </label>
                    <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 self-start sm:self-auto">
                      {(
                        [
                          { key: 'color0', label: 'Base' },
                          { key: 'color1', label: 'Primary' },
                          { key: 'color2', label: 'Midtone' },
                          { key: 'color3', label: 'Core' },
                        ] as const
                      ).map(({ key, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedStop(key)}
                          className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            selectedStop === key
                              ? 'bg-white text-zinc-950 shadow-sm'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                        aria-hidden="true"
                      />
                      <input
                        id="spot-ink-search"
                        type="text"
                        value={spotSearch}
                        onChange={(e) => setSpotSearch(e.target.value)}
                        placeholder="Search hex (#ff48b0, 1d4ed8), rgb(...), or ink name (Coral, Cobalt)..."
                        className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                      />
                      {spotSearch && (
                        <button
                          type="button"
                          onClick={() => setSpotSearch('')}
                          aria-label="Clear custom ink spot search"
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {parsedSpotColor && (
                      <button
                        type="button"
                        onClick={() => handleApplySearchedStop(selectedStop, parsedSpotColor)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-white/30 shrink-0"
                          style={{ backgroundColor: parsedSpotColor }}
                          aria-hidden="true"
                        />
                        <span>Apply {parsedSpotColor.toUpperCase()}</span>
                      </button>
                    )}
                  </div>

                  {filteredSpotInks.length > 0 ? (
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 pt-1">
                      {filteredSpotInks.map((ink) => {
                        const isCurrentStopColor =
                          config[selectedStop].toLowerCase() === ink.hex.toLowerCase();
                        return (
                          <button
                            key={ink.hex + ink.name}
                            type="button"
                            onClick={() => handleApplySearchedStop(selectedStop, ink.hex)}
                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                              isCurrentStopColor
                                ? 'border-zinc-950 bg-zinc-50 text-zinc-950'
                                : 'border-zinc-200/80 bg-white text-zinc-700 hover:border-zinc-400'
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded border border-black/15 shrink-0"
                              style={{ backgroundColor: ink.hex }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">{ink.name}</div>
                              <div className="font-mono text-[11px] text-zinc-500 uppercase tabular-nums">
                                {ink.hex}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="pt-1 text-xs text-zinc-500">
                      No matching spot ink for &ldquo;{spotSearch}&rdquo;. Enter a full hex code like{' '}
                      <code className="font-mono text-zinc-800">#ff48b0</code> to apply it directly to {STOP_LABELS[selectedStop]}.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Quantitative Sliders & Sample Image */}
            <div className="lg:col-span-6 rounded-xl border border-zinc-200 bg-white p-6 space-y-6">
              <SliderField
                label="Contrast"
                description="Higher = punchy graphic separation with pure negative space; lower = hazy tonal wash."
                valueDisplay={config.contrast.toFixed(2)}
                min={0.35}
                max={2.4}
                step={0.05}
                value={config.contrast}
                onChange={(v) => setConfig((prev) => ({ ...prev, contrast: v }))}
              />

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="flow-angle-slider" className="font-medium text-zinc-800">
                    Flow Angle
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[0, 45, 90].map((deg) => (
                        <button
                          key={deg}
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, flowAngle: deg }))}
                          className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                            Math.round(config.flowAngle) === deg
                              ? 'bg-zinc-950 text-white'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {deg}°
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-xs text-zinc-600 tabular-nums w-10 text-right">
                      {Math.round(config.flowAngle)}°
                    </span>
                  </div>
                </div>
                <input
                  id="flow-angle-slider"
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={config.flowAngle}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, flowAngle: parseFloat(e.target.value) }))
                  }
                  className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-950"
                />
                <p className="mt-1.5 text-xs text-zinc-500">
                  Direction in degrees the ribbons stretch and drift along (0° = horizontal, 90° = vertical).
                </p>
              </div>

              <SliderField
                label="Detail"
                description={
                  config.detail >= 0.6
                    ? 'Above 0.6 produces grainy storm-cloud texture. Lower below 0.6 for cleaner poster bands.'
                    : 'Fine secondary turbulence layered on the main field. Keep below 0.6 for clean poster bands.'
                }
                valueDisplay={config.detail.toFixed(2)}
                min={0}
                max={1}
                step={0.02}
                value={config.detail}
                onChange={(v) => setConfig((prev) => ({ ...prev, detail: v }))}
              />

              <SliderField
                label="Glow"
                description="Strength of the slowly drifting bright hotspot that anchors the composition."
                valueDisplay={`${Math.round(config.coreGlow * 100)}%`}
                min={0}
                max={1.5}
                step={0.02}
                value={config.coreGlow}
                onChange={(v) => setConfig((prev) => ({ ...prev, coreGlow: v }))}
              />

              <div className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2">
                <SliderField
                  label="Bayer Pixel Scale"
                  valueDisplay={`${config.pixelSize.toFixed(1)} px`}
                  min={2}
                  max={10}
                  step={0.5}
                  value={config.pixelSize}
                  onChange={(v) => setConfig((prev) => ({ ...prev, pixelSize: v }))}
                />
                <SliderField
                  label="Flow Speed"
                  valueDisplay={`${config.speed.toFixed(2)}×`}
                  min={0}
                  max={2}
                  step={0.05}
                  value={config.speed}
                  onChange={(v) => setConfig((prev) => ({ ...prev, speed: v }))}
                />
                <SliderField
                  label="Ribbon Turbulence"
                  valueDisplay={config.turbulence.toFixed(2)}
                  min={0.5}
                  max={2.2}
                  step={0.05}
                  value={config.turbulence}
                  onChange={(v) => setConfig((prev) => ({ ...prev, turbulence: v }))}
                />
                <SliderField
                  label="Paper Tooth Grain"
                  valueDisplay={`${Math.round(config.paperGrain * 100)}%`}
                  min={0}
                  max={0.18}
                  step={0.01}
                  value={config.paperGrain}
                  onChange={(v) => setConfig((prev) => ({ ...prev, paperGrain: v }))}
                />
              </div>

              {/* Sample Image (Cover-Fit Halftone) */}
              <div className="border-t border-zinc-100 pt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label htmlFor="sample-image-url" className="text-sm font-medium text-zinc-800">
                      Sample Image
                    </label>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Optional HTTPS image halftoned through the dither screen instead of the procedural field (cover-fit).
                    </p>
                  </div>
                  {config.sampleImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrlInput('');
                        setImageError('');
                        setConfig((prev) => ({ ...prev, sampleImageUrl: '' }));
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      <span>Clear Image</span>
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleApplySampleImageUrl(imageUrlInput);
                  }}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <input
                    id="sample-image-url"
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Halftone URL
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrlInput('');
                      handleApplySampleImageUrl(DEMO_SAMPLE_IMAGE);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      config.sampleImageUrl === DEMO_SAMPLE_IMAGE
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-white'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Use Demo Photo</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadLocalImage(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-400 hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload Local Image</span>
                  </button>

                  {imageStatus === 'loading' && (
                    <span className="text-xs text-zinc-500">Loading image texture…</span>
                  )}
                  {imageStatus === 'ready' && (
                    <span className="text-xs text-zinc-600">Cover-fit halftone active</span>
                  )}
                </div>

                {imageStatus === 'error' && imageError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {imageError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Export Drop-In Code Section */}
        <section id="export" className="border-t border-zinc-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-14 md:py-16">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950">
                  Watermark-Free Drop-In Replacement
                </h2>
                <p className="mt-1.5 text-sm text-zinc-600">
                  Remove the external <code className="font-mono text-xs text-zinc-800">cdn.aidesigner.ai/effects/runtime/v1.js</code>{' '}
                  script tag and paste this self-contained snippet inside your{' '}
                  <code className="font-mono text-xs text-zinc-800">class=&quot;relative isolate&quot;</code> section.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
                  <button
                    type="button"
                    onClick={() => setCodeTab('html')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      codeTab === 'html'
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    HTML + Script
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('react')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      codeTab === 'react'
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    React Usage
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(displayedCode, 'export')}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'export' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Snippet</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950">
              <pre className="max-h-[420px] overflow-auto p-5 font-mono text-xs leading-relaxed text-zinc-100">
                <code>{displayedCode}</code>
              </pre>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer className="border-t border-zinc-200 bg-[#faf9f6] py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <span>Backdrop Studio · Local WebGL Shaders</span>
          <span>Zero external runtime requests · Respects prefers-reduced-motion</span>
        </div>
      </footer>
    </div>
  );
}
