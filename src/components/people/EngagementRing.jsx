export default function EngagementRing({ score, size = 80 }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let color = "#ef4444"; // red
  if (score >= 70) color = "#22c55e";
  else if (score >= 40) color = "#3b82f6";
  else if (score >= 15) color = "#f59e0b";
  else if (score > 0) color = "#f97316";

  let label = "Dormido";
  if (score >= 70) label = "Muy Activo";
  else if (score >= 40) label = "Activo";
  else if (score >= 15) label = "Moderado";
  else if (score > 0) label = "Bajo";

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth="5" fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="font-sans text-[20px] font-black text-white">{score}</span>
      </div>
      <span className="font-sans text-[9px] font-bold uppercase tracking-wider" style={{ color }}>{label}</span>
    </div>
  );
}