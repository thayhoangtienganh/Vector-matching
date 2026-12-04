import React, { useId } from 'react';
import { CustomDiagramData, DiagramPresetId } from '../types/game';

interface VectorDiagramProps {
  preset?: DiagramPresetId;
  customData?: CustomDiagramData;
  className?: string;
  compact?: boolean;
}

const COLORS = {
  blue: '#2563EB',
  purple: '#7C3AED',
  mint: '#059669',
  amber: '#D97706',
  rose: '#E11D48',
  slate: '#64748B',
  grid: '#E2E8F0',
};

/** Small crisp over-arrow label inside SVG */
const SvgVecLabel: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  prefix?: string;
}> = ({ x, y, text, color, prefix }) => {
  const width = Math.max(12, text.length * 8.5);
  const prefixOffset = prefix ? 8 : 0;
  return (
    <g>
      {prefix && (
        <text
          x={x - width / 2 - 4}
          y={y}
          fill={color}
          fontSize="13"
          fontWeight="800"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {prefix}
        </text>
      )}
      <text
        x={x + prefixOffset * 0.4}
        y={y}
        fill={color}
        fontSize="13"
        fontWeight="800"
        fontStyle={text === '0' ? 'normal' : 'italic'}
        textAnchor="middle"
        fontFamily="Cambria Math, Georgia, serif"
      >
        {text}
      </text>
      <path
        d={`M ${x + prefixOffset * 0.4 - width / 2} ${y - 12} L ${
          x + prefixOffset * 0.4 + width / 2
        } ${y - 12} M ${x + prefixOffset * 0.4 + width / 2 - 3.5} ${y - 14.5} L ${
          x + prefixOffset * 0.4 + width / 2 + 0.5
        } ${y - 12} L ${x + prefixOffset * 0.4 + width / 2 - 3.5} ${y - 9.5}`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

export const DIAGRAM_PRESET_OPTIONS: Array<{ id: DiagramPresetId; label: string }> = [
  { id: 'equal-vectors', label: 'Equal vectors (Same length & direction)' },
  { id: 'opposite-vectors', label: 'Opposite vectors (Same length, reversed)' },
  { id: 'zero-vector', label: 'Zero vector (A ≡ B, length = 0)' },
  { id: 'initial-point', label: 'Initial point (Highlighted start A)' },
  { id: 'terminal-point', label: 'Terminal point (Highlighted end B)' },
  { id: 'magnitude', label: 'Magnitude (Length bracket |AB|)' },
  { id: 'parallel-vectors', label: 'Parallel vectors (On parallel lines)' },
  { id: 'same-direction', label: 'Same direction (Different lengths)' },
  { id: 'add-two-vectors', label: 'Add two vectors (a + b)' },
  { id: 'resultant-vector', label: 'Find the resultant vector (r)' },
  { id: 'triangle-rule', label: 'Triangle rule (AB + BC = AC)' },
  { id: 'parallelogram-rule', label: 'Parallelogram rule (AB + AD = AC)' },
  { id: 'subtract-two-vectors', label: 'Subtract two vectors (a − b)' },
  { id: 'find-opposite-vector', label: 'Find the opposite vector (b & −b)' },
  { id: 'reverse-direction', label: 'Reverse the direction (180° flip)' },
  { id: 'add-opposite-vector', label: 'Add the opposite vector (a + (−b))' },
  { id: 'custom', label: 'Custom Vector Diagram / Image' },
];

export const VectorDiagram: React.FC<VectorDiagramProps> = ({
  preset,
  customData,
  className = '',
  compact = false,
}) => {
  const uid = useId().replace(/:/g, '');

  if (preset === 'custom' && customData?.uploadedImageDataUrl) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 p-1.5 ${className}`}
      >
        <img
          src={customData.uploadedImageDataUrl}
          alt={customData.caption || 'Vector illustration'}
          className={`${compact ? 'max-h-20' : 'max-h-28'} w-auto object-contain rounded-lg`}
        />
        {customData.caption && (
          <span className="mt-1 text-xs font-semibold text-slate-600">{customData.caption}</span>
        )}
      </div>
    );
  }

  const arrowId = (name: string) => `arrow-${name}-${uid}`;

  const renderGrid = () => (
    <g stroke={COLORS.grid} strokeWidth="0.7" opacity="0.75">
      {[20, 40, 60, 80, 100, 120, 140, 160, 180, 200].map((x) => (
        <line key={`vx-${x}`} x1={x} y1={6} x2={x} y2={126} />
      ))}
      {[20, 40, 60, 80, 100, 120].map((y) => (
        <line key={`hy-${y}`} x1={6} y1={y} x2={214} y2={y} />
      ))}
    </g>
  );

  const renderContent = () => {
    switch (preset) {
      case 'equal-vectors':
        // Exact displacement (90, -40) for both vectors!
        return (
          <g>
            {/* Vector a: (26, 86) -> (116, 46) */}
            <line
              x1="26"
              y1="86"
              x2="112"
              y2="47.8"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="26" cy="86" r="3.6" fill={COLORS.blue} />
            <SvgVecLabel x={64} y={54} text="a" color={COLORS.blue} />

            {/* Vector b: (94, 106) -> (184, 66) */}
            <line
              x1="94"
              y1="106"
              x2="180"
              y2="67.8"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <circle cx="94" cy="106" r="3.6" fill={COLORS.purple} />
            <SvgVecLabel x={144} y={103} text="b" color={COLORS.purple} />

            {/* Equal tick marks */}
            <line x1="68" y1="62" x2="73" y2="72" stroke={COLORS.blue} strokeWidth="2" />
            <line x1="136" y1="82" x2="141" y2="92" stroke={COLORS.purple} strokeWidth="2" />

            {/* Subtle equality badge with vector over-arrows */}
            <rect x="142" y="10" width="68" height="26" rx="13" fill="#ECFDF5" stroke="#A7F3D0" />
            <text x="176" y="28" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#047857">
              |a| = |b|
            </text>
            <path d="M 157 17 L 165 17 M 163 15 L 165.5 17 L 163 19" fill="none" stroke="#047857" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 186 17 L 194 17 M 192 15 L 194.5 17 L 192 19" fill="none" stroke="#047857" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );

      case 'opposite-vectors':
        // Exact same length 126, opposite directions
        return (
          <g>
            {/* Vector a: left to right */}
            <line
              x1="44"
              y1="44"
              x2="168"
              y2="44"
              stroke={COLORS.blue}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="44" cy="44" r="3.8" fill={COLORS.blue} />
            <line x1="108" y1="38" x2="108" y2="50" stroke={COLORS.blue} strokeWidth="2" />
            <SvgVecLabel x={108} y={32} text="a" color={COLORS.blue} />

            {/* Vector b: right to left */}
            <line
              x1="176"
              y1="92"
              x2="52"
              y2="92"
              stroke={COLORS.rose}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('rose')})`}
            />
            <circle cx="176" cy="92" r="3.8" fill={COLORS.rose} />
            <line x1="112" y1="86" x2="112" y2="98" stroke={COLORS.rose} strokeWidth="2" />
            <SvgVecLabel x={112} y={118} text="b" color={COLORS.rose} />
          </g>
        );

      case 'zero-vector':
        return (
          <g>
            <circle cx="110" cy="64" r="24" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="110" cy="64" r="13" fill="#DBEAFE" />
            <circle cx="110" cy="64" r="5.5" fill={COLORS.blue} />
            <text x="110" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1E293B">
              A ≡ B
            </text>
            <rect x="64" y="96" width="92" height="24" rx="12" fill="#F8FAFC" stroke="#CBD5E1" />
            <text x="110" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">
              Length = 0
            </text>
          </g>
        );

      case 'initial-point':
        return (
          <g>
            {/* Vector AB */}
            <line
              x1="54"
              y1="88"
              x2="174"
              y2="46"
              stroke={COLORS.blue}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            {/* Highlighted initial point A */}
            <circle cx="54" cy="88" r="15" fill="#FEF3C7" stroke={COLORS.amber} strokeWidth="2.4" strokeDasharray="4 2" />
            <circle cx="54" cy="88" r="6" fill={COLORS.amber} />
            <text x="34" y="112" fontSize="14" fontWeight="800" fill={COLORS.amber}>
              A
            </text>
            <text x="184" y="42" fontSize="13" fontWeight="700" fill="#475569">
              B
            </text>
            {/* Question badge pointing to A */}
            <rect x="14" y="16" width="66" height="24" rx="12" fill={COLORS.amber} />
            <text x="47" y="32" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
              Point A ?
            </text>
            <path d="M 48 40 L 52 70" stroke={COLORS.amber} strokeWidth="2" strokeDasharray="3 2" />
          </g>
        );

      case 'terminal-point':
        return (
          <g>
            {/* Vector AB */}
            <line
              x1="44"
              y1="92"
              x2="162"
              y2="50"
              stroke={COLORS.blue}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="44" cy="92" r="4.5" fill={COLORS.blue} />
            <text x="32" y="109" fontSize="13" fontWeight="700" fill="#475569">
              A
            </text>
            {/* Highlighted terminal point B */}
            <circle cx="170" cy="47" r="15" fill="#D1FAE5" stroke={COLORS.mint} strokeWidth="2.4" strokeDasharray="4 2" />
            <circle cx="170" cy="47" r="5" fill={COLORS.mint} />
            <text x="188" y="42" fontSize="14" fontWeight="800" fill={COLORS.mint}>
              B
            </text>
            {/* Question badge pointing to B */}
            <rect x="132" y="92" width="70" height="24" rx="12" fill={COLORS.mint} />
            <text x="167" y="108" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">
              Point B ?
            </text>
            <path d="M 168 92 L 170 64" stroke={COLORS.mint} strokeWidth="2" strokeDasharray="3 2" />
          </g>
        );

      case 'magnitude':
        return (
          <g>
            {/* Vector AB horizontal */}
            <line
              x1="34"
              y1="52"
              x2="180"
              y2="52"
              stroke={COLORS.blue}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="34" cy="52" r="4.5" fill={COLORS.blue} />
            <text x="26" y="40" fontSize="13" fontWeight="800" fill="#1E293B">
              A
            </text>
            <text x="186" y="40" fontSize="13" fontWeight="800" fill="#1E293B">
              B
            </text>

            {/* Dimension ruler bracket underneath */}
            <line x1="34" y1="68" x2="34" y2="86" stroke={COLORS.purple} strokeWidth="2" />
            <line x1="186" y1="68" x2="186" y2="86" stroke={COLORS.purple} strokeWidth="2" />
            <line
              x1="38"
              y1="77"
              x2="182"
              y2="77"
              stroke={COLORS.purple}
              strokeWidth="2.2"
              strokeDasharray="4 3"
            />
            <rect x="64" y="90" width="92" height="26" rx="13" fill="#F5F3FF" stroke="#DDD6FE" />
            <text x="110" y="107" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={COLORS.purple}>
              |AB| = 5 units
            </text>
          </g>
        );

      case 'parallel-vectors':
        return (
          <g>
            {/* Two dashed parallel lines with exact slope -0.35 */}
            <line x1="16" y1="74" x2="204" y2="18" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5 4" />
            <line x1="16" y1="116" x2="204" y2="60" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="5 4" />

            {/* Vector u on line 1 (length ~78, up-right) */}
            <line
              x1="46"
              y1="65"
              x2="118"
              y2="43.5"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="46" cy="65" r="3.6" fill={COLORS.blue} />
            <SvgVecLabel x={78} y={40} text="u" color={COLORS.blue} />

            {/* Vector v on line 2 (longer, down-left) */}
            <line
              x1="178"
              y1="67.7"
              x2="66"
              y2="101.1"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <circle cx="178" cy="67.7" r="3.6" fill={COLORS.purple} />
            <SvgVecLabel x={132} y={108} text="v" color={COLORS.purple} />
          </g>
        );

      case 'same-direction':
        return (
          <g>
            {/* Short vector u: Δ = (66, -24) */}
            <line
              x1="36"
              y1="62"
              x2="98"
              y2="39.5"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="36" cy="62" r="3.6" fill={COLORS.blue} />
            <SvgVecLabel x={66} y={37} text="u" color={COLORS.blue} />

            {/* Longer vector v: Δ = (121, -44) — exact same direction */}
            <line
              x1="54"
              y1="108"
              x2="170"
              y2="65.8"
              stroke={COLORS.mint}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('mint')})`}
            />
            <circle cx="54" cy="108" r="3.6" fill={COLORS.mint} />
            <SvgVecLabel x={122} y={106} text="v" color={COLORS.mint} />
          </g>
        );

      case 'add-two-vectors':
        return (
          <g>
            {/* Vector a: (26, 98) -> (108, 42) */}
            <line
              x1="26"
              y1="98"
              x2="104"
              y2="44.7"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="26" cy="98" r="3.8" fill={COLORS.blue} />
            <SvgVecLabel x={58} y={60} text="a" color={COLORS.blue} />

            {/* Vector b: (108, 42) -> (186, 86) */}
            <line
              x1="108"
              y1="42"
              x2="181"
              y2="83.2"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <circle cx="108" cy="42" r="3.4" fill={COLORS.purple} />
            <SvgVecLabel x={156} y={54} text="b" color={COLORS.purple} />

            {/* Resultant a + b: (26, 98) -> (186, 86) */}
            <line
              x1="26"
              y1="98"
              x2="179"
              y2="86.5"
              stroke={COLORS.mint}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('mint')})`}
            />
            <rect x="74" y="99" width="70" height="26" rx="13" fill="#ECFDF5" stroke="#6EE7B7" />
            <text x="109" y="117" textAnchor="middle" fontSize="12" fontWeight="800" fill={COLORS.mint}>
              a + b
            </text>
            <path d="M 92 106 L 100 106 M 98 104 L 100.5 106 L 98 108" fill="none" stroke={COLORS.mint} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 118 106 L 126 106 M 124 104 L 126.5 106 L 124 108" fill="none" stroke={COLORS.mint} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );

      case 'resultant-vector':
        return (
          <g>
            {/* Component vectors dashed/lighter */}
            <line
              x1="28"
              y1="104"
              x2="108"
              y2="34"
              stroke={COLORS.blue}
              strokeWidth="2.4"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <SvgVecLabel x={56} y={62} text="a" color={COLORS.blue} />

            <line
              x1="112"
              y1="30"
              x2="184"
              y2="84"
              stroke={COLORS.purple}
              strokeWidth="2.4"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <SvgVecLabel x={158} y={48} text="b" color={COLORS.purple} />

            {/* Highlighted bold resultant vector r */}
            <line
              x1="28"
              y1="104"
              x2="182"
              y2="87.5"
              stroke="#FEF08A"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.85"
            />
            <line
              x1="28"
              y1="104"
              x2="181"
              y2="87.6"
              stroke={COLORS.amber}
              strokeWidth="4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('amber')})`}
            />
            <circle cx="28" cy="104" r="4" fill={COLORS.amber} />
            <SvgVecLabel x={110} y={118} text="r" color={COLORS.amber} />
          </g>
        );

      case 'triangle-rule':
        // Exact triangle A(32, 102) -> B(112, 32) -> C(188, 92)
        return (
          <g>
            <line
              x1="32"
              y1="102"
              x2="107.5"
              y2="35.9"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <line
              x1="112"
              y1="32"
              x2="183.5"
              y2="88.4"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <line
              x1="32"
              y1="102"
              x2="181"
              y2="92.4"
              stroke={COLORS.mint}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('mint')})`}
            />
            <circle cx="32" cy="102" r="4" fill="#1E293B" />
            <circle cx="112" cy="32" r="4" fill="#1E293B" />
            <circle cx="188" cy="92" r="4" fill="#1E293B" />

            <text x="20" y="114" fontSize="13.5" fontWeight="800" fill="#1E293B">
              A
            </text>
            <text x="112" y="21" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1E293B">
              B
            </text>
            <text x="195" y="104" fontSize="13.5" fontWeight="800" fill="#1E293B">
              C
            </text>

            <SvgVecLabel x={58} y={56} text="AB" color={COLORS.blue} />
            <SvgVecLabel x={162} y={52} text="BC" color={COLORS.purple} />
            <SvgVecLabel x={110} y={118} text="AC" color={COLORS.mint} />
          </g>
        );

      case 'parallelogram-rule':
      case 'parallelogram-abcd':
        // Exact parallelogram: A(34, 106), B(132, 106), D(84, 34), C = B + (D - A) = (182, 34)
        return (
          <g>
            {/* Dashed opposite sides BC and DC */}
            <line x1="132" y1="106" x2="182" y2="34" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="84" y1="34" x2="182" y2="34" stroke="#94A3B8" strokeWidth="1.8" strokeDasharray="5 4" />

            {/* Side AB */}
            <line
              x1="34"
              y1="106"
              x2="126"
              y2="106"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            {/* Side AD */}
            <line
              x1="34"
              y1="106"
              x2="80.8"
              y2="38.6"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            {/* Diagonal AC */}
            <line
              x1="34"
              y1="106"
              x2="176.5"
              y2="36.7"
              stroke={COLORS.mint}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('mint')})`}
            />

            <circle cx="34" cy="106" r="4" fill="#1E293B" />
            <circle cx="132" cy="106" r="3.5" fill="#1E293B" />
            <circle cx="182" cy="34" r="3.5" fill="#1E293B" />
            <circle cx="84" cy="34" r="3.5" fill="#1E293B" />

            <text x="20" y="118" fontSize="13" fontWeight="800" fill="#1E293B">
              A
            </text>
            <text x="136" y="120" fontSize="13" fontWeight="800" fill="#1E293B">
              B
            </text>
            <text x="188" y="32" fontSize="13" fontWeight="800" fill="#1E293B">
              C
            </text>
            <text x="72" y="25" fontSize="13" fontWeight="800" fill="#1E293B">
              D
            </text>

            <SvgVecLabel x={84} y={124} text="AB" color={COLORS.blue} />
            <SvgVecLabel x={44} y={64} text="AD" color={COLORS.purple} />
            <SvgVecLabel x={122} y={76} text="AC" color={COLORS.mint} />
          </g>
        );

      case 'subtract-two-vectors':
        // Common origin O(34, 98), a -> A(174, 38), b -> B(132, 108)
        // Vector from B to A is exactly a - b!
        return (
          <g>
            {/* Vector a */}
            <line
              x1="34"
              y1="98"
              x2="168"
              y2="40.6"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <SvgVecLabel x={92} y={60} text="a" color={COLORS.blue} />

            {/* Vector b */}
            <line
              x1="34"
              y1="98"
              x2="126"
              y2="107.4"
              stroke={COLORS.purple}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('purple')})`}
            />
            <SvgVecLabel x={80} y={122} text="b" color={COLORS.purple} />

            {/* Difference vector a - b: B(132, 108) -> A(174, 38) */}
            <line
              x1="132"
              y1="108"
              x2="171"
              y2="43"
              stroke={COLORS.amber}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('amber')})`}
            />
            <circle cx="34" cy="98" r="4" fill="#1E293B" />
            <text x="20" y="106" fontSize="12.5" fontWeight="800" fill="#1E293B">
              O
            </text>

            <rect x="148" y="73" width="60" height="26" rx="13" fill="#FFFBEB" stroke="#FCD34D" />
            <text x="178" y="91" textAnchor="middle" fontSize="12" fontWeight="800" fill={COLORS.amber}>
              a − b
            </text>
            <path d="M 161 80 L 169 80 M 167 78 L 169.5 80 L 167 82" fill="none" stroke={COLORS.amber} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 187 80 L 195 80 M 193 78 L 195.5 80 L 193 82" fill="none" stroke={COLORS.amber} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );

      case 'find-opposite-vector':
        return (
          <g>
            {/* Original vector b */}
            <line
              x1="44"
              y1="44"
              x2="170"
              y2="44"
              stroke={COLORS.blue}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="44" cy="44" r="3.8" fill={COLORS.blue} />
            <SvgVecLabel x={110} y={32} text="b" color={COLORS.blue} />

            {/* Opposite vector -b */}
            <line
              x1="176"
              y1="94"
              x2="50"
              y2="94"
              stroke={COLORS.rose}
              strokeWidth="3.4"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('rose')})`}
            />
            <circle cx="176" cy="94" r="3.8" fill={COLORS.rose} />
            <SvgVecLabel x={114} y={120} text="b" prefix="−" color={COLORS.rose} />
          </g>
        );

      case 'reverse-direction':
        return (
          <g>
            {/* Original vector v */}
            <line
              x1="46"
              y1="42"
              x2="168"
              y2="42"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeDasharray="6 3"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <SvgVecLabel x={108} y={30} text="v" color={COLORS.blue} />

            {/* Curved 180-degree reversal arrow */}
            <path
              d="M 184 48 C 204 58, 204 82, 184 92"
              fill="none"
              stroke={COLORS.amber}
              strokeWidth="2.8"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('amber')})`}
            />
            <text x="184" y="74" fontSize="10.5" fontWeight="800" fill={COLORS.amber} textAnchor="end">
              180°
            </text>

            {/* Reversed vector -v */}
            <line
              x1="174"
              y1="96"
              x2="52"
              y2="96"
              stroke={COLORS.rose}
              strokeWidth="3.5"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('rose')})`}
            />
            <SvgVecLabel x={112} y={120} text="v" prefix="−" color={COLORS.rose} />
          </g>
        );

      case 'add-opposite-vector':
        // Head-to-tail: O(28, 96) -> P(122, 46) [a], ghost b from P(122,46) -> (72, 20),
        // solid -b from P(122,46) -> Q(172, 72), resultant a + (-b) from O(28,96) -> Q(172, 72)
        return (
          <g>
            {/* Faded original b for intuition: exact opposite (-54, -28) of -b (+54, +28) */}
            <line
              x1="122"
              y1="46"
              x2="72"
              y2="20.1"
              stroke="#94A3B8"
              strokeWidth="2.2"
              strokeDasharray="4 3"
              markerEnd={`url(#${arrowId('slate')})`}
            />
            <SvgVecLabel x={92} y={24} text="b" color="#64748B" />

            {/* Vector a: (28, 96) -> (122, 46) */}
            <line
              x1="28"
              y1="96"
              x2="118"
              y2="48.1"
              stroke={COLORS.blue}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('blue')})`}
            />
            <circle cx="28" cy="96" r="3.8" fill={COLORS.blue} />
            <SvgVecLabel x={64} y={64} text="a" color={COLORS.blue} />

            {/* Opposite vector -b head-to-tail: (122, 46) -> (176, 74) */}
            <line
              x1="122"
              y1="46"
              x2="172"
              y2="71.9"
              stroke={COLORS.rose}
              strokeWidth="3.2"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('rose')})`}
            />
            <circle cx="122" cy="46" r="3.4" fill={COLORS.rose} />
            <SvgVecLabel x={162} y={48} text="b" prefix="−" color={COLORS.rose} />

            {/* Resultant a + (-b): (28, 96) -> (176, 74) */}
            <line
              x1="28"
              y1="96"
              x2="171"
              y2="74.7"
              stroke={COLORS.mint}
              strokeWidth="3.6"
              strokeLinecap="round"
              markerEnd={`url(#${arrowId('mint')})`}
            />
            <rect x="62" y="99" width="100" height="26" rx="13" fill="#ECFDF5" stroke="#6EE7B7" />
            <text x="112" y="117" textAnchor="middle" fontSize="12" fontWeight="800" fill={COLORS.mint}>
              a + (−b)
            </text>
            <path d="M 85 106 L 93 106 M 91 104 L 93.5 106 L 91 108" fill="none" stroke={COLORS.mint} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 124 106 L 132 106 M 130 104 L 132.5 106 L 130 108" fill="none" stroke={COLORS.mint} strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );

      case 'custom':
        if (customData && customData.vectors.length > 0) {
          return (
            <g>
              {customData.vectors.map((v) => {
                const markerKey = `custom-${v.id}`;
                const mx = (v.x1 + v.x2) / 2;
                const my = (v.y1 + v.y2) / 2 - 10;
                return (
                  <g key={v.id}>
                    <defs>
                      <marker
                        id={`${markerKey}-${uid}`}
                        markerWidth="8"
                        markerHeight="8"
                        refX="6.5"
                        refY="4"
                        orient="auto"
                      >
                        <path d="M 0.5 0.8 L 7.5 4 L 0.5 7.2 L 2 4 Z" fill={v.color} />
                      </marker>
                    </defs>
                    <line
                      x1={v.x1}
                      y1={v.y1}
                      x2={v.x2}
                      y2={v.y2}
                      stroke={v.color}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={v.dashed ? '5 4' : undefined}
                      markerEnd={`url(#${markerKey}-${uid})`}
                    />
                    <circle cx={v.x1} cy={v.y1} r="3.5" fill={v.color} />
                    {v.label && <SvgVecLabel x={mx} y={Math.max(22, my)} text={v.label} color={v.color} />}
                  </g>
                );
              })}
              {customData.caption && (
                <text
                  x="110"
                  y="122"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#475569"
                >
                  {customData.caption}
                </text>
              )}
            </g>
          );
        }
        return (
          <text x="110" y="68" textAnchor="middle" fontSize="12" fill="#94A3B8">
            Custom Vector
          </text>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={`flex items-center justify-center rounded-xl bg-white border border-slate-200/80 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 220 132"
        className={`w-full ${compact ? 'h-24' : 'h-28 sm:h-32'} select-none`}
        role="img"
        aria-label={`Vector diagram: ${preset ?? 'custom'}`}
      >
        <defs>
          {(Object.entries(COLORS) as Array<[string, string]>).map(([name, hex]) => (
            <marker
              key={name}
              id={arrowId(name)}
              markerWidth="8"
              markerHeight="8"
              refX="6.2"
              refY="4"
              orient="auto"
            >
              <path d="M 0.5 0.8 L 7.5 4 L 0.5 7.2 L 2 4 Z" fill={hex} />
            </marker>
          ))}
        </defs>
        <rect x="0" y="0" width="220" height="132" fill="#FAFCFF" />
        {renderGrid()}
        {renderContent()}
      </svg>
    </div>
  );
};
