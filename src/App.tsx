import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Ban,
  Download,
  Lock,
  RectangleHorizontal,
  RectangleVertical,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  THEME_OPTIONS,
  YardSaleCanvas,
  parsePriceTokens,
} from './components/YardSaleCanvas';
import type {
  ArrowDirection,
  HostContext,
  HostTier,
  PageOrientation,
  PaperConfig,
  PaperSize,
  PrintMode,
  TagDensity,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  PAPER_CONFIGS,
  exportSvgStream,
  formatBytes,
  isStandaloneWindow,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'yard-sale-sign-printable-price-tags-generator';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const HEADLINE_PRESETS = ['YARD SALE', 'GARAGE SALE', 'ESTATE SALE'] as const;

const PRICE_LIST_PRESETS = [
  { label: 'Standard', value: '$1, $2, $5, $10, $20, Blank' },
  { label: 'Budget', value: '25¢, 50¢, $1, $2, $3, $5' },
  { label: 'All Blank', value: 'Blank' },
] as const;

const MODE_OPTIONS: Array<{ id: PrintMode; label: string; meta: string }> = [
  { id: 'poster', label: 'Poster', meta: '1 page' },
  { id: 'tags', label: 'Price Tags', meta: '1 page' },
  { id: 'both', label: 'Both', meta: '2 pages' },
];

const ARROW_OPTIONS: Array<{
  id: ArrowDirection;
  label: string;
}> = [
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'up', label: 'Up' },
  { id: 'none', label: 'None' },
];

const ORIENTATION_OPTIONS: Array<{
  id: PageOrientation;
  label: string;
}> = [
  { id: 'portrait', label: 'Portrait' },
  { id: 'landscape', label: 'Landscape' },
];

interface YardSaleFormState extends Record<string, unknown> {
  mode: PrintMode;
  orientation: PageOrientation;
  paperSize: PaperSize;
  themeId: ThemeId;
  headline: string;
  dateTime: string;
  address: string;
  highlightNote: string;
  arrowDirection: ArrowDirection;
  pricesInput: string;
  itemsInput: string;
  tagDensity: TagDensity;
}

const DEFAULT_FORM_STATE: YardSaleFormState = {
  mode: 'poster',
  orientation: 'portrait',
  paperSize: 'letter',
  themeId: 'ink-saver',
  headline: 'YARD SALE',
  dateTime: 'SAT & SUN · 8 AM – 2 PM',
  address: '742 MAPLEWOOD AVE',
  highlightNote: 'Furniture, Tools, Kids & More · Cash / Venmo',
  arrowDirection: 'right',
  pricesInput: '$1, $2, $5, $10, $20, Blank',
  itemsInput: '',
  tagDensity: '12-up',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_MODES = new Set<PrintMode>(['poster', 'tags', 'both']);
const VALID_ORIENTATIONS = new Set<PageOrientation>(['portrait', 'landscape']);
const VALID_ARROWS = new Set<ArrowDirection>(['left', 'right', 'up', 'none']);
const VALID_DENSITIES = new Set<TagDensity>(['12-up', '24-up']);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: YardSaleFormState
): YardSaleFormState {
  const mode: PrintMode =
    typeof raw.mode === 'string' && VALID_MODES.has(raw.mode as PrintMode)
      ? (raw.mode as PrintMode)
      : defaults.mode;
  const orientation: PageOrientation =
    typeof raw.orientation === 'string' &&
    VALID_ORIENTATIONS.has(raw.orientation as PageOrientation)
      ? (raw.orientation as PageOrientation)
      : defaults.orientation;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;
  const headline =
    typeof raw.headline === 'string' ? raw.headline.slice(0, 28) : defaults.headline;
  const dateTime =
    typeof raw.dateTime === 'string' ? raw.dateTime.slice(0, 38) : defaults.dateTime;
  const address =
    typeof raw.address === 'string' ? raw.address.slice(0, 40) : defaults.address;
  const highlightNote =
    typeof raw.highlightNote === 'string'
      ? raw.highlightNote.slice(0, 52)
      : defaults.highlightNote;
  const arrowDirection: ArrowDirection =
    typeof raw.arrowDirection === 'string' &&
    VALID_ARROWS.has(raw.arrowDirection as ArrowDirection)
      ? (raw.arrowDirection as ArrowDirection)
      : defaults.arrowDirection;
  const pricesInput =
    typeof raw.pricesInput === 'string'
      ? raw.pricesInput.slice(0, 160)
      : defaults.pricesInput;
  const itemsInput =
    typeof raw.itemsInput === 'string'
      ? raw.itemsInput.slice(0, 220)
      : defaults.itemsInput;
  const tagDensity: TagDensity =
    typeof raw.tagDensity === 'string' &&
    VALID_DENSITIES.has(raw.tagDensity as TagDensity)
      ? (raw.tagDensity as TagDensity)
      : defaults.tagDensity;

  return {
    mode,
    orientation,
    paperSize,
    themeId,
    headline,
    dateTime,
    address,
    highlightNote,
    arrowDirection,
    pricesInput,
    itemsInput,
    tagDensity,
  };
}

