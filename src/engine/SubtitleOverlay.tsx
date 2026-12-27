import React from 'react';
import { AbsoluteFill, getInputProps, useCurrentFrame } from 'remotion';

export type SubtitleZone = 'safe' | 'lower' | 'upper' | 'bottom';

export interface SubtitleBeat {
  startFrame: number;
  endFrame: number;
  text: string;
  highlight?: string;
  highlightColor?: string;
  zone?: SubtitleZone;
}

const ZONE_TOP: Record<SubtitleZone, string> = {
  safe: '64%',
  lower: '66%',
  bottom: '76%',
  upper: '16%',
};

function getPopInScale(localFrame: number): number {
  if (localFrame <= 0) return 0.84;
  if (localFrame === 1) return 0.98;
  if (localFrame === 2) return 1.04;
  if (localFrame === 3) return 1.015;
  return 1.0;
}

function renderHighlightedText(
  text: string,
  highlight?: string,
  highlightColor?: string
): React.ReactNode {
  if (!highlight || !highlight.trim()) {
    return text;
  }

  const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isMatch = part.toLowerCase() === highlight.toLowerCase();
    if (!isMatch) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    return (
      <span
        key={idx}
        style={{
          color: highlightColor ?? '#FFE44D',
        }}
      >
        {part}
      </span>
    );
  });
}

export const SubtitleOverlay: React.FC<{
  preset?: string;
  beats: SubtitleBeat[];
  singleLine?: boolean;
  fontSize?: number;
}> = ({ beats, singleLine = false, fontSize, preset }) => {
  const frame = useCurrentFrame();

  const mode = preset ?? getInputProps().subtitles ?? 'legacy';
  if (mode === 'off') return null;
  const real = mode === 'realistic';
  const edu = mode === 'editorial';
  const activeBeat = beats.find(
    (beat) => frame >= beat.startFrame && frame < beat.endFrame
  );

  if (!activeBeat) {
    return null;
  }

  const localFrame = frame - activeBeat.startFrame;
  // Render Frame 0 poster cleanly at full scale (never mid-pop 0.84x on Frame 0).
  const popScale =
    activeBeat.startFrame === 0 ? 1.0 : getPopInScale(localFrame);
  const topPosition = ZONE_TOP[activeBeat.zone ?? 'safe'];

  const resolvedFontSize = fontSize ?? (singleLine ? 44 : 68);
  const resolvedStroke = singleLine ? '8px #000000' : '11px #000000';

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: real ? '78%' : topPosition,
          left: singleLine ? '6%' : '14%',
          width: singleLine ? '88%' : '72%',
          transform: `translateY(-50%) scale(${real ? 1 : popScale})`,
          transformOrigin: 'center center',
          textAlign: 'center',
          fontFamily: "'Montserrat', 'Arial Black', 'Segoe UI', sans-serif",
          fontSize: real ? 44 : edu ? 48 : mode === 'zero' ? 60 : resolvedFontSize,
          fontWeight: real ? 600 : 900,
          background: edu ? '#071c30e6' : undefined, padding: edu ? 12 : 0,
          letterSpacing: '0.02em',
          lineHeight: 1.08,
          whiteSpace: singleLine ? 'nowrap' : 'normal',
          textTransform: real || edu ? 'none' : 'uppercase',
          color: '#FFFFFF',
          WebkitTextStroke: real || edu ? '0' : resolvedStroke,
          paintOrder: 'stroke fill',
          textShadow: '0 6px 14px rgba(0, 0, 0, 0.78)',
          userSelect: 'none',
        }}
      >
        {real ? activeBeat.text : renderHighlightedText(
          activeBeat.text,
          activeBeat.highlight,
          activeBeat.highlightColor
        )}
      </div>
    </AbsoluteFill>
  );
};
