import { fillTextBox, fitText, measureText } from '@remotion/layout-utils';
import type { CSSProperties } from 'react';

/**
 * Shared font tokens for 1080x1920 (9:16) vertical blueprint compositions.
 * Always reuse the exact same token object for both measurement and rendering
 * so dimensions match pixel-for-pixel.
 * Adapted from ECC `remotion-video-creation` (`rules/measuring-text.md`).
 */
export interface TextStyleToken {
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700' | '800' | '900';
  letterSpacing?: string;
  lineHeight?: number;
}

export const VERTICAL_CANVAS = {
  width: 1080,
  height: 1920,
  safePaddingX: 72,
  /** Usable content width inside horizontal safe margins (936 px). */
  safeContentWidth: 1080 - 72 * 2,
} as const;

export const FONT_TOKENS_9X16: Record<
  'headline' | 'subheadline' | 'cardBullet' | 'caption',
  TextStyleToken
> = {
  headline: {
    fontFamily: 'Inter',
    fontSize: 64,
    fontWeight: '800',
    letterSpacing: '-0.02em',
    lineHeight: 1.08,
  },
  subheadline: {
    fontFamily: 'Inter',
    fontSize: 34,
    fontWeight: '500',
    letterSpacing: '0px',
    lineHeight: 1.35,
  },
  cardBullet: {
    fontFamily: 'Inter',
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: '0px',
    lineHeight: 1.3,
  },
  caption: {
    fontFamily: 'Inter',
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
  },
};

/**
 * Converts a TextStyleToken into React CSSProperties for consistent rendering.
 */
export const tokenToCss = (
  token: TextStyleToken,
  overrideFontSize?: number
): CSSProperties => ({
  fontFamily: token.fontFamily,
  fontSize: overrideFontSize ?? token.fontSize,
  fontWeight: token.fontWeight,
  letterSpacing: token.letterSpacing,
  lineHeight: token.lineHeight,
});

export interface FitHeadlineOptions {
  text: string;
  token?: TextStyleToken;
  withinWidth?: number;
  minFontSize?: number;
  maxFontSize?: number;
  /** Throws early if the custom font has not finished loading via `waitUntilDone()`. */
  validateFontIsLoaded?: boolean;
}

/**
 * Calculates the largest font size that fits a single-line headline inside `withinWidth`.
 * IMPORTANT: Call only AFTER fonts finish loading (e.g., `await waitUntilDone()`).
 */
export const fitHeadlineFontSize = ({
  text,
  token = FONT_TOKENS_9X16.headline,
  withinWidth = VERTICAL_CANVAS.safeContentWidth,
  minFontSize = 36,
  maxFontSize = 76,
  validateFontIsLoaded = true,
}: FitHeadlineOptions): number => {
  const { fontSize } = fitText({
    text,
    withinWidth,
    fontFamily: token.fontFamily,
    fontWeight: token.fontWeight,
    letterSpacing: token.letterSpacing,
    validateFontIsLoaded,
  });

  return Math.max(minFontSize, Math.min(fontSize, maxFontSize));
};

export interface OverflowCheckOptions {
  text: string;
  token: TextStyleToken;
  maxWidth: number;
  maxHeight?: number;
  validateFontIsLoaded?: boolean;
}

export interface OverflowCheckResult {
  width: number;
  height: number;
  overflowsWidth: boolean;
  overflowsHeight: boolean;
}

/**
 * Measures rendered text dimensions and flags horizontal or vertical overflow.
 */
export const checkTextOverflow = ({
  text,
  token,
  maxWidth,
  maxHeight,
  validateFontIsLoaded = true,
}: OverflowCheckOptions): OverflowCheckResult => {
  const { width, height } = measureText({
    text,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    fontWeight: token.fontWeight,
    letterSpacing: token.letterSpacing,
    validateFontIsLoaded,
  });

  return {
    width,
    height,
    overflowsWidth: width > maxWidth,
    overflowsHeight: maxHeight !== undefined ? height > maxHeight : false,
  };
};

export interface FillBoxOptions {
  text: string;
  token: TextStyleToken;
  maxBoxWidth: number;
  maxLines: number;
  ellipsis?: string;
}

/**
 * Packs words into a bounded multi-line box using `@remotion/layout-utils`'s `fillTextBox()`.
 * Truncates gracefully with an ellipsis if the text exceeds `maxLines`.
 */
export const truncateToFitBox = ({
  text,
  token,
  maxBoxWidth,
  maxLines,
  ellipsis = '…',
}: FillBoxOptions): string => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';

  const box = fillTextBox({
    maxBoxWidth,
    maxLines,
  });

  const accepted: string[] = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const { exceedsBox } = box.add({
      text: i === words.length - 1 ? word : `${word} `,
      fontFamily: token.fontFamily,
      fontSize: token.fontSize,
      fontWeight: token.fontWeight,
      letterSpacing: token.letterSpacing,
    });

    if (exceedsBox) {
      if (accepted.length === 0) return `${word}${ellipsis}`;
      return `${accepted.join(' ')}${ellipsis}`;
    }
    accepted.push(word);
  }

  return accepted.join(' ');
};

/**
 * Debug outline helper.
 * Per ECC `rules/measuring-text.md`, use `outline` instead of `border` so box
 * measurements are never shifted by border widths.
 */
export const debugOutline = (color = '#F59E0B'): CSSProperties => ({
  outline: `2px dashed ${color}`,
});