function toSafeFilename(
  mode: PrintMode,
  headline: string,
  tagDensity: TagDensity
): string {
  const slugify = (input: string) =>
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);

  if (mode === 'tags') {
    return `yard-sale-price-tags-${tagDensity}.pdf`;
  }

  const headlineSlug = slugify(headline);
  if (!headlineSlug) {
    return `${TOOL_SLUG}.pdf`;
  }
  return mode === 'both'
    ? `${headlineSlug}-sign-and-price-tags.pdf`
    : `${headlineSlug}-directional-sign.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    mode,
    orientation,
    paperSize,
    themeId,
    headline,
    dateTime,
    address,
    highlightNote,
    arrowDirection,
    pricesInput,
    itemsInput,
    tagDensity,
  } = formState;

  const pageCount = mode === 'both' ? 2 : 1;

  const updateFormField = useCallback(
    <K extends keyof YardSaleFormState>(field: K, value: YardSaleFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Yard Sale sign copy, $1–$20 price list, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const basePaper = PAPER_CONFIGS[paperSize];
  const paper: PaperConfig = useMemo(
    () =>
      orientation === 'landscape'
        ? {
            ...basePaper,
            widthPt: basePaper.heightPt,
            heightPt: basePaper.widthPt,
          }
        : basePaper,
    [basePaper, orientation]
  );
  const densityOptions = useMemo(
    () => [
      {
        id: '12-up' as TagDensity,
        label: '12-up',
        detail: orientation === 'landscape' ? '4 × 3 large tags' : '3 × 4 large tags',
      },
      {
        id: '24-up' as TagDensity,
        label: '24-up',
        detail: orientation === 'landscape' ? '6 × 4 compact tags' : '4 × 6 compact tags',
      },
    ],
    [orientation]
  );
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const parsedPrices = useMemo(() => parsePriceTokens(pricesInput), [pricesInput]);
  const totalTagSlots = tagDensity === '24-up' ? 24 : 12;

  const showPosterControls = mode === 'poster' || mode === 'both';
  const showTagControls = mode === 'tags' || mode === 'both';
  const tagsSectionNumber = showPosterControls ? 3 : 2;
  const themesSectionNumber = showPosterControls && showTagControls ? 4 : 3;

  const handleExport = () => {
    const activeRefs = svgRefs.current.slice(0, pageCount);
    const result = exportSvgStream(activeRefs, {
      pageSize: paper.id,
      widthPt: paper.widthPt,
      heightPt: paper.heightPt,
      filename: toSafeFilename(mode, headline, tagDensity),
      isProTheme: activeTheme.isPro,
    });

    if (result.pageCount === 0) {
      showToast({
        tone: 'error',
        title: 'No printable vector sheets found',
        detail: 'Unable to serialize SVG stream from the preview stage.',
      });
      return;
    }

    const sizeLabel = formatBytes(result.totalBytes);
    const proFlag = activeTheme.isPro ? 'Pro theme' : 'Free theme';
    const pageWord = result.pageCount === 1 ? 'page' : 'pages';

    if (result.mode === 'standalone') {
      showToast({
        tone: 'success',
        title: 'Vector SVG stream generated',
        detail: `${result.pageCount} ${pageWord} · ${paper.shortLabel} · ${proFlag} · ${sizeLabel}`,
      });
    } else if (result.mode === 'iframe') {
      showToast({
        tone: 'info',
        title: 'Sent to PrintReady host',
        detail: `${result.pageCount} ${pageWord} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else if (result.mode === 'android') {
      showToast({
        tone: 'info',
        title: 'Sent to Android print bridge',
        detail: `${result.pageCount} ${pageWord} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else {
      showToast({
        tone: 'info',
        title: 'Sent to iOS print bridge',
        detail: `${result.pageCount} ${pageWord} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    }
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      className="w-full lg:w-auto min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">Download Vector PDF</span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Print Mode & Orientation */}
      <section aria-labelledby="section-mode" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-mode" className="text-xs font-semibold text-slate-900">
            1. Print Mode &amp; Orientation
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Print mode"
          className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
        >
          {MODE_OPTIONS.map((option) => {
            const isSelected = mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('mode', option.id)}
                className={`min-h-[44px] px-2 py-1.5 rounded-lg text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="block text-xs font-semibold leading-tight whitespace-nowrap">
                  {option.label}
                </span>
                <span className="block text-[10px] text-slate-500 leading-tight mt-0.5 font-tabular whitespace-nowrap">
                  {option.meta}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="radiogroup"
          aria-label="Page orientation"
          className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
        >
          {ORIENTATION_OPTIONS.map((option) => {
            const isSelected = orientation === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('orientation', option.id)}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.id === 'portrait' ? (
                  <RectangleVertical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <RectangleHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Directional Sign Controls */}
      {showPosterControls ? (
        <>
          <section aria-labelledby="section-poster" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="section-poster" className="text-xs font-semibold text-slate-900">
                2. Directional Sign
              </h2>
              <span className="text-[11px] text-slate-500 whitespace-nowrap">
                50 ft readability
              </span>
            </div>

            {/* Headline Presets + Custom Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sign-headline" className="text-xs font-medium text-slate-700">
                  Headline
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {headline.length}/28
                </span>
              </div>

              <div
                role="group"
                aria-label="Headline presets"
                className="grid grid-cols-3 gap-1.5"
              >
                {HEADLINE_PRESETS.map((preset) => {
                  const isActive = headline.trim().toUpperCase() === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => updateFormField('headline', preset)}
                      className={`min-h-[34px] min-w-0 px-1.5 sm:px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                        isActive
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>

              <input
                id="sign-headline"
                type="text"
                value={headline}
                maxLength={28}
                onChange={(e) => updateFormField('headline', e.target.value)}
                placeholder="YARD SALE (or custom title)"
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>

            {/* Dates & Time */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sign-datetime" className="text-xs font-medium text-slate-700">
                  Dates &amp; Time
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {dateTime.length}/38
                </span>
              </div>
              <input
                id="sign-datetime"
                type="text"
                value={dateTime}
                maxLength={38}
                onChange={(e) => updateFormField('dateTime', e.target.value)}
                placeholder="SAT & SUN · 8 AM – 2 PM"
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>

            {/* Street Address */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sign-address" className="text-xs font-medium text-slate-700">
                  Address
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {address.length}/40
                </span>
              </div>
              <input
                id="sign-address"
                type="text"
                value={address}
                maxLength={40}
                onChange={(e) => updateFormField('address', e.target.value)}
                placeholder="742 MAPLEWOOD AVE"
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>

            {/* Optional Highlight Note */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sign-note" className="text-xs font-medium text-slate-700">
                  Highlight Note{' '}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {highlightNote.length}/52
                </span>
              </div>
              <input
                id="sign-note"
                type="text"
                value={highlightNote}
                maxLength={52}
                onChange={(e) => updateFormField('highlightNote', e.target.value)}
                placeholder="Furniture, Tools, Kids & More · Cash / Venmo"
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>

            {/* Big Vector Arrow Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700">
                Big Vector Arrow
              </span>
              <div
                role="radiogroup"
                aria-label="Directional arrow"
                className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
              >
                {ARROW_OPTIONS.map((option) => {
                  const isSelected = arrowDirection === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => updateFormField('arrowDirection', option.id)}
                      className={`min-h-[36px] min-w-0 px-1 sm:px-2 py-1.5 rounded-lg inline-flex items-center justify-center gap-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                        isSelected
                          ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {option.id === 'left' ? (
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : option.id === 'right' ? (
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : option.id === 'up' ? (
                        <ArrowUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />
        </>
      ) : null}

      {/* Price Tags Controls */}
      {showTagControls ? (
        <>
          <section aria-labelledby="section-tags" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="section-tags" className="text-xs font-semibold text-slate-900">
                {tagsSectionNumber}. Price Tags
              </h2>
              <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
                {parsedPrices.length}{' '}
                {parsedPrices.length === 1 ? 'value' : 'values'} · {totalTagSlots} tags
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="tag-prices" className="text-xs font-medium text-slate-700">
                  Prices (comma-separated)
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {pricesInput.length}/160
                </span>
              </div>

              <textarea
                id="tag-prices"
                rows={2}
                value={pricesInput}
                maxLength={160}
                onChange={(e) => updateFormField('pricesInput', e.target.value)}
                placeholder="$1, $2, $5, $10, $20, Blank"
                className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-slate-500">
                <span>Use &ldquo;Blank&rdquo; for write-in tags.</span>
                <div className="flex items-center gap-2 shrink-0">
                  {PRICE_LIST_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => updateFormField('pricesInput', preset.value)}
                      className="font-medium text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="tag-items" className="text-xs font-medium text-slate-700">
                  Item Labels{' '}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {itemsInput.length}/220
                </span>
              </div>

              <textarea
                id="tag-items"
                rows={2}
                value={itemsInput}
                maxLength={220}
                onChange={(e) => updateFormField('itemsInput', e.target.value)}
                placeholder="Books, Coffee Mug, Table Lamp, Kids Bike, Jacket, Blank"
                className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-slate-500">
                <span>Leave blank to handwrite on printed line.</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateFormField(
                        'itemsInput',
                        'Books, Kitchen, Lamp, Toys, Tools, Blank'
                      )
                    }
                    className="font-medium text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                  >
                    Sample
                  </button>
                  {itemsInput.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => updateFormField('itemsInput', '')}
                      className="font-medium text-slate-600 hover:text-slate-900 underline-offset-2 hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700">
                Sheet Density
              </span>
              <div
                role="radiogroup"
                aria-label="Price tag density"
                className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
              >
                {densityOptions.map((option) => {
                  const isSelected = tagDensity === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => updateFormField('tagDensity', option.id)}
                      className={`min-h-[44px] px-2.5 py-1.5 rounded-lg text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                        isSelected
                          ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <span className="block text-xs font-semibold leading-tight whitespace-nowrap">
                        {option.label}
                      </span>
                      <span className="block text-[10px] text-slate-500 leading-tight mt-0.5 font-tabular whitespace-nowrap">
                        {option.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />
        </>
      ) : null}

      {/* Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            {themesSectionNumber}. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · Neon paper or 65–110 lb (176–300 gsm) cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Neon Paper for Ink Saver
          </strong>
          Print the free Ink Saver theme on fluorescent yellow, lime, or pink paper for maximum
          roadside visibility without spending color ink.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Mount &amp; Weatherproof Signs
          </strong>
          Print at 100% / Actual Size, slip directional signs into clear sheet protectors, and tape
          onto sturdy cardboard or foam board.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Clean Cut &amp; Hole Punch
          </strong>
          Trim straight along the dashed grid guides with a paper cutter, then punch through each
          top circle for twine, yarn, or safety pins.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Yard Sale Sign & Printable Price Tags Generator"
      toolSubtitle="Bold directional signs & cut-out price tag sheets"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <YardSaleCanvas
          mode={mode}
          headline={headline}
          dateTime={dateTime}
          address={address}
          highlightNote={highlightNote}
          arrowDirection={arrowDirection}
          pricesInput={pricesInput}
          itemsInput={itemsInput}
          tagDensity={tagDensity}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
