import { useState } from 'react';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  slices,
  centerLabel,
  centerSublabel,
  emptyText = 'No data available.',
}: {
  slices: DonutSlice[];
  centerLabel: string;
  centerSublabel: string;
  emptyText?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  if (total === 0) {
    return <div className="py-12 text-center text-secondary font-body-sm">{emptyText}</div>;
  }

  const size = 190;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-[190px] h-[190px] shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#efeeec"
            strokeWidth={strokeWidth}
          />
          {slices.map((slice, idx) => {
            if (slice.value <= 0) return null;
            const fraction = slice.value / total;
            const dashArray = `${fraction * circumference} ${circumference}`;
            const dashOffset = -cumulative * circumference;
            cumulative += fraction;
            const isHovered = hoveredIdx === idx;
            return (
              <circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHovered ? strokeWidth + 5 : strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="font-headline-sm text-primary font-bold leading-tight">
            {activeSlice ? activeSlice.value : centerLabel}
          </span>
          <span className="font-label-sm text-on-surface-variant text-xs mt-0.5 truncate max-w-[110px]">
            {activeSlice
              ? `${activeSlice.label} (${Math.round((activeSlice.value / total) * 100)}%)`
              : centerSublabel}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 w-full">
        {slices.map((slice, idx) => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <div
              key={slice.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`flex items-center justify-between px-3 py-2 rounded-xl transition-colors cursor-pointer ${
                hoveredIdx === idx ? 'bg-surface-container-low' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="font-body-sm text-on-surface truncate">{slice.label}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-title-sm text-primary font-semibold">{slice.value}</span>
                <span className="font-label-sm text-on-surface-variant text-xs w-10 text-right">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface ColumnBarItem {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
}

export function VerticalBarChart({
  items,
  unitLabel = '',
  secondaryUnitLabel = '',
  emptyText = 'No data available.',
}: {
  items: ColumnBarItem[];
  unitLabel?: string;
  secondaryUnitLabel?: string;
  emptyText?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) {
    return <div className="py-12 text-center text-secondary font-body-sm">{emptyText}</div>;
  }

  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const width = 520;
  const height = 220;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 28;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const slotW = plotW / items.length;
  const barW = Math.min(54, Math.max(20, slotW * 0.52));

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[220px] overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + plotH * (1 - t);
          const tickVal = Math.round(maxVal * t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e9e8e6"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#667085] text-[11px]"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {items.map((item, idx) => {
          const barH = item.value > 0 ? Math.max(6, (item.value / maxVal) * plotH) : 0;
          const x = padLeft + idx * slotW + (slotW - barW) / 2;
          const y = padTop + plotH - barH;
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={item.label}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={item.color || (isHovered ? '#041326' : '#07203F')}
                className="transition-all duration-200"
              />
              <text
                x={x + barW / 2}
                y={Math.max(14, y - 8)}
                textAnchor="middle"
                className="fill-[#07203F] text-[12px] font-semibold"
              >
                {item.value}
                {unitLabel}
              </text>
              {item.secondaryValue != null && item.secondaryValue > 0 && (
                <text
                  x={x + barW / 2}
                  y={Math.max(14, y - 22)}
                  textAnchor="middle"
                  className="fill-[#1B5E20] text-[10px] font-medium"
                >
                  {item.secondaryValue}
                  {secondaryUnitLabel}
                </text>
              )}
              <text
                x={x + barW / 2}
                y={height - 10}
                textAnchor="middle"
                className="fill-[#44474e] text-[11px] font-medium"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export interface GroupedSeriesItem {
  label: string;
  primary: number;
  secondary: number;
}

export function GroupedBarChart({
  items,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#07203F',
  secondaryColor = '#4A5F81',
  emptyText = 'No data available.',
}: {
  items: GroupedSeriesItem[];
  primaryLabel: string;
  secondaryLabel: string;
  primaryColor?: string;
  secondaryColor?: string;
  emptyText?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) {
    return <div className="py-12 text-center text-secondary font-body-sm">{emptyText}</div>;
  }

  const maxVal = Math.max(1, ...items.flatMap((i) => [i.primary, i.secondary]));
  const width = 540;
  const height = 230;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const slotW = plotW / items.length;
  const pairGap = 4;
  const singleBarW = Math.min(24, Math.max(10, (slotW * 0.68 - pairGap) / 2));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-5 text-xs font-medium text-on-surface-variant">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: primaryColor }} />
          {primaryLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: secondaryColor }} />
          {secondaryLabel}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[230px] overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + plotH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e9e8e6"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" className="fill-[#667085] text-[11px]">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {items.map((item, idx) => {
          const groupCenter = padLeft + idx * slotW + slotW / 2;
          const x1 = groupCenter - singleBarW - pairGap / 2;
          const x2 = groupCenter + pairGap / 2;
          const h1 = item.primary > 0 ? Math.max(4, (item.primary / maxVal) * plotH) : 0;
          const h2 = item.secondary > 0 ? Math.max(4, (item.secondary / maxVal) * plotH) : 0;
          const y1 = padTop + plotH - h1;
          const y2 = padTop + plotH - h2;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <rect
                  x={padLeft + idx * slotW + 2}
                  y={padTop}
                  width={slotW - 4}
                  height={plotH}
                  rx={6}
                  fill="#f4f3f1"
                />
              )}
              <rect x={x1} y={y1} width={singleBarW} height={h1} rx={4} fill={primaryColor} />
              <rect x={x2} y={y2} width={singleBarW} height={h2} rx={4} fill={secondaryColor} />
              <text
                x={x1 + singleBarW / 2}
                y={y1 - 5}
                textAnchor="middle"
                className="fill-[#07203F] text-[10px] font-semibold"
              >
                {item.primary}
              </text>
              <text
                x={x2 + singleBarW / 2}
                y={y2 - 5}
                textAnchor="middle"
                className="fill-[#4A5F81] text-[10px] font-semibold"
              >
                {item.secondary}
              </text>
              <text
                x={groupCenter}
                y={height - 12}
                textAnchor="middle"
                className="fill-[#44474e] text-[11px] font-medium"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
