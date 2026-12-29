import React from 'react';

export type Viseme = 'closed' | 'small' | 'open' | 'wide' | 'round' | 'teeth';
export type RestingMouth = 'smirk' | 'frown' | 'smile' | 'calm';

export const MouthViseme2D: React.FC<{
  cx: number;
  cy: number;
  viseme: Viseme;
  restingMode?: RestingMouth;
  shocked?: boolean;
}> = ({cx, cy, viseme, restingMode = 'smirk', shocked = false}) => {
  const ink = '#111111';
  const dark = '#1A1A1A';
  const tongue = '#E06C75';

  if (shocked) {
    return (
      <g>
        <ellipse cx={cx} cy={cy + 4} rx={15} ry={20} fill={dark} stroke={ink} strokeWidth={4} />
        <path d={`M ${cx - 10} ${cy + 14} Q ${cx} ${cy + 8} ${cx + 10} ${cy + 14} Q ${cx} ${cy + 21} ${cx - 10} ${cy + 14} Z`} fill={tongue} />
      </g>
    );
  }

  switch (viseme) {
    case 'closed':
      if (restingMode === 'frown') {
        return <path d={`M ${cx - 17} ${cy + 5} Q ${cx} ${cy - 7} ${cx + 17} ${cy + 5}`} fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" />;
      }
      if (restingMode === 'smile') {
        return <path d={`M ${cx - 17} ${cy - 3} Q ${cx} ${cy + 11} ${cx + 17} ${cy - 3}`} fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" />;
      }
      if (restingMode === 'calm') {
        return <path d={`M ${cx - 15} ${cy + 1} Q ${cx} ${cy + 5} ${cx + 15} ${cy + 1}`} fill="none" stroke={ink} strokeWidth={4.0} strokeLinecap="round" />;
      }
      return <path d={`M ${cx - 16} ${cy - 1} Q ${cx + 2} ${cy + 9} ${cx + 18} ${cy - 4}`} fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" />;

    case 'small':
      return (
        <g>
          <ellipse cx={cx} cy={cy + 2} rx={8.5} ry={4.5} fill={dark} stroke={ink} strokeWidth={3.6} />
        </g>
      );

    case 'round':
      return (
        <g>
          <ellipse cx={cx} cy={cy + 2} rx={8} ry={11} fill={dark} stroke={ink} strokeWidth={4} />
          <circle cx={cx} cy={cy + 7} r={3.5} fill={tongue} />
        </g>
      );

    case 'teeth':
      return (
        <g>
          <rect x={cx - 19} y={cy - 6} width={38} height={14} rx={7} fill="#FFFFFF" stroke={ink} strokeWidth={3.8} />
          <line x1={cx - 17} y1={cy + 1} x2={cx + 17} y2={cy + 1} stroke={ink} strokeWidth={2.2} />
          <line x1={cx - 8} y1={cy - 5} x2={cx - 8} y2={cy + 7} stroke="#D5DCE4" strokeWidth={1.8} />
          <line x1={cx + 8} y1={cy - 5} x2={cx + 8} y2={cy + 7} stroke="#D5DCE4" strokeWidth={1.8} />
        </g>
      );

    case 'open':
      return (
        <g>
          <path
            d={`M ${cx - 16} ${cy - 3} Q ${cx} ${cy - 6} ${cx + 16} ${cy - 3} C ${cx + 16} ${cy + 13}, ${cx - 16} ${cy + 13}, ${cx - 16} ${cy - 3} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path d={`M ${cx - 10} ${cy + 7} Q ${cx} ${cy + 3} ${cx + 10} ${cy + 7} Q ${cx} ${cy + 12} ${cx - 10} ${cy + 7} Z`} fill={tongue} />
        </g>
      );

    case 'wide':
      return (
        <g>
          <path
            d={`M ${cx - 21} ${cy - 6} Q ${cx} ${cy - 10} ${cx + 21} ${cy - 6} C ${cx + 23} ${cy + 19}, ${cx - 23} ${cy + 19}, ${cx - 21} ${cy - 6} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path d={`M ${cx - 16} ${cy - 5} Q ${cx} ${cy - 7} ${cx + 16} ${cy - 5} L ${cx + 14} ${cy + 1} L ${cx - 14} ${cy + 1} Z`} fill="#FFFFFF" />
          <path d={`M ${cx - 12} ${cy + 9} Q ${cx} ${cy + 4} ${cx + 12} ${cy + 9} Q ${cx} ${cy + 15} ${cx - 12} ${cy + 9} Z`} fill={tongue} />
        </g>
      );
  }
};
