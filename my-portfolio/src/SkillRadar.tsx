import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type RadarPoint = { name: string; score: number; examples: string };

export default function SkillRadar({ data }: { data: RadarPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={264}>
      <RadarChart data={data} outerRadius="64%" margin={{ top: 18, right: 42, bottom: 26, left: 42 }}>
        <PolarGrid stroke="var(--chart-grid)" radialLines={false} />
        <PolarAngleAxis dataKey="name" tickLine={false} tick={({ x, y, cy, textAnchor, payload }) => (
          <text x={x} y={textAnchor === "middle" ? y + Math.sign(y - cy) * 5.5 : y} textAnchor={textAnchor}
            dominantBaseline="central" fill="var(--muted)" fontSize={12}>{payload.value}</text>
        )} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          dataKey="score"
          stroke="var(--accent)"
          strokeWidth={2}
          fill="var(--accent)"
          fillOpacity={0.16}
          dot={{ r: 4, fill: "var(--accent)", strokeWidth: 0 }}
          activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--bg)", strokeWidth: 2 }}
          isAnimationActive={false}
        />
        <Tooltip
          cursor={false}
          isAnimationActive={false}
          position={{ x: 8, y: 218 }}
          content={({ active, payload }) => {
            const point = payload?.[0]?.payload as RadarPoint | undefined;
            return active && point ? (
              <div className="radar-readout">
                <span><span aria-hidden="true">&gt; </span>{point.name}</span>
                <div>{point.examples}</div>
              </div>
            ) : null;
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
