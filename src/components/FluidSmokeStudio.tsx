import { useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, Pause, Play, RotateCcw, Search, X } from 'lucide-react';
import { FluidSmokeBackdrop, type FluidSmokeConfig } from './FluidSmokeBackdrop';
import { SliderField } from './SliderField';
import {
  FLUID_SMOKE_PRESETS,
  generateFluidSmokeReactSnippet,
  type FluidSmokePreset,
} from '../lib/fluidSmokePresets';
import { RISO_SPOT_INKS, colorDistance, parseColorCode } from '../lib/risoPresets';

type CodeTab = 'html' | 'react';
type SmokeStopKey = 'bgColor' | 'smokeColor1' | 'smokeColor2' | 'highlightColor';

const SMOKE_STOP_LABELS: Record<SmokeStopKey, string> = {
  bgColor: 'Backdrop Void',
  smokeColor1: 'Primary Smoke',
  smokeColor2: 'Curl Wisp',
  highlightColor: 'Luminous Rim',
};

interface FluidSmokeStudioProps {
  config: FluidSmokeConfig;
  setConfig: React.Dispatch<React.SetStateAction<FluidSmokeConfig>>;
  activePresetId: string;
  setActivePresetId: (id: string) => void;
  htmlSnippet: string;
  copiedId: string | null;
  onCopy: (text: string, id: string) => void;
}

