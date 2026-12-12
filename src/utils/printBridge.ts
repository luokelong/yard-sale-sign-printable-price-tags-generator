import type {
  ExportMeta,
  ExportMode,
  ExportPayload,
  ExportResult,
  HostContext,
  HostTier,
  PaperConfig,
  PaperSize,
} from '../types/print';

export type {
  ExportMeta,
  ExportMode,
  ExportPayload,
  ExportResult,
  HostContext,
  HostTier,
  PaperConfig,
  PaperSize,
};

export const PAPER_CONFIGS: Record<PaperSize, PaperConfig> = {
  letter: {
    id: 'letter',
    shortLabel: 'US Letter',
    label: 'US Letter (8.5 × 11 in)',
    widthPt: 612,
    heightPt: 792,
    marginPt: 36,
  },
  a4: {
    id: 'a4',
    shortLabel: 'A4',
    label: 'A4 (210 × 297 mm)',
    widthPt: 595.28,
    heightPt: 841.89,
    marginPt: 36,
  },
};

const PROD_ORIGINS = [
  'https://printreadytool.com',
  'https://www.printreadytool.com',
];

export const DEFAULT_HOST_CONTEXT: HostContext = {
  tier: 'free',
  remainingQuota: 1,
};

declare global {
  interface Window {
    webkit?: {
      messageHandlers?: {
        exportSVG?: { postMessage: (payload: ExportPayload) => void };
      };
    };
    // Reserved Android WebView JavascriptInterface
    PrintReadyAndroid?: {
      exportSVG?: (payloadJson: string) => void;
    };
    // Native App direct injection via evaluateJavaScript (bypasses file:// or custom scheme origin limits)
    __PRINTREADY_INIT__?: (payload: Partial<HostContext>) => void;
  }
}

let cachedContext: HostContext = { ...DEFAULT_HOST_CONTEXT };
const listeners = new Set<(ctx: HostContext) => void>();

const isAllowedOrigin = (origin: string): boolean => {
  if (import.meta.env.DEV) return true;
  return PROD_ORIGINS.includes(origin);
};

const getTargetOrigin = (): string => {
  if (import.meta.env.DEV) return '*';
  if (
    typeof document !== 'undefined' &&
    document.referrer.startsWith('https://www.printreadytool.com')
  ) {
    return 'https://www.printreadytool.com';
  }
  return 'https://printreadytool.com';
};

const applyHostContext = (incoming?: Partial<HostContext>) => {
  if (!incoming || typeof incoming !== 'object') return;
  cachedContext = {
    tier: incoming.tier === 'pro' ? 'pro' : 'free',
    remainingQuota:
      typeof incoming.remainingQuota === 'number' && Number.isFinite(incoming.remainingQuota)
        ? incoming.remainingQuota
        : cachedContext.remainingQuota,
  };
  listeners.forEach((cb) => cb(cachedContext));
};

// Mount native injection hook immediately on module load so early App calls before React useEffect are never lost
if (typeof window !== 'undefined') {
  window.__PRINTREADY_INIT__ = (payload) => applyHostContext(payload);
}

export function isStandaloneWindow(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  return (
    window.parent === window &&
    !window.webkit?.messageHandlers?.exportSVG &&
    !window.PrintReadyAndroid?.exportSVG
  );
}

/**
 * Subscribe to host tier/quota context (compatible with both Next.js iframe postMessage and native App injection)
 */
export function subscribeHostInit(
  onUpdate: (context: HostContext) => void
): () => void {
  listeners.add(onUpdate);
  // Immediately sync currently cached context (including early native injection or defaults)
  onUpdate(cachedContext);

  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(onUpdate);
    };
  }

  const handleMessage = (event: MessageEvent) => {
    if (!isAllowedOrigin(event.origin)) return;
    const data = event.data;
    if (
      data &&
      typeof data === 'object' &&
      data.type === 'HOST_INIT' &&
      data.payload &&
      typeof data.payload === 'object'
    ) {
      applyHostContext(data.payload as Partial<HostContext>);
    }
  };

  window.addEventListener('message', handleMessage);
  return () => {
    listeners.delete(onUpdate);
    window.removeEventListener('message', handleMessage);
  };
}

/**
 * Safely serialize multi-page SVGs and dispatch by environment priority:
 * 1. iOS WKWebView -> 2. Android WebView -> 3. Next.js Host iframe -> 4. Standalone print fallback
 */
export function exportSvgStream(
  svgElements: (SVGSVGElement | null)[],
  meta: ExportMeta
): ExportResult {
  const serializer = new XMLSerializer();
  const svgs = svgElements
    .filter((el): el is SVGSVGElement => Boolean(el))
    .map((el) => serializer.serializeToString(el));

  const payload: ExportPayload = {
    svgs,
    ...meta,
  };

  const totalBytes = svgs.reduce(
    (sum, svgMarkup) => sum + new TextEncoder().encode(svgMarkup).length,
    0
  );

  // 1. iOS WKWebView bridge
  const iosHandler =
    typeof window !== 'undefined' ? window.webkit?.messageHandlers?.exportSVG : undefined;
  if (iosHandler && typeof iosHandler.postMessage === 'function') {
    iosHandler.postMessage(payload);
    return {
      mode: 'ios',
      pageCount: svgs.length,
      totalBytes,
      payload,
    };
  }

  // 2. Android WebView (JavascriptInterface accepts serialized JSON string)
  const androidHandler =
    typeof window !== 'undefined' ? window.PrintReadyAndroid?.exportSVG : undefined;
  if (typeof androidHandler === 'function') {
    androidHandler(JSON.stringify(payload));
    return {
      mode: 'android',
      pageCount: svgs.length,
      totalBytes,
      payload,
    };
  }

  // 3. Next.js Host iframe bridge
  if (typeof window !== 'undefined' && window.parent !== window) {
    window.parent.postMessage(
      {
        type: 'TOOL_EXPORT_SVG',
        payload,
      },
      getTargetOrigin()
    );
    return {
      mode: 'iframe',
      pageCount: svgs.length,
      totalBytes,
      payload,
    };
  }

  // 4. Standalone dev mode fallback
  if (import.meta.env.DEV && typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }

  return {
    mode: 'standalone',
    pageCount: svgs.length,
    totalBytes,
    payload,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}
