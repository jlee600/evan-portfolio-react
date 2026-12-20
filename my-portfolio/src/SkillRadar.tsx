import { useState, type CSSProperties } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";

type RadarPoint = { name: string; score: number; examples: string; group: string };

export default function SkillRadar({ data, onSelect }: { data: RadarPoint[]; onSelect: (group: string) => void }) {
  const [hovered, setHovered] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [tapped, setTapped] = useState<string>();
  const active = hovered ?? focused ?? tapped;
  const selected = data.find((point) => point.name === active);

  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="64%" margin={{ top: 14, right: 42, bottom: 14, left: 42 }}>
          <PolarGrid stroke="var(--chart-grid)" radialLines={false} />
          <PolarAngleAxis dataKey="name" tickLine={false} tick={({ x, y, cy, textAnchor, payload }) => {
            const point = data.find((item) => item.name === payload.value);
            if (!point) return <g />;
            const activate = () => { setTapped(point.name); setHovered(undefined); onSelect(point.group); };
            return (
              <text x={x} y={textAnchor === "middle" ? y + Math.sign(y - cy) * 5.5 : y} textAnchor={textAnchor}
                dominantBaseline="central" className="radar-axis" data-active={active === point.name || undefined} role="button" tabIndex={0}
                aria-label={`${point.name}: ${point.examples}. Go to ${point.group} skills.`}
                onPointerEnter={() => setHovered(point.name)} onPointerLeave={() => setHovered(undefined)}
                onFocus={() => setFocused(point.name)} onBlur={() => setFocused(undefined)} onClick={activate}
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
                <g key={point.name} onPointerEnter={() => setHovered(point.name)} onPointerLeave={() => setHovered(undefined)}
                  onClick={() => { setTapped(point.name); setHovered(undefined); }} className="radar-point">
                  <circle cx={cx} cy={cy} r={13} fill="transparent" />
                  <circle cx={cx} cy={cy} r={4} className="recharts-radar-dot radar-mark" data-active={active === point.name || undefined} />
                </g>
              );
            }} />
        </RadarChart>
      </ResponsiveContainer>
      {selected && (
        <div className="radar-readout" aria-live="polite">
          <span className="radar-readout-prompt" aria-hidden="true">&gt;</span>
          <span className="radar-readout-name" key={selected.name} style={{ "--type-steps": selected.name.length } as CSSProperties}>{selected.name}</span>
          <span className="radar-readout-tools">{selected.examples}</span>
        </div>
      )}
    </>
  );
}
