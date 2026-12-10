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
import { FlutedGlassBackdrop, type FlutedGlassConfig } from './FlutedGlassBackdrop';
import type { SampleImageStatus } from './RisoDitherBackdrop';
import { SliderField } from './SliderField';
import {
  FLUTED_GLASS_PRESETS,
  generateFlutedGlassReactSnippet,
  type FlutedGlassPreset,
} from '../lib/flutedGlassPresets';
import {
  DEMO_SAMPLE_IMAGE,
  RISO_SPOT_INKS,
  colorDistance,
  parseColorCode,
} from '../lib/risoPresets';

type CodeTab = 'html' | 'react';
type GlassStopKey = 'bgColor' | 'color1' | 'color2' | 'accentColor';

const GLASS_STOP_LABELS: Record<GlassStopKey, string> = {
  bgColor: 'Backdrop Base',
  color1: 'Primary Light',
  color2: 'Secondary Glow',
  accentColor: 'Accent Core',
};

interface FlutedGlassStudioProps {
  config: FlutedGlassConfig;
  setConfig: React.Dispatch<React.SetStateAction<FlutedGlassConfig>>;
  activePresetId: string;
  setActivePresetId: (id: string) => void;
  htmlSnippet: string;
  copiedId: string | null;
  onCopy: (text: string, id: string) => void;
}

