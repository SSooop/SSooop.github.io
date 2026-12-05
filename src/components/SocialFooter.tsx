import React, { useState } from 'react';
import * as FaIcons from 'react-icons/fa';
import * as SiIcons from 'react-icons/si';
import type { IconType } from 'react-icons';
import { shareLinks } from '../config/share';
import { ui, type SupportedLocale, type TranslationKey } from '../i18n/ui';
import QRCode from './QRCode';

interface SocialFooterProps {
  lang?: SupportedLocale;
  t?: (key: TranslationKey) => string;
}

type ToastState = string | null;
type QRState = string | null;

export default function SocialFooter({ lang = 'en' }: SocialFooterProps): React.ReactElement {
  const [showQR, setShowQR] = useState<QRState>(null);
  const [toast, setToast] = useState<ToastState>(null);

  // Icon Mapping
  const getIcon = (name: string): IconType | null => {
    const icon =
      (FaIcons as Record<string, IconType>)[name] || (SiIcons as Record<string, IconType>)[name];
    return icon || null;
  };

  const handleShare = (e: React.MouseEvent, link: (typeof shareLinks)[0]) => {
    e.preventDefault();
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const pageTitle = typeof document !== 'undefined' ? document.title : '';

    if (link.method === 'qr') {
      setShowQR(showQR === link.name ? null : link.name);
    } else if (link.method === 'copy') {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(currentUrl).then(() => {
          setToast(lang === 'zh' ? '链接已复制' : 'Link copied to clipboard!');
          setTimeout(() => setToast(null), 2000);
        });
      } else {
        setToast(lang === 'zh' ? '当前浏览器不支持复制' : 'Clipboard not supported!');
        setTimeout(() => setToast(null), 2000);
      }
    } else if (link.method === 'href' && link.urlTemplate) {
      const shareUrl = link.urlTemplate
        .replace('{url}', encodeURIComponent(currentUrl))
        .replace('{title}', encodeURIComponent(pageTitle));
      if (typeof window !== 'undefined') {
        window.open(shareUrl, '_blank', 'width=600,height=400');
      }
    }
  };

  const t = (key: TranslationKey): string => ui[lang][key] || ui['en'][key];

  return (
    <>
      {/* Toast */}
      {toast && (
        <div className="bg-atlas-ink text-morandi-paper fixed bottom-20 left-1/2 z-50 -translate-x-1/2 transform rounded-sm border border-[color:var(--atlas-line-strong)] px-5 py-2 font-mono text-xs tracking-[0.08em] shadow-lg md:bottom-24">
          {toast}
        </div>
      )}

      {/* QR Popup */}
      {showQR && (
        <div
          className="bg-morandi-paper fixed bottom-20 left-1/2 z-50 -translate-x-1/2 transform rounded-md border border-[color:var(--atlas-line)] p-5 shadow-[0_24px_64px_rgb(20_34_56/0.16)] md:bottom-24"
          onClick={() => setShowQR(null)}
        >
          <QRCode
            value={typeof window !== 'undefined' ? window.location.href : ''}
            size={192}
            alt={lang === 'zh' ? `${showQR} 分享二维码` : `${showQR} share QR Code`}
            className="flex justify-center"
          />
          <p className="text-atlas-ink/65 mt-3 text-center font-mono text-[11px] tracking-[0.08em]">
            {t('footer.scan')}
          </p>
        </div>
      )}

      {/* Share Footer */}
      <footer className="border-t border-[color:var(--atlas-line)] bg-[color:color-mix(in_srgb,var(--color-morandi-paper)_55%,var(--color-morandi-bg))] py-7">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5 px-5 md:px-10 lg:px-14">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] tracking-[0.14em] uppercase">
            <span className="text-atlas-ink/75">
              {lang === 'zh' ? '苏晨鹏 · 生命系统图谱' : 'Alex Su · Living Systems Atlas'}
            </span>
            <span className="text-atlas-ink/30" aria-hidden="true">
              /
            </span>
            <a
              href={`/${lang}/about`}
              className="text-atlas-ink/60 hover:text-atlas-signal transition-colors"
            >
              {lang === 'zh' ? '关于' : 'About'}
            </a>
            <a
              href="/rss.xml"
              className="text-atlas-ink/60 hover:text-atlas-signal transition-colors"
            >
              RSS
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-atlas-ink/55 shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase">
              {t('footer.share')}
            </span>
            <div className="flex flex-wrap items-center gap-1 border-l border-[color:var(--atlas-line)] pl-3">
              {shareLinks.map((link) => {
                const Icon = getIcon(link.icon);
                return (
                  <button
                    key={link.name}
                    onClick={(e) => handleShare(e, link)}
                    className={`text-atlas-ink/65 hover:bg-atlas-ink hover:text-morandi-paper flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-colors ${
                      showQR === link.name ? 'bg-atlas-ink text-morandi-paper' : ''
                    }`}
                    aria-label={lang === 'zh' ? `分享到 ${link.name}` : `Share on ${link.name}`}
                    title={lang === 'zh' ? `分享到 ${link.name}` : `Share on ${link.name}`}
                  >
                    {Icon && <Icon className="h-4 w-4 overflow-visible" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
