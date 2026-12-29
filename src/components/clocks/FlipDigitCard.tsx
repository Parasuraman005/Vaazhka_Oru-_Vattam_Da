import { useEffect, useState } from 'react';

interface FlipDigitCardProps {
  digit: string;
  size?: 'lg' | 'md' | 'sm';
  animate?: boolean;
}

const SIZE_CLASSES: Record<'lg' | 'md' | 'sm', { box: string; text: string; pin: string }> = {
  lg: {
    box: 'h-[112px] w-[66px] sm:h-[156px] sm:w-[96px] lg:h-[224px] lg:w-[144px] xl:h-[264px] xl:w-[172px] rounded-[11px] sm:rounded-[15px] lg:rounded-[18px]',
    text: 'text-[66px] sm:text-[96px] lg:text-[142px] xl:text-[170px]',
    pin: 'h-3 w-[3px] lg:h-4 lg:w-[4px]',
  },
  md: {
    box: 'h-[76px] w-[46px] sm:h-[96px] sm:w-[60px] rounded-[9px]',
    text: 'text-[44px] sm:text-[58px]',
    pin: 'h-2.5 w-[2.5px]',
  },
  sm: {
    box: 'h-[52px] w-[34px] sm:h-[60px] sm:w-[38px] rounded-[7px]',
    text: 'text-[30px] sm:text-[34px]',
    pin: 'h-2 w-[2px]',
  },
};

export function FlipDigitCard({
  digit,
  size = 'lg',
  animate = true,
}: FlipDigitCardProps) {
  const [prevDigit, setPrevDigit] = useState(digit);
  const [flipKey, setFlipKey] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (digit === prevDigit) return;
    if (!animate) {
      setPrevDigit(digit);
      return;
    }

    setIsFlipping(true);
    setFlipKey((k) => k + 1);
    const timeoutId = window.setTimeout(() => {
      setPrevDigit(digit);
      setIsFlipping(false);
    }, 510);

    return () => window.clearTimeout(timeoutId);
  }, [digit, prevDigit, animate]);

  const cls = SIZE_CLASSES[size];

  return (
    <div
      className={`relative select-none ${size === 'lg' ? 'flip-lg-card' : ''} ${cls.box}`}
      style={{
        perspective: '700px',
        boxShadow:
          '0 14px 28px rgba(0, 0, 0, 0.32), 0 4px 10px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      }}
      aria-hidden="true"
    >
      {/* Static upper half (always shows target new digit behind folding flap) */}
      <div className="relative h-1/2 w-full overflow-hidden rounded-t-[inherit] bg-gradient-to-b from-[#2A2C32] via-[#1F2126] to-[#17181C]">
        <div
          className={`flex h-[200%] w-full items-center justify-center font-mono font-semibold leading-none tracking-[-0.04em] text-[#F5EFE2] ${cls.text}`}
        >
          {digit}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-t from-black/45 to-transparent" />
      </div>

      {/* Static lower half (shows previous digit until unfolding flap settles) */}
      <div className="relative h-1/2 w-full overflow-hidden rounded-b-[inherit] bg-gradient-to-b from-[#15161A] via-[#1B1D22] to-[#23252B]">
        <div
          className={`flex h-[200%] w-full -translate-y-1/2 items-center justify-center font-mono font-semibold leading-none tracking-[-0.04em] text-[#EAE2D2] ${cls.text}`}
        >
          {isFlipping ? prevDigit : digit}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-black/45 to-transparent" />
      </div>

      {/* Animated folding top half (shows previous digit rotating down) */}
      {isFlipping && animate && (
        <div
          key={`top-${flipKey}`}
          className="flap-top-fold absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[inherit] bg-gradient-to-b from-[#2A2C32] via-[#1F2126] to-[#17181C]"
        >
          <div
            className={`flex h-[200%] w-full items-center justify-center font-mono font-semibold leading-none tracking-[-0.04em] text-[#F5EFE2] ${cls.text}`}
          >
            {prevDigit}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 bg-gradient-to-t from-black/55 to-transparent" />
        </div>
      )}

      {/* Animated unfolding bottom half (shows new digit rotating into place) */}
      {isFlipping && animate && (
        <div
          key={`bot-${flipKey}`}
          className="flap-bottom-unfold absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[inherit] bg-gradient-to-b from-[#15161A] via-[#1B1D22] to-[#23252B]"
        >
          <div
            className={`flex h-[200%] w-full -translate-y-1/2 items-center justify-center font-mono font-semibold leading-none tracking-[-0.04em] text-[#EAE2D2] ${cls.text}`}
          >
            {digit}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-black/55 to-transparent" />
        </div>
      )}

      {/* Horizontal mechanical split dividing line */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-[2px] -translate-y-1/2 bg-[#08090B] shadow-[0_1px_0_rgba(255,255,255,0.08)]" />

      {/* Left & right metallic hinge pins */}
      <div
        className={`pointer-events-none absolute top-1/2 left-0 z-20 -translate-y-1/2 rounded-r-sm bg-gradient-to-b from-[#8A909C] via-[#4C515C] to-[#262930] ${cls.pin}`}
      />
      <div
        className={`pointer-events-none absolute top-1/2 right-0 z-20 -translate-y-1/2 rounded-l-sm bg-gradient-to-b from-[#8A909C] via-[#4C515C] to-[#262930] ${cls.pin}`}
      />

      {/* Crisp subtle bevel border */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/[0.08]" />
    </div>
  );
}