export function FlutedGlassStudio({
  config,
  setConfig,
  activePresetId,
  setActivePresetId,
  htmlSnippet,
  copiedId,
  onCopy,
}: FlutedGlassStudioProps) {
  const [cleanCanvasMode, setCleanCanvasMode] = useState<boolean>(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('html');
  const [selectedStop, setSelectedStop] = useState<GlassStopKey>('color2');
  const [spotSearch, setSpotSearch] = useState<string>('');
  const [stopDrafts, setStopDrafts] = useState<Partial<Record<GlassStopKey, string>>>({});
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [imageStatus, setImageStatus] = useState<SampleImageStatus>('idle');
  const [imageError, setImageError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePreset = useMemo<FlutedGlassPreset>(
    () =>
      FLUTED_GLASS_PRESETS.find((p) => p.id === activePresetId) ??
      FLUTED_GLASS_PRESETS[0],
    [activePresetId]
  );

  const parsedSpotColor = useMemo(() => parseColorCode(spotSearch), [spotSearch]);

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

  const reactSnippet = useMemo(
    () => generateFlutedGlassReactSnippet(config),
    [config]
  );
  const displayedCode = codeTab === 'html' ? htmlSnippet : reactSnippet;

  const handleSelectPreset = (preset: FlutedGlassPreset) => {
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

  const handleApplyStopColor = (key: GlassStopKey, hex: string) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setConfig((prev) => ({ ...prev, [key]: hex }));
  };

  const handleStopInputChange = (key: GlassStopKey, rawValue: string) => {
    setStopDrafts((prev) => ({ ...prev, [key]: rawValue }));
    const parsed = parseColorCode(rawValue);
    if (parsed) {
      setConfig((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  const handleStopInputBlur = (key: GlassStopKey) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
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

  return (
    <>
      {/* Live Backdrop Stage using exact relative isolate + -z-10 structure */}
      <section
        id="preview"
        className="relative isolate flex min-h-[540px] md:min-h-[600px] items-end border-b border-zinc-200"
      >
        <FlutedGlassBackdrop
          config={config}
          onImageStatusChange={(status, message) => {
            setImageStatus(status);
            setImageError(message ?? '');
          }}
        />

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
                  Design 03 · Cylindrical Optical Refraction · Zero External Scripts · Zero Watermark
                </p>
                <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                  Architectural Fluted Glass, refracted on GPU.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
                  Cylindrical glass flutes bend drifting light orbs or cover-fit photography with
                  chromatic dispersion and frosted specular ridges inside your{' '}
                  <code className="font-mono text-sm text-white">relative isolate</code> section.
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
              Fluted Glass Palette &amp; Optics
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Tune flute density, orientation angle, cylindrical refraction, chromatic dispersion, and frosted diffusion.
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
          {/* Left Column: Presets + Custom Light Stops */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-zinc-950">Fluted Glass Presets</h3>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {FLUTED_GLASS_PRESETS.length} presets
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {FLUTED_GLASS_PRESETS.map((preset) => {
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
                          {preset.glassNote}
                        </div>
                      </div>
                      <div className="flex shrink-0 -space-x-1" aria-hidden="true">
                        {[
                          preset.config.bgColor,
                          preset.config.color1,
                          preset.config.color2,
                          preset.config.accentColor,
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
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-zinc-950">Custom Ink Stops</h3>
                <span className="text-xs text-zinc-500">
                  Editing:{' '}
                  <strong className="font-medium text-zinc-900">
                    {GLASS_STOP_LABELS[selectedStop]}
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { key: 'bgColor', label: 'Backdrop Base' },
                    { key: 'color1', label: 'Primary Light' },
                    { key: 'color2', label: 'Secondary Glow' },
                    { key: 'accentColor', label: 'Accent Core' },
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
                      <span className="text-xs font-medium text-zinc-700">{label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={`${label} colour picker`}
                          value={config[key]}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStop(key);
                          }}
                          onChange={(e) => handleApplyStopColor(key, e.target.value)}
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

              <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 space-y-3">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <label htmlFor="glass-spot-search" className="text-xs font-medium text-zinc-700">
                    Search colour code or ink spot for {GLASS_STOP_LABELS[selectedStop]}
                  </label>
                  <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 self-start sm:self-auto">
                    {(
                      [
                        { key: 'bgColor', label: 'Base' },
                        { key: 'color1', label: 'Primary' },
                        { key: 'color2', label: 'Secondary' },
                        { key: 'accentColor', label: 'Accent' },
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
                      id="glass-spot-search"
                      type="text"
                      value={spotSearch}
                      onChange={(e) => setSpotSearch(e.target.value)}
                      placeholder="Search hex (#06b6d4, 1d4ed8), rgb(...), or ink name..."
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                    />
                    {spotSearch && (
                      <button
                        type="button"
                        onClick={() => setSpotSearch('')}
                        aria-label="Clear fluted glass colour search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {parsedSpotColor && (
                    <button
                      type="button"
                      onClick={() => handleApplyStopColor(selectedStop, parsedSpotColor)}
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
                      const isCurrent =
                        config[selectedStop].toLowerCase() === ink.hex.toLowerCase();
                      return (
                        <button
                          key={ink.hex + ink.name}
                          type="button"
                          onClick={() => handleApplyStopColor(selectedStop, ink.hex)}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                            isCurrent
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
                    No matching swatch for &ldquo;{spotSearch}&rdquo;. Enter a full hex code like{' '}
                    <code className="font-mono text-zinc-800">#06b6d4</code> to apply it directly.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Fluted Glass Optics Controls */}
          <div className="lg:col-span-6 rounded-xl border border-zinc-200 bg-white p-6 space-y-6">
            <SliderField
              label="Flute Count"
              description="Number of cylindrical glass ribs spanning the viewport."
              valueDisplay={`${Math.round(config.flutes)} ribs`}
              min={8}
              max={64}
              step={1}
              value={config.flutes}
              onChange={(v) => setConfig((prev) => ({ ...prev, flutes: v }))}
            />

            <div>
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="glass-angle-slider" className="font-medium text-zinc-800">
                  Flute Orientation Angle
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[0, 15, 90].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, angle: deg }))}
                        className={`rounded px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                          Math.round(config.angle) === deg
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                        }`}
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-zinc-600 tabular-nums w-10 text-right">
                    {Math.round(config.angle)}°
                  </span>
                </div>
              </div>
              <input
                id="glass-angle-slider"
                type="range"
                min={-90}
                max={90}
                step={1}
                value={config.angle}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, angle: parseFloat(e.target.value) }))
                }
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-950"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                0° = vertical reeded glass ribs, 90° = horizontal architectural louvers.
              </p>
            </div>

            <SliderField
              label="Cylindrical Refraction"
              description="Optical lens warp across each curved glass rib."
              valueDisplay={config.refraction.toFixed(2)}
              min={0}
              max={2.0}
              step={0.05}
              value={config.refraction}
              onChange={(v) => setConfig((prev) => ({ ...prev, refraction: v }))}
            />

            <SliderField
              label="Chromatic Dispersion"
              description="Subtle prism RGB split along cylindrical flute edges."
              valueDisplay={config.dispersion.toFixed(2)}
              min={0}
              max={1.5}
              step={0.05}
              value={config.dispersion}
              onChange={(v) => setConfig((prev) => ({ ...prev, dispersion: v }))}
            />

            <div className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-3">
              <SliderField
                label="Frosted Diffusion"
                valueDisplay={`${Math.round(config.frost * 100)}%`}
                min={0}
                max={0.8}
                step={0.02}
                value={config.frost}
                onChange={(v) => setConfig((prev) => ({ ...prev, frost: v }))}
              />
              <SliderField
                label="Ridge Highlight"
                valueDisplay={`${Math.round(config.highlight * 100)}%`}
                min={0}
                max={1.5}
                step={0.02}
                value={config.highlight}
                onChange={(v) => setConfig((prev) => ({ ...prev, highlight: v }))}
              />
              <SliderField
                label="Drift Speed"
                valueDisplay={`${config.speed.toFixed(2)}×`}
                min={0}
                max={2.0}
                step={0.05}
                value={config.speed}
                onChange={(v) => setConfig((prev) => ({ ...prev, speed: v }))}
              />
            </div>

            {/* Optional Sample Image through Fluted Glass */}
            <div className="border-t border-zinc-100 pt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label htmlFor="glass-sample-url" className="text-sm font-medium text-zinc-800">
                    Sample Image Behind Glass
                  </label>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Optional HTTPS image refracted cover-fit behind the fluted glass ribs.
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
                  id="glass-sample-url"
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
                  Refract URL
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
                  <span className="text-xs text-zinc-600">Cover-fit refraction active</span>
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
                Fluted Glass Drop-In Replacement
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Replace <code className="font-mono text-xs text-zinc-800">data-aifx=&quot;fluted-glass&quot;</code>{' '}
                and the external <code className="font-mono text-xs text-zinc-800">cdn.aidesigner.ai</code>{' '}
                script with this self-contained WebGL snippet inside{' '}
                <code className="font-mono text-xs text-zinc-800">class=&quot;relative isolate&quot;</code>.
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
                onClick={() => onCopy(displayedCode, 'export-glass')}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'export-glass' ? (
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
  );
}
