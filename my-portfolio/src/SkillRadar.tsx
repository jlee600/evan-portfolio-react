import { useState, type CSSProperties } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";

type RadarPoint = { name: string; score: number; group: string; examples: string };

export default function SkillRadar({ data, selected, onSelect }: {
  data: RadarPoint[]; selected: string; onSelect: (group: string) => void;
}) {
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const preview = data.find((point) => point.group === (hovered ?? focused ?? selected));

  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="64%" margin={{ top: 14, right: 42, bottom: 14, left: 42 }}>
          <PolarGrid stroke="var(--chart-grid)" radialLines={false} />
          <PolarAngleAxis dataKey="name" tickLine={false} tick={({ x, y, cy, textAnchor, payload }) => {
            const point = data.find((item) => item.name === payload.value);
            if (!point) return <g />;
            const activate = () => onSelect(point.group);
            return (
              <text x={x} y={textAnchor === "middle" ? y + Math.sign(y - cy) * 5.5 : y} textAnchor={textAnchor}
                dominantBaseline="central" className="radar-axis" data-hovered={hovered === point.group || undefined} role="button" tabIndex={0}
                aria-label={`${point.name}, ${point.score}%`} aria-pressed={selected === point.group} aria-controls="skill-output"
                onPointerEnter={() => setHovered(point.group)} onPointerLeave={() => setHovered(undefined)}
                onFocus={() => setFocused(point.group)} onBlur={() => setFocused(undefined)}
                onClick={activate}
                onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(); } }}>
                {point.name}
              </text>
            );
          }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="score" stroke="var(--accent)" strokeWidth={2} fill="var(--accent)" fillOpacity={0.16} isAnimationActive={false}
            dot={({ cx, cy, index }) => {
              const point = data[index];
              return (
                <g key={point.name} onPointerEnter={() => setHovered(point.group)} onPointerLeave={() => setHovered(undefined)}
                  onClick={() => onSelect(point.group)} className="radar-point">
                  <circle cx={cx} cy={cy} r={13} fill="transparent" />
                  <circle cx={cx} cy={cy} r={4} className="recharts-radar-dot radar-mark"
                    data-active={selected === point.group || undefined} data-hovered={hovered === point.group || undefined} />
                </g>
              );
            }} />
        </RadarChart>
      </ResponsiveContainer>
      {preview && (
        <div className="radar-readout" key={preview.group} aria-hidden="true">
          <span className="radar-readout-line" style={{ "--type-steps": preview.name.length } as CSSProperties}>
            <span>&gt;</span> {preview.name}
          </span>
          <span className="radar-readout-score">{preview.score}%</span>
          <span className="radar-readout-tools">{preview.examples}</span>
        </div>
      )}
    </>
  );
}
