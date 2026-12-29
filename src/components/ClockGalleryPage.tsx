import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Eye, RotateCcw, Search, X } from 'lucide-react';
import type {
  ClockCategory,
  ClockCustomization,
  ClockStyle,
  TimeFormat,
} from '../types';
import { ClockRenderer, isAnalogClockStyle } from './clocks/ClockRenderer';
import {
  CLOCK_CATEGORIES,
  CLOCK_STYLES,
  DEFAULT_CLOCK_STYLE,
  type ClockMeta,
} from './clocks/registry';

interface ClockGalleryPageProps {
  activeStyle: ClockStyle;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  customization: ClockCustomization;
  timerActive: boolean;
  onSelectStyle: (style: ClockStyle) => void;
  onBackToClock: () => void;
}

export function ClockGalleryPage({
  activeStyle,
  timeFormat,
  showSeconds,
  customization,
  timerActive,
  onSelectStyle,
  onBackToClock,
}: ClockGalleryPageProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [category, setCategory] = useState<'All' | ClockCategory>('All');
  const [query, setQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<ClockMeta | null>(null);

  // Single shared 1-second tick for all 20 live preview cards (plus faster updates inside modal)
  useEffect(() => {
    const intervalMs = previewItem ? 250 : 1000;
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [previewItem]);

  // Close preview modal with Escape
  useEffect(() => {
    if (!previewItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewItem]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CLOCK_STYLES.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const handleApplyAndClose = (style: ClockStyle) => {
    onSelectStyle(style);
    setPreviewItem(null);
  };

  return (
    <section aria-label="Clock styles gallery" className="w-full pb-10">
      {/* Header Row */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToClock}
            className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5B616E] transition-colors hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-[#D93829] dark:text-[#959CA8] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Back to clock</span>
          </button>
          <h1 className="text-[28px] font-semibold tracking-[-0.025em] text-[#111318] sm:text-[32px] dark:text-[#F2F4F7]">
            Clock styles
          </h1>
          <p className="mt-1 text-[14px] text-[#5B616E] dark:text-[#959CA8]">
            {filtered.length} of {CLOCK_STYLES.length} live designs · Preview or apply instantly across all pages
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectStyle(DEFAULT_CLOCK_STYLE)}
          disabled={activeStyle === DEFAULT_CLOCK_STYLE}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-[#E2E5EA] bg-white px-4 text-[13px] font-medium whitespace-nowrap text-[#111318] transition-colors hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-[#D93829] disabled:cursor-not-allowed disabled:opacity-45 sm:self-auto dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
          <span>Default style</span>
        </button>
      </div>

      {/* Search + Category Filter Bar */}
      <div className="mb-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Clock categories"
          className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0"
        >
          {(['All', ...CLOCK_CATEGORIES] as const).map((cat) => {
            const selected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(cat)}
                className={`h-9 rounded-lg px-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
                  selected
                    ? 'bg-[#111318] text-white dark:bg-[#F2F4F7] dark:text-[#0B0D11]'
                    : 'text-[#5B616E] hover:bg-[#E9ECEF] hover:text-[#111318] dark:text-[#959CA8] dark:hover:bg-[#1A1E26] dark:hover:text-[#F2F4F7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7A818F] dark:text-[#6F7685]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clock styles..."
            aria-label="Search clock styles"
            className="h-10 w-full rounded-lg border border-[#E2E5EA] bg-white pr-9 pl-9 text-[14px] text-[#111318] placeholder-[#8A919E] transition-colors focus:border-[#D93829] focus:outline-none dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:placeholder-[#6B7280] dark:focus:border-[#F05242]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#7A818F] hover:bg-[#EEF0F3] hover:text-[#111318] dark:hover:bg-[#222732] dark:hover:text-[#F2F4F7]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Empty Search State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2E5EA] bg-white/70 px-6 py-16 text-center dark:border-[#22262F] dark:bg-[#14161B]/60">
          <p className="text-[16px] font-medium text-[#111318] dark:text-[#F2F4F7]">
            No clock styles match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-[13px] text-[#5B616E] dark:text-[#959CA8]">
            Try another keyword or reset your filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-5 h-9 rounded-lg bg-[#111318] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#262A34] dark:bg-[#F2F4F7] dark:text-[#0B0D11]"
          >
            Show all 20 styles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filtered.map((item) => {
            const isSelected = activeStyle === item.id;
            const analog = isAnalogClockStyle(item.id);
            const isDarkPreview =
              item.id === 'neon' ||
              item.id === 'holographic' ||
              item.id === 'hud' ||
              item.id === 'dotmatrix' ||
              item.id === 'nixie' ||
              item.id === 'particle' ||
              item.id === 'skeleton';

            return (
              <article
                key={item.id}
                className={`flex flex-col overflow-hidden rounded-2xl border transition-all duration-150 ${
                  isSelected
                    ? 'border-[#111318] bg-white shadow-[0_8px_24px_rgba(17,19,24,0.09)] dark:border-[#F2F4F7] dark:bg-[#14161B] dark:shadow-none'
                    : 'border-[#E2E5EA] bg-white hover:border-[#C5CAD3] dark:border-[#22262F] dark:bg-[#121419] dark:hover:border-[#3A4150]'
                }`}
              >
                {/* Live Scaled Preview Stage */}
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  aria-label={`Preview ${item.name}`}
                  className={`relative flex h-[180px] w-full items-center justify-center overflow-hidden border-b border-[#EBEDF1] dark:border-[#1E222B] ${
                    isDarkPreview
                      ? 'bg-[#0A0D13]'
                      : 'bg-[#F0F2F5] dark:bg-[#181B22]'
                  }`}
                >
                  <div
                    className="gallery-card-stage pointer-events-none flex items-center justify-center"
                    style={{
                      width: analog || item.id === 'hud' || item.id === 'progress' || item.id === 'liquid' || item.id === 'gradient' ? '360px' : '540px',
                      transform:
                        analog || item.id === 'hud' || item.id === 'progress' || item.id === 'liquid' || item.id === 'gradient'
                          ? 'scale(0.39)'
                          : item.id === 'typography'
                            ? 'scale(0.32)'
                            : item.id === 'morphing'
                              ? 'scale(0.36)'
                              : 'scale(0.4)',
                    }}
                  >
                    <ClockRenderer
                      style={item.id}
                      now={now}
                      timeFormat={timeFormat}
                      showSeconds={showSeconds}
                      customization={customization}
                      timerActive={timerActive}
                      tzLabel=""
                    />
                  </div>
                </button>

                {/* Metadata + Actions */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-semibold text-[#111318] dark:text-[#F2F4F7]">
                        {item.name}
                      </h2>
                      <p className="mt-0.5 text-[12px] text-[#5B616E] dark:text-[#959CA8]">
                        {item.category}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#D93829] dark:text-[#F05242]">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        Active
                      </span>
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-[#5B616E] dark:text-[#959CA8]">
                    {item.description}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E2E5EA] bg-white px-3 text-[12.5px] font-medium whitespace-nowrap text-[#111318] transition-colors hover:bg-[#F2F4F7] focus-visible:outline-2 focus-visible:outline-[#D93829] dark:border-[#262B35] dark:bg-[#171A21] dark:text-[#F2F4F7] dark:hover:bg-[#222631] dark:focus-visible:outline-[#F05242]"
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectStyle(item.id)}
                      disabled={isSelected}
                      className={`inline-flex h-9 flex-1 items-center justify-center rounded-lg px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
                        isSelected
                          ? 'cursor-default bg-[#EEF0F3] text-[#6B7280] dark:bg-[#20242E] dark:text-[#7D8596]'
                          : 'bg-[#111318] text-white hover:bg-[#262A34] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Apply'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Size Live Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewItem.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E2E5EA] bg-[#F6F7F9] shadow-[0_28px_64px_rgba(0,0,0,0.45)] dark:border-[#262B35] dark:bg-[#0E1016]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E5EA] px-5 py-4 dark:border-[#22262F]">
              <div>
                <h2 className="text-[18px] font-semibold text-[#111318] dark:text-[#F2F4F7]">
                  {previewItem.name}
                </h2>
                <p className="text-[12px] text-[#5B616E] dark:text-[#959CA8]">
                  {previewItem.category} · Live preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E5EA] bg-white text-[#111318] hover:bg-[#EEF0F3] dark:border-[#262B35] dark:bg-[#161920] dark:text-[#F2F4F7] dark:hover:bg-[#222631]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="preview-modal-stage flex flex-1 items-center justify-center overflow-y-auto px-5 py-8 sm:px-8 sm:py-10">
              <ClockRenderer
                style={previewItem.id}
                now={now}
                timeFormat={timeFormat}
                showSeconds={showSeconds}
                customization={customization}
                timerActive={timerActive}
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E2E5EA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#22262F]">
              <p className="text-[13px] text-[#5B616E] dark:text-[#959CA8]">
                {previewItem.description}
              </p>
              <div className="flex shrink-0 items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="h-10 rounded-lg border border-[#E2E5EA] bg-white px-4 text-[13px] font-medium whitespace-nowrap text-[#111318] hover:bg-[#EEF0F3] dark:border-[#262B35] dark:bg-[#161920] dark:text-[#F2F4F7] dark:hover:bg-[#222631]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyAndClose(previewItem.id)}
                  className="h-10 rounded-lg bg-[#111318] px-5 text-[13px] font-medium whitespace-nowrap text-white hover:bg-[#262A34] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8]"
                >
                  {activeStyle === previewItem.id ? 'Keep style' : 'Apply style'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
