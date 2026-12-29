import React from 'react';

export type Viseme = 'closed' | 'small' | 'open' | 'wide' | 'round' | 'teeth';

export const MouthViseme: React.FC<{
  cx: number;
  cy: number;
  viseme: Viseme;
  restingMode?: 'frown' | 'smirk';
}> = ({cx, cy, viseme, restingMode = 'smirk'}) => {
  const ink = '#111111';
  const dark = '#1A1A1A';
  const tongue = '#E06C75';

  switch (viseme) {
    case 'closed':
      return restingMode === 'frown' ? (
        <path
          d={`M ${cx - 17} ${cy + 5} Q ${cx} ${cy - 7} ${cx + 17} ${cy + 5}`}
          fill="none"
          stroke={ink}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${cx - 16} ${cy - 1} Q ${cx + 2} ${cy + 9} ${cx + 18} ${cy - 4}`}
          fill="none"
          stroke={ink}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      );

    case 'small':
      return (
        <g>
          <ellipse cx={cx} cy={cy + 1} rx={11} ry={6.5} fill={dark} stroke={ink} strokeWidth={3.6} />
          <path d={`M ${cx - 7} ${cy + 4} Q ${cx} ${cy} ${cx + 7} ${cy + 4} Q ${cx} ${cy + 7} ${cx - 7} ${cy + 4} Z`} fill={tongue} />
        </g>
      );

    case 'round':
      return (
        <g>
          <ellipse cx={cx} cy={cy + 2} rx={10} ry={10.5} fill={dark} stroke={ink} strokeWidth={3.8} />
          <path d={`M ${cx - 6} ${cy + 7} Q ${cx} ${cy + 3} ${cx + 6} ${cy + 7} Q ${cx} ${cy + 11} ${cx - 6} ${cy + 7} Z`} fill={tongue} />
        </g>
      );

    case 'teeth':
      return (
        <g>
          {/* Rounded expressive cartoon mouth (not a flat white teeth bar!) */}
          <path
            d={`M ${cx - 18} ${cy - 5} Q ${cx} ${cy - 9} ${cx + 18} ${cy - 5} C ${cx + 19} ${cy + 13}, ${cx - 19} ${cy + 13}, ${cx - 18} ${cy - 5} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path d={`M ${cx - 14} ${cy - 4} Q ${cx} ${cy - 6} ${cx + 14} ${cy - 4} L ${cx + 12} ${cy + 1.5} L ${cx - 12} ${cy + 1.5} Z`} fill="#FFFFFF" />
          <path d={`M ${cx - 10} ${cy + 6.5} Q ${cx} ${cy + 2} ${cx + 10} ${cy + 6.5} Q ${cx} ${cy + 11.5} ${cx - 10} ${cy + 6.5} Z`} fill={tongue} />
        </g>
      );

    case 'open':
      return (
        <g>
          <path
            d={`M ${cx - 17} ${cy - 4} Q ${cx} ${cy - 7} ${cx + 17} ${cy - 4} C ${cx + 18} ${cy + 14}, ${cx - 18} ${cy + 14}, ${cx - 17} ${cy - 4} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path d={`M ${cx - 13} ${cy - 3} L ${cx + 13} ${cy - 3} L ${cx + 11} ${cy + 2} L ${cx - 11} ${cy + 2} Z`} fill="#FFFFFF" />
          <path d={`M ${cx - 10} ${cy + 7} Q ${cx} ${cy + 3} ${cx + 10} ${cy + 7} Q ${cx} ${cy + 12} ${cx - 10} ${cy + 7} Z`} fill={tongue} />
        </g>
      );

    case 'wide':
      return (
        <g>
          <path
            d={`M ${cx - 20} ${cy - 5} Q ${cx} ${cy - 9} ${cx + 20} ${cy - 5} C ${cx + 22} ${cy + 17}, ${cx - 22} ${cy + 17}, ${cx - 20} ${cy - 5} Z`}
            fill={dark}
            stroke={ink}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />
          <path d={`M ${cx - 15} ${cy - 4} L ${cx + 15} ${cy - 4} L ${cx + 13} ${cy + 2} L ${cx - 13} ${cy + 2} Z`} fill="#FFFFFF" />
          <path d={`M ${cx - 12} ${cy + 9} Q ${cx} ${cy + 4} ${cx + 12} ${cy + 9} Q ${cx} ${cy + 15} ${cx - 12} ${cy + 9} Z`} fill={tongue} />
        </g>
      );
  }
};