export function FluidSmokeStudio({
  config,
  setConfig,
  activePresetId,
  setActivePresetId,
  htmlSnippet,
  copiedId,
  onCopy,
}: FluidSmokeStudioProps) {
  const [cleanCanvasMode, setCleanCanvasMode] = useState<boolean>(false);
  const [codeTab, setCodeTab] = useState<CodeTab>('html');
  const [selectedStop, setSelectedStop] = useState<SmokeStopKey>('smokeColor2');
  const [spotSearch, setSpotSearch] = useState<string>('');
  const [stopDrafts, setStopDrafts] = useState<Partial<Record<SmokeStopKey, string>>>({});

  const activePreset = useMemo<FluidSmokePreset>(
    () => FLUID_SMOKE_PRESETS.find((p) => p.id === activePresetId) ?? FLUID_SMOKE_PRESETS[0],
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

  const reactSnippet = useMemo(() => generateFluidSmokeReactSnippet(config), [config]);
  const displayedCode = codeTab === 'html' ? htmlSnippet : reactSnippet;

  const handleSelectPreset = (preset: FluidSmokePreset) => {
    setActivePresetId(preset.id);
    setStopDrafts({});
    setConfig((prev) => ({ ...preset.config, paused: prev.paused }));
  };

  const handleReset = () => {
    setStopDrafts({});
    setConfig({ ...activePreset.config, paused: false });
  };

  const handleApplyStopColor = (key: SmokeStopKey, hex: string) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setConfig((prev) => ({ ...prev, [key]: hex }));
  };

  const handleStopInputChange = (key: SmokeStopKey, rawValue: string) => {
    setStopDrafts((prev) => ({ ...prev, [key]: rawValue }));
    const parsed = parseColorCode(rawValue);
    if (parsed) {
      setConfig((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  const handleStopInputBlur = (key: SmokeStopKey) => {
    setStopDrafts((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <>
      {/* Live Backdrop Stage using exact relative isolate + -z-10 structure */}
      <section
        id="preview"
        className="relative isolate flex min-h-[540px] md:min-h-[600px] items-end border-b border-zinc-200"
      >
        <FluidSmokeBackdrop config={config} />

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
                  Design 02 · Volumetric Curl Noise · Zero External Scripts · Zero Watermark
                </p>
                <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                  Volumetric Fluid Smoke, rendered cleanly on GPU.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
                  Multi-stage domain-warped curl noise creates slow drifting smoke and ink plumes
                  inside your <code className="font-mono text-sm text-white">relative isolate</code>{' '}
                  section without loading <code className="font-mono text-sm text-white">cdn.aidesigner.ai</code>.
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
              Fluid Smoke Palette &amp; Curl Controls
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">
              Shape volumetric density, curl turbulence, mist diffusion, and smoke colours in real time.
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
          {/* Left Column: Presets + Custom Smoke Stops */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-sm font-semibold text-zinc-950">Fluid Smoke Presets</h3>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {FLUID_SMOKE_PRESETS.length} presets
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {FLUID_SMOKE_PRESETS.map((preset) => {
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
                          {preset.smokeNote}
                        </div>
                      </div>
                      <div className="flex shrink-0 -space-x-1" aria-hidden="true">
                        {[
                          preset.config.bgColor,
                          preset.config.smokeColor1,
                          preset.config.smokeColor2,
                          preset.config.highlightColor,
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
                    {SMOKE_STOP_LABELS[selectedStop]}
                  </strong>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { key: 'bgColor', label: 'Backdrop Void' },
                    { key: 'smokeColor1', label: 'Primary Smoke' },
                    { key: 'smokeColor2', label: 'Curl Wisp' },
                    { key: 'highlightColor', label: 'Luminous Rim' },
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
                  <label htmlFor="smoke-spot-search" className="text-xs font-medium text-zinc-700">
                    Search colour code or ink spot for {SMOKE_STOP_LABELS[selectedStop]}
                  </label>
                  <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 self-start sm:self-auto">
                    {(
                      [
                        { key: 'bgColor', label: 'Void' },
                        { key: 'smokeColor1', label: 'Primary' },
                        { key: 'smokeColor2', label: 'Wisp' },
                        { key: 'highlightColor', label: 'Rim' },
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
                      id="smoke-spot-search"
                      type="text"
                      value={spotSearch}
                      onChange={(e) => setSpotSearch(e.target.value)}
                      placeholder="Search hex (#06b6d4, 1e3a8a), rgb(...), or ink name..."
                      className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                    />
                    {spotSearch && (
                      <button
                        type="button"
                        onClick={() => setSpotSearch('')}
                        aria-label="Clear smoke ink search"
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

          {/* Right Column: Volumetric Smoke Controls */}
          <div className="lg:col-span-6 rounded-xl border border-zinc-200 bg-white p-6 space-y-6">
            <SliderField
              label="Smoke Density"
              description="Higher = thick opaque ink plumes; lower = translucent atmospheric wisps."
              valueDisplay={config.density.toFixed(2)}
              min={0.35}
              max={2.0}
              step={0.05}
              value={config.density}
              onChange={(v) => setConfig((prev) => ({ ...prev, density: v }))}
            />
            <SliderField
              label="Curl Intensity"
              description="Strength of domain-warped vortex curls and folding smoke ribbons."
              valueDisplay={config.curl.toFixed(2)}
              min={0.4}
              max={2.4}
              step={0.05}
              value={config.curl}
              onChange={(v) => setConfig((prev) => ({ ...prev, curl: v }))}
            />
            <SliderField
              label="Mist Softness"
              description="Higher = diffused soft vapor edges; lower = sculpted ink billows."
              valueDisplay={config.softness.toFixed(2)}
              min={0.15}
              max={1.4}
              step={0.05}
              value={config.softness}
              onChange={(v) => setConfig((prev) => ({ ...prev, softness: v }))}
            />
            <SliderField
              label="Volumetric Glow"
              description="Intensity of the luminous inner rim highlight across smoke curls."
              valueDisplay={`${Math.round(config.glow * 100)}%`}
              min={0}
              max={1.5}
              step={0.02}
              value={config.glow}
              onChange={(v) => setConfig((prev) => ({ ...prev, glow: v }))}
            />
            <div className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2">
              <SliderField
                label="Plume Scale"
                valueDisplay={`${config.scale.toFixed(2)}×`}
                min={0.5}
                max={2.2}
                step={0.05}
                value={config.scale}
                onChange={(v) => setConfig((prev) => ({ ...prev, scale: v }))}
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
          </div>
        </div>
      </section>

      {/* Export Drop-In Code Section */}
      <section id="export" className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-zinc-950">
                Fluid Smoke Drop-In Replacement
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Replace <code className="font-mono text-xs text-zinc-800">data-aifx=&quot;fluid-smoke&quot;</code>{' '}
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
                onClick={() => onCopy(displayedCode, 'export-fluid')}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === 'export-fluid' ? (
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
