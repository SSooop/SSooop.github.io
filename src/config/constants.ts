/**
 * Centralized constants for the application
 * All colors, fonts, and metadata defined here with type safety
 */

import { SITE } from './site';

// Color palette (Archival Paper & Mineral Ink — Morandi × Living Systems Atlas)
export const COLORS = {
  morandiBg: '#EEEAE3',
  morandiPaper: '#F7F4EE',
  morandiText: '#2F3431',
  morandiAccent1: '#7F9BA7', // Muted Slate-Blue
  morandiAccent2: '#CFC2B6', // Warm Stone
  morandiAccent3: '#6C6963', // Archival Taupe
  morandiAccent4: '#A5988D', // Muted Umber
  siteNeutralHover: '#4A4D49',
  atlasInk: '#222624',
  atlasSignal: '#B84232',
  atlasOcean: '#142238',
  atlasForest: '#243C31',
  trackIntellipharma: '#466877',
  trackEconomics: '#716140',
  trackGaia: '#496144',
} as const;

// Font families
export const FONTS = {
  serif: "'Playfair Display', 'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
  sans: "'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', sans-serif",
} as const;

// Metadata
export const METADATA = {
  defaultTitle: {
    en: 'IntelliPharma Insights | Alex Su on AI & Biopharma',
    zh: '智药深瞳｜苏晨鹏的 AI 制药与生命科学研究',
  },
  defaultDescription: {
    en: 'Alex Su (苏晨鹏) writes IntelliPharma Insights, a bilingual research archive on AI, biopharma, scientific software, and long-term value.',
    zh: '智药深瞳是苏晨鹏（Alex Su）的双语研究与写作网站，聚焦 AI、生物医药、科学软件与长期价值。',
  },
  author: 'Alex Su (苏晨鹏)',
  siteUrl: SITE.url,
} as const;

// Animation durations (in ms)
export const ANIMATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Breakpoints (for reference, Tailwind handles most)
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// Social colors (for icons)
export const SOCIAL_COLORS = {
  wechat: '#07C160',
  linkedin: '#0077b5',
  x: '#000000',
  facebook: '#1877F2',
  telegram: '#0088cc',
  qq: '#12B7F5',
  weibo: '#E6162D',
  rednote: '#FF2442',
  googleScholar: '#4285F4',
  github: '#000000',
} as const;

export type ColorKey = keyof typeof COLORS;
export type FontKey = keyof typeof FONTS;
export type SocialColorKey = keyof typeof SOCIAL_COLORS;
