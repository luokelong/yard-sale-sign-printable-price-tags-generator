import React from 'react';
import type {
  ArrowDirection,
  HostTier,
  PaperConfig,
  PrintMode,
  TagDensity,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Ultra-bold black on white, ideal for neon paper',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#000000]', 'bg-[#525252]'],
  },
  {
    id: 'bright-alert',
    name: 'Bright Alert',
    description: 'High-visibility red & safety yellow roadside blocks',
    isPro: true,
    swatchClasses: ['bg-[#DC2626]', 'bg-[#FEF08A]', 'bg-[#111111]'],
  },
  {
    id: 'craft-market',
    name: 'Craft Market',
    description: 'Warm ivory paper with rustic double-frame border',
    isPro: true,
    swatchClasses: ['bg-[#FAF6EE]', 'bg-[#2C3A2F]', 'bg-[#B45309]'],
  },
  {
    id: 'estate-navy',
    name: 'Estate Navy',
    description: 'Deep navy & antique gold real-estate signage',
    isPro: true,
    swatchClasses: ['bg-[#1E3A5F]', 'bg-[#C9973E]', 'bg-[#FFFFFF]'],
  },
];

interface YardSaleThemePalette {
  pageFill: string;
  outerFrameStroke: string;
  outerFrameWidth: number;
  innerFrameStroke: string | null;
  innerFrameWidth: number;
  accentColor: string;
  headlineBg: string | null;
  headlineText: string;
  detailBg: string | null;
  detailPrimary: string;
  detailSecondary: string;
  arrowBandBg: string | null;
  arrowFill: string;
  arrowStroke: string | null;
  mutedText: string;
  cutLineStroke: string;
  tagBg: string;
  tagHeaderBg: string | null;
  tagBorderStroke: string;
  tagInnerBorderStroke: string | null;
  tagPriceFill: string;
  tagLineStroke: string;
  tagHoleFill: string;
  tagHoleStroke: string;
  displayFont: string;
  bodyFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, YardSaleThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    outerFrameStroke: '#000000',
    outerFrameWidth: 3.5,
    innerFrameStroke: null,
    innerFrameWidth: 0,
    accentColor: '#000000',
    headlineBg: null,
    headlineText: '#000000',
    detailBg: null,
    detailPrimary: '#000000',
    detailSecondary: '#222222',
    arrowBandBg: null,
    arrowFill: '#000000',
    arrowStroke: null,
    mutedText: '#555555',
    cutLineStroke: '#737373',
    tagBg: '#FFFFFF',
    tagHeaderBg: null,
    tagBorderStroke: '#111111',
    tagInnerBorderStroke: null,
    tagPriceFill: '#000000',
    tagLineStroke: '#737373',
    tagHoleFill: '#FFFFFF',
    tagHoleStroke: '#111111',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'bright-alert': {
    pageFill: '#FFFFFF',
    outerFrameStroke: '#111111',
    outerFrameWidth: 3.5,
    innerFrameStroke: null,
    innerFrameWidth: 0,
    accentColor: '#DC2626',
    headlineBg: '#DC2626',
    headlineText: '#FFFFFF',
    detailBg: '#FFFFFF',
    detailPrimary: '#111111',
    detailSecondary: '#B91C1C',
    arrowBandBg: '#FEF08A',
    arrowFill: '#111111',
    arrowStroke: null,
    mutedText: '#525252',
    cutLineStroke: '#737373',
    tagBg: '#FFFFFF',
    tagHeaderBg: '#DC2626',
    tagBorderStroke: '#111111',
    tagInnerBorderStroke: null,
    tagPriceFill: '#111111',
    tagLineStroke: '#9CA3AF',
    tagHoleFill: '#FFFFFF',
    tagHoleStroke: '#111111',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'craft-market': {
    pageFill: '#FAF6EE',
    outerFrameStroke: '#2C3A2F',
    outerFrameWidth: 2.5,
    innerFrameStroke: '#B45309',
    innerFrameWidth: 1,
    accentColor: '#B45309',
    headlineBg: null,
    headlineText: '#2C3A2F',
    detailBg: null,
    detailPrimary: '#1F2922',
    detailSecondary: '#9A3412',
    arrowBandBg: null,
    arrowFill: '#2C3A2F',
    arrowStroke: null,
    mutedText: '#6B645A',
    cutLineStroke: '#8C8275',
    tagBg: '#FAF6EE',
    tagHeaderBg: null,
    tagBorderStroke: '#2C3A2F',
    tagInnerBorderStroke: '#B45309',
    tagPriceFill: '#2C3A2F',
    tagLineStroke: '#A89F91',
    tagHoleFill: '#FAF6EE',
    tagHoleStroke: '#B45309',
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'estate-navy': {
    pageFill: '#FFFFFF',
    outerFrameStroke: '#1E3A5F',
    outerFrameWidth: 3,
    innerFrameStroke: null,
    innerFrameWidth: 0,
    accentColor: '#C9973E',
    headlineBg: '#1E3A5F',
    headlineText: '#FFFFFF',
    detailBg: '#FFFFFF',
    detailPrimary: '#0F172A',
    detailSecondary: '#1E3A5F',
    arrowBandBg: '#F1F5F9',
    arrowFill: '#1E3A5F',
    arrowStroke: null,
    mutedText: '#475569',
    cutLineStroke: '#94A3B8',
    tagBg: '#FFFFFF',
    tagHeaderBg: '#1E3A5F',
    tagBorderStroke: '#1E3A5F',
    tagInnerBorderStroke: null,
    tagPriceFill: '#1E3A5F',
    tagLineStroke: '#94A3B8',
    tagHoleFill: '#FFFFFF',
    tagHoleStroke: '#1E3A5F',
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
};

export function parsePriceTokens(rawPrices: string): string[] {
  const tokens = rawPrices
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return tokens.length > 0 ? tokens : ['Blank'];
}

export function parseItemTokens(rawItems: string): string[] {
  if (!rawItems.trim()) {
    return [];
  }
  return rawItems.split(',').map((item) => item.trim());
}

function isBlankToken(token: string): boolean {
  const normalized = token.trim().toLowerCase();
  return normalized === '' || normalized === 'blank' || normalized === '-';
}

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function splitHeadlineLines(rawHeadline: string, isLandscape: boolean): string[] {
  const cleaned = rawHeadline.trim().toUpperCase() || 'YARD SALE';
  const words = cleaned.split(/\s+/).filter(Boolean);

  if (words.length <= 1) {
    return [cleaned];
  }

  // On wide landscape signs, keep short 2-word headlines (e.g. YARD SALE, GARAGE SALE)
  // on a single massive horizontal banner line for maximum 50-foot roadside impact.
  if (isLandscape && cleaned.length <= 15) {
    return [cleaned];
  }

  if (words.length === 2) {
    return [words[0], words[1]];
  }

  // Balance 3+ words across two lines for maximum 50-foot legibility
  const totalChars = cleaned.length;
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(' ').length;
    const right = words.slice(i).join(' ').length;
    const diff = Math.abs(left - right);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }

  if (totalChars <= 10) {
    return [cleaned];
  }
  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

function computeFitFontSize(
  text: string,
  maxWidth: number,
  maxSize: number,
  minSize: number,
  charWidthFactor: number
): number {
  const len = Math.max(1, text.length);
  const estimated = maxWidth / (len * charWidthFactor);
  return Math.max(minSize, Math.min(maxSize, Math.floor(estimated)));
}

function buildArrowPolygonPoints(
  direction: Exclude<ArrowDirection, 'none'>,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  isLandscape: boolean
): string {
  if (direction === 'right' || direction === 'left') {
    const totalW = Math.min(maxW, isLandscape ? 540 : 380);
    const headLen = Math.round(totalW * (isLandscape ? 0.28 : 0.34));
    const headHalfH = Math.min(maxH * 0.46, isLandscape ? 60 : 72);
    const shaftHalfH = Math.round(headHalfH * 0.42);
    const leftX = cx - totalW / 2;
    const rightX = cx + totalW / 2;

    if (direction === 'right') {
      const neckX = rightX - headLen;
      return [
        `${leftX},${cy - shaftHalfH}`,
        `${neckX},${cy - shaftHalfH}`,
        `${neckX},${cy - headHalfH}`,
        `${rightX},${cy}`,
        `${neckX},${cy + headHalfH}`,
        `${neckX},${cy + shaftHalfH}`,
        `${leftX},${cy + shaftHalfH}`,
      ].join(' ');
    }

    const neckX = leftX + headLen;
    return [
      `${rightX},${cy - shaftHalfH}`,
      `${neckX},${cy - shaftHalfH}`,
      `${neckX},${cy - headHalfH}`,
      `${leftX},${cy}`,
      `${neckX},${cy + headHalfH}`,
      `${neckX},${cy + shaftHalfH}`,
      `${rightX},${cy + shaftHalfH}`,
    ].join(' ');
  }

  // Upward directional arrow
  const totalH = Math.min(maxH, isLandscape ? 132 : 168);
  const headH = Math.round(totalH * 0.48);
  const headHalfW = Math.min(maxW * (isLandscape ? 0.19 : 0.28), 90);
  const shaftHalfW = Math.round(headHalfW * 0.42);
  const topY = cy - totalH / 2;
  const bottomY = cy + totalH / 2;
  const neckY = topY + headH;

  return [
    `${cx},${topY}`,
    `${cx + headHalfW},${neckY}`,
    `${cx + shaftHalfW},${neckY}`,
    `${cx + shaftHalfW},${bottomY}`,
    `${cx - shaftHalfW},${bottomY}`,
    `${cx - shaftHalfW},${neckY}`,
    `${cx - headHalfW},${neckY}`,
  ].join(' ');
}

export interface YardSaleCanvasProps {
  mode: PrintMode;
  headline: string;
  dateTime: string;
  address: string;
  highlightNote: string;
  arrowDirection: ArrowDirection;
  pricesInput: string;
  itemsInput: string;
  tagDensity: TagDensity;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function YardSaleCanvas({
  mode,
  headline,
  dateTime,
  address,
  highlightNote,
  arrowDirection,
  pricesInput,
  itemsInput,
  tagDensity,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: YardSaleCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const isLandscape = widthPt > heightPt;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const aspectClass =
    paper.id === 'a4'
      ? isLandscape
        ? 'aspect-[841.89/595.28]'
        : 'aspect-[595.28/841.89]'
      : isLandscape
        ? 'aspect-[792/612]'
        : 'aspect-[612/792]';

  const pagesToRender: Array<'poster' | 'tags'> =
    mode === 'both' ? ['poster', 'tags'] : [mode];
  const totalPages = pagesToRender.length;

  const headlineLines = splitHeadlineLines(headline, isLandscape);
  const longestHeadlineLine = headlineLines.reduce(
    (longest, line) => (line.length > longest.length ? line : longest),
    ''
  );
  const displayDateTime = clampText(dateTime || 'SAT & SUN · 8 AM – 2 PM', 38).toUpperCase();
  const displayAddress = clampText(address || '742 MAPLEWOOD AVE', 40).toUpperCase();
  const displayNote = highlightNote.trim() ? clampText(highlightNote, 52) : '';
  const hasArrow = arrowDirection !== 'none';

  const parsedPrices = parsePriceTokens(pricesInput);
  const is24Up = tagDensity === '24-up';
  const gridCols = is24Up ? (isLandscape ? 6 : 4) : isLandscape ? 4 : 3;
  const gridRows = is24Up ? (isLandscape ? 4 : 6) : isLandscape ? 3 : 4;
  const totalTags = gridCols * gridRows;

  return (
    <>
      {pagesToRender.map((pageKind, pageIndex) => {
        const pageNumber = pageIndex + 1;

        if (pageKind === 'poster') {
          const footerY = innerY + innerH - 12;
          const isSerif = themeId === 'craft-market' || themeId === 'estate-navy';
          const hasBannerBlocks = Boolean(palette.headlineBg);
          const charFactor = isSerif ? 0.67 : 0.65;
          const headlineMaxW = innerW - (isLandscape ? 56 : 44);
          const isSingleHeadlineLine = headlineLines.length === 1;
          const headlineFontSize = computeFitFontSize(
            longestHeadlineLine,
            headlineMaxW,
            isLandscape
              ? isSingleHeadlineLine
                ? 110
                : 78
              : isSingleHeadlineLine
                ? 98
                : 108,
            36,
            charFactor
          );

          // Vertical zone orchestration depending on orientation and arrow state
          const headlineZoneH = isLandscape
            ? isSingleHeadlineLine
              ? Math.round(innerH * (hasArrow ? 0.30 : 0.34))
              : Math.round(innerH * (hasArrow ? 0.36 : 0.40))
            : isSingleHeadlineLine
              ? Math.round(innerH * 0.28)
              : Math.round(innerH * (hasArrow ? 0.38 : 0.42));
          const arrowZoneH = hasArrow
            ? Math.round(innerH * (isLandscape ? 0.31 : 0.27))
            : 0;
          const footerReserveH = showFreeWatermark ? 24 : 14;
          const detailZoneY = innerY + headlineZoneH;
          const detailZoneH = innerH - headlineZoneH - arrowZoneH - footerReserveH;
          const arrowZoneY = detailZoneY + detailZoneH;

          const headlineCenterY = innerY + headlineZoneH / 2;
          const headlineLineGap = Math.round(headlineFontSize * 1.02);

          const detailPadX = isLandscape ? 36 : 28;
          const detailMaxW = innerW - detailPadX * 2;
          const dateFontSize = computeFitFontSize(
            displayDateTime,
            detailMaxW,
            hasArrow ? (isLandscape ? 25 : 27) : isLandscape ? 32 : 34,
            15,
            0.62
          );
          const addressFontSize = computeFitFontSize(
            displayAddress,
            detailMaxW,
            hasArrow ? (isLandscape ? 38 : 36) : isLandscape ? 48 : 44,
            19,
            0.63
          );
          const noteFontSize = displayNote
            ? computeFitFontSize(
                displayNote,
                detailMaxW,
                hasArrow ? (isLandscape ? 15 : 16) : 19,
                12,
                0.54
              )
            : 0;

          const detailCenterY = detailZoneY + detailZoneH / 2;
          const dateY = displayNote
            ? detailCenterY - (hasArrow ? (isLandscape ? 36 : 42) : isLandscape ? 52 : 58)
            : detailCenterY - (hasArrow ? (isLandscape ? 18 : 22) : isLandscape ? 30 : 34);
          const addressY = displayNote
            ? detailCenterY + (hasArrow ? (isLandscape ? 9 : 8) : 10)
            : detailCenterY + (hasArrow ? (isLandscape ? 26 : 28) : isLandscape ? 34 : 36);
          const noteY =
            detailCenterY + (hasArrow ? (isLandscape ? 44 : 50) : isLandscape ? 60 : 66);

          const arrowCenterY = arrowZoneY + arrowZoneH / 2;
          const arrowPoints =
            arrowDirection !== 'none'
              ? buildArrowPolygonPoints(
                  arrowDirection,
                  centerX,
                  arrowCenterY,
                  innerW - 72,
                  arrowZoneH - 24,
                  isLandscape
                )
              : '';

          return (
            <div
              key={`${paper.id}-poster-${pageNumber}`}
              className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
            >
              <svg
                ref={(el) => onRegisterSvg(pageIndex, el)}
                xmlns="http://www.w3.org/2000/svg"
                width={widthPt}
                height={heightPt}
                viewBox={`0 0 ${widthPt} ${heightPt}`}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-auto block"
                role="img"
                aria-label={`${headlineLines.join(' ')} directional poster - Page ${pageNumber} of ${totalPages}`}
              >
                {/* Full-bleed flat sheet background */}
                <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

                {/* Solid Banner Block Themes (Bright Alert & Estate Navy) */}
                {hasBannerBlocks ? (
                  <g>
                    <rect
                      x={innerX}
                      y={innerY}
                      width={innerW}
                      height={headlineZoneH}
                      fill={palette.headlineBg ?? '#DC2626'}
                    />
                    <rect
                      x={innerX}
                      y={innerY + headlineZoneH - 7}
                      width={innerW}
                      height={7}
                      fill={themeId === 'estate-navy' ? palette.accentColor : '#FACC15'}
                    />
                    {hasArrow ? (
                      <rect
                        x={innerX}
                        y={arrowZoneY}
                        width={innerW}
                        height={innerY + innerH - arrowZoneY}
                        fill={palette.arrowBandBg ?? '#FEF08A'}
                      />
                    ) : (
                      <rect
                        x={innerX}
                        y={innerY + innerH - 28}
                        width={innerW}
                        height={28}
                        fill={
                          themeId === 'estate-navy'
                            ? palette.headlineBg ?? '#1E3A5F'
                            : '#FEF08A'
                        }
                      />
                    )}
                  </g>
                ) : null}

                {/* Safe-margin outer frame */}
                <rect
                  x={innerX}
                  y={innerY}
                  width={innerW}
                  height={innerH}
                  fill="none"
                  stroke={palette.outerFrameStroke}
                  strokeWidth={palette.outerFrameWidth}
                />

                {/* Craft Market: Rustic inset double-frame border + minimal corner diamonds */}
                {palette.innerFrameStroke ? (
                  <g>
                    <rect
                      x={innerX + 7}
                      y={innerY + 7}
                      width={innerW - 14}
                      height={innerH - 14}
                      fill="none"
                      stroke={palette.innerFrameStroke}
                      strokeWidth={palette.innerFrameWidth}
                    />
                    {[
                      [innerX + 16, innerY + 16],
                      [innerX + innerW - 16, innerY + 16],
                      [innerX + 16, innerY + innerH - 16],
                      [innerX + innerW - 16, innerY + innerH - 16],
                    ].map(([dx, dy], idx) => (
                      <polygon
                        key={idx}
                        points={`${dx},${dy - 4} ${dx + 4},${dy} ${dx},${dy + 4} ${dx - 4},${dy}`}
                        fill={palette.accentColor}
                      />
                    ))}
                  </g>
                ) : null}

                {/* Oversized 50-Foot Roadside Headline */}
                {isSingleHeadlineLine ? (
                  <text
                    x={centerX}
                    y={headlineCenterY + Math.round(headlineFontSize * 0.34)}
                    fill={palette.headlineText}
                    fontFamily={palette.displayFont}
                    fontSize={headlineFontSize}
                    fontWeight={700}
                    letterSpacing={isSerif ? 2 : 1.5}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {headlineLines[0]}
                  </text>
                ) : (
                  <g>
                    <text
                      x={centerX}
                      y={
                        headlineCenterY -
                        Math.round(headlineLineGap * 0.14)
                      }
                      fill={palette.headlineText}
                      fontFamily={palette.displayFont}
                      fontSize={headlineFontSize}
                      fontWeight={700}
                      letterSpacing={isSerif ? 2.5 : 1.5}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {headlineLines[0]}
                    </text>
                    <text
                      x={centerX}
                      y={
                        headlineCenterY +
                        Math.round(headlineLineGap * 0.84)
                      }
                      fill={palette.headlineText}
                      fontFamily={palette.displayFont}
                      fontSize={headlineFontSize}
                      fontWeight={700}
                      letterSpacing={isSerif ? 2.5 : 1.5}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {headlineLines[1]}
                    </text>
                  </g>
                )}

                {/* Clean Horizontal Divider Below Headline (Ink Saver & Craft Market) */}
                {!hasBannerBlocks ? (
                  <line
                    x1={innerX + 26}
                    y1={detailZoneY}
                    x2={innerX + innerW - 26}
                    y2={detailZoneY}
                    stroke={palette.accentColor}
                    strokeWidth={themeId === 'ink-saver' ? 3 : 1.5}
                  />
                ) : null}

                {/* Event Details: Dates/Time, Address, Optional Highlight Note */}
                <text
                  x={centerX}
                  y={dateY}
                  fill={palette.detailSecondary}
                  fontFamily={palette.bodyFont}
                  fontSize={dateFontSize}
                  fontWeight={700}
                  letterSpacing={1.2}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {displayDateTime}
                </text>

                <text
                  x={centerX}
                  y={addressY}
                  fill={palette.detailPrimary}
                  fontFamily={isSerif ? palette.displayFont : palette.bodyFont}
                  fontSize={addressFontSize}
                  fontWeight={700}
                  letterSpacing={0.6}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {displayAddress}
                </text>

                {displayNote ? (
                  <text
                    x={centerX}
                    y={noteY}
                    fill={palette.mutedText}
                    fontFamily={palette.bodyFont}
                    fontSize={noteFontSize}
                    fontWeight={600}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {displayNote}
                  </text>
                ) : null}

                {/* Divider Above Arrow Zone */}
                {hasArrow ? (
                  <line
                    x1={hasBannerBlocks ? innerX : innerX + 26}
                    y1={arrowZoneY}
                    x2={hasBannerBlocks ? innerX + innerW : innerX + innerW - 26}
                    y2={arrowZoneY}
                    stroke={
                      themeId === 'bright-alert'
                        ? '#111111'
                        : themeId === 'estate-navy'
                          ? palette.accentColor
                          : palette.accentColor
                    }
                    strokeWidth={
                      themeId === 'craft-market'
                        ? 1.5
                        : themeId === 'estate-navy'
                          ? 2.5
                          : 2.5
                    }
                  />
                ) : null}

                {/* Large Solid Vector <polygon> Directional Arrow */}
                {hasArrow && arrowPoints ? (
                  <polygon
                    points={arrowPoints}
                    fill={palette.arrowFill}
                    stroke={palette.arrowStroke ?? 'none'}
                    strokeWidth={palette.arrowStroke ? 2 : 0}
                  />
                ) : null}

                {/* Conditional Free-Tier Centered Footer Watermark (Free Theme Only) */}
                {showFreeWatermark ? (
                  <text
                    x={centerX}
                    y={footerY}
                    fill="#777777"
                    fontFamily={palette.bodyFont}
                    fontSize={8}
                    fontWeight={400}
                    letterSpacing={0.4}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    PrintReadyTool.com
                  </text>
                ) : null}
              </svg>
            </div>
          );
        }

        // Page Kind === 'tags' (12-up or 24-up Cut-Out Price Tags Sheet)
        const topBarH = 22;
        const bottomBarH = 22;
        const gridX = innerX;
        const gridY = innerY + topBarH;
        const gridW = innerW;
        const gridH = innerH - topBarH - bottomBarH;
        const cellW = gridW / gridCols;
        const cellH = gridH / gridRows;
        const footerY = innerY + innerH - 6;

        const parsedItems = parseItemTokens(itemsInput);

        const tagSlots = Array.from({ length: totalTags }, (_, slotIdx) => {
          const rawToken = parsedPrices[slotIdx % parsedPrices.length];
          const rawItem =
            parsedItems.length > 0 ? parsedItems[slotIdx % parsedItems.length] : '';
          return {
            col: slotIdx % gridCols,
            row: Math.floor(slotIdx / gridCols),
            token: rawToken,
            isBlank: isBlankToken(rawToken),
            itemLabel: isBlankToken(rawItem) ? '' : rawItem,
          };
        });

        const tagPad = is24Up ? 7 : 10;
        const holeR = is24Up ? 3.5 : 4.5;
        const headerBandH = is24Up ? 20 : 28;

        return (
          <div
            key={`${paper.id}-tags-${pageNumber}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`Cut-out price tags sheet (${tagDensity}) - Page ${pageNumber} of ${totalPages}`}
            >
              {/* Full-bleed flat sheet background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Compact Top Sheet Instruction Bar */}
              <text
                x={gridX}
                y={innerY + 13}
                fill={palette.detailPrimary}
                fontFamily={palette.bodyFont}
                fontSize={9}
                fontWeight={700}
                letterSpacing={0.6}
                dominantBaseline="alphabetic"
              >
                {`CUT-OUT PRICE TAGS · ${is24Up ? '24-UP' : '12-UP'} (${gridCols} × ${gridRows})`}
              </text>
              <text
                x={gridX + gridW}
                y={innerY + 13}
                fill={palette.mutedText}
                fontFamily={palette.metaFont}
                fontSize={8}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                Cut dashed lines · Punch circle for string
              </text>

              {/* Individual Tiled Tag Interiors */}
              {tagSlots.map(({ col, row, token, isBlank, itemLabel }, idx) => {
                const cellX = gridX + col * cellW;
                const cellY = gridY + row * cellH;
                const cellCenterX = cellX + cellW / 2;

                const frameX = cellX + tagPad;
                const frameY = cellY + tagPad;
                const frameW = cellW - tagPad * 2;
                const frameH = cellH - tagPad * 2;

                const hasTagHeader = Boolean(palette.tagHeaderBg);
                const holeCy = hasTagHeader
                  ? frameY + headerBandH / 2
                  : frameY + (is24Up ? 11 : 15);

                const displayPrice = isBlank ? '' : clampText(token, 14);
                const priceMaxW = frameW - (is24Up ? 14 : 22);
                const priceFontSize = computeFitFontSize(
                  displayPrice || '$10',
                  priceMaxW,
                  is24Up ? 27 : 40,
                  is24Up ? 13 : 17,
                  themeId === 'craft-market' || themeId === 'estate-navy' ? 0.64 : 0.62
                );

                const priceAreaTop = hasTagHeader
                  ? frameY + headerBandH + 6
                  : holeCy + holeR + 8;
                const itemLineY = frameY + frameH - (is24Up ? 11 : 15);
                const priceBaselineY =
                  priceAreaTop + (itemLineY - priceAreaTop) * 0.56 + priceFontSize * 0.22;

                const lineInset = is24Up ? 10 : 16;
                const writeLineX1 = frameX + lineInset;
                const writeLineX2 = frameX + frameW - lineInset;
                const itemLabelFontSize = is24Up ? 6.5 : 7.5;
                const itemValueStartX = writeLineX1 + (is24Up ? 21 : 25);
                const itemValueMaxW = Math.max(24, writeLineX2 - itemValueStartX);
                const clampedItemText = itemLabel
                  ? clampText(itemLabel, is24Up ? 16 : 22)
                  : '';
                const itemTextFontSize = clampedItemText
                  ? computeFitFontSize(
                      clampedItemText,
                      itemValueMaxW,
                      is24Up ? 8 : 9.5,
                      is24Up ? 5.8 : 6.8,
                      0.56
                    )
                  : 0;

                return (
                  <g key={idx}>
                    {/* Tag background fill */}
                    <rect
                      x={frameX}
                      y={frameY}
                      width={frameW}
                      height={frameH}
                      fill={palette.tagBg}
                      stroke={palette.tagBorderStroke}
                      strokeWidth={themeId === 'ink-saver' ? 1.25 : 1.1}
                    />

                    {/* Solid Top Header Stripe + Accent Bar (Bright Alert & Estate Navy) */}
                    {hasTagHeader && palette.tagHeaderBg ? (
                      <g>
                        <rect
                          x={frameX}
                          y={frameY}
                          width={frameW}
                          height={headerBandH}
                          fill={palette.tagHeaderBg}
                        />
                        <rect
                          x={frameX}
                          y={frameY + headerBandH}
                          width={frameW}
                          height={3}
                          fill={themeId === 'estate-navy' ? palette.accentColor : '#FACC15'}
                        />
                      </g>
                    ) : null}

                    {/* Craft Market: Inset rustic second border */}
                    {palette.tagInnerBorderStroke ? (
                      <rect
                        x={frameX + 3.5}
                        y={frameY + 3.5}
                        width={frameW - 7}
                        height={frameH - 7}
                        fill="none"
                        stroke={palette.tagInnerBorderStroke}
                        strokeWidth={0.65}
                      />
                    ) : null}

                    {/* Hole-Punch Guide (<circle>) */}
                    <circle
                      cx={cellCenterX}
                      cy={holeCy}
                      r={holeR}
                      fill={palette.tagHoleFill}
                      stroke={palette.tagHoleStroke}
                      strokeWidth={1.1}
                    />
                    <circle
                      cx={cellCenterX}
                      cy={holeCy}
                      r={holeR + 2.5}
                      fill="none"
                      stroke={
                        themeId === 'bright-alert'
                          ? '#FCA5A5'
                          : themeId === 'estate-navy'
                            ? '#C9973E'
                            : palette.tagInnerBorderStroke ?? '#A3A3A3'
                      }
                      strokeWidth={0.5}
                    />

                    {/* Bold Price Value OR Open Writable Price Line */}
                    {isBlank ? (
                      <g>
                        <text
                          x={writeLineX1 + 2}
                          y={priceBaselineY - 2}
                          fill={palette.mutedText}
                          fontFamily={palette.displayFont}
                          fontSize={is24Up ? 16 : 22}
                          fontWeight={700}
                          dominantBaseline="alphabetic"
                        >
                          $
                        </text>
                        <line
                          x1={writeLineX1 + (is24Up ? 15 : 22)}
                          y1={priceBaselineY}
                          x2={writeLineX2}
                          y2={priceBaselineY}
                          stroke={palette.tagBorderStroke}
                          strokeWidth={1.1}
                        />
                      </g>
                    ) : (
                      <text
                        x={cellCenterX}
                        y={priceBaselineY}
                        fill={palette.tagPriceFill}
                        fontFamily={palette.displayFont}
                        fontSize={priceFontSize}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {displayPrice}
                      </text>
                    )}

                    {/* Item Label (Machine-Printed Value OR Blank Handwriting Line) */}
                    <text
                      x={writeLineX1}
                      y={itemLineY - 2}
                      fill={palette.mutedText}
                      fontFamily={palette.bodyFont}
                      fontSize={itemLabelFontSize}
                      fontWeight={600}
                      dominantBaseline="alphabetic"
                    >
                      ITEM:
                    </text>
                    {clampedItemText ? (
                      <text
                        x={(itemValueStartX + writeLineX2) / 2}
                        y={itemLineY - 2}
                        fill={palette.detailPrimary}
                        fontFamily={palette.bodyFont}
                        fontSize={itemTextFontSize}
                        fontWeight={600}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {clampedItemText}
                      </text>
                    ) : null}
                    <line
                      x1={itemValueStartX}
                      y1={itemLineY}
                      x2={writeLineX2}
                      y2={itemLineY}
                      stroke={palette.tagLineStroke}
                      strokeWidth={clampedItemText ? 0.55 : 0.75}
                    />
                  </g>
                );
              })}

              {/* Evenly Tiled Dashed Cut Grid Overlay */}
              <rect
                x={gridX}
                y={gridY}
                width={gridW}
                height={gridH}
                fill="none"
                stroke={palette.cutLineStroke}
                strokeWidth={0.85}
                strokeDasharray="4 4"
              />
              {Array.from({ length: gridCols - 1 }, (_, i) => {
                const lineX = gridX + cellW * (i + 1);
                return (
                  <line
                    key={`v-${i}`}
                    x1={lineX}
                    y1={gridY}
                    x2={lineX}
                    y2={gridY + gridH}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.85}
                    strokeDasharray="4 4"
                  />
                );
              })}
              {Array.from({ length: gridRows - 1 }, (_, i) => {
                const lineY = gridY + cellH * (i + 1);
                return (
                  <line
                    key={`h-${i}`}
                    x1={gridX}
                    y1={lineY}
                    x2={gridX + gridW}
                    y2={lineY}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.85}
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Footer Metadata & Conditional Free Watermark */}
              <text
                x={gridX}
                y={footerY}
                fill={palette.mutedText}
                fontFamily={palette.metaFont}
                fontSize={8}
                dominantBaseline="alphabetic"
              >
                {`${paper.shortLabel} (${widthPt} × ${heightPt} pt)`}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#888888"
                  fontFamily={palette.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={gridX + gridW}
                y={footerY}
                fill={palette.detailPrimary}
                fontFamily={palette.metaFont}
                fontSize={8}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Page ${pageNumber} of ${totalPages}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
