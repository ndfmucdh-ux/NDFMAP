import { Shield, BookOpen, Users, Award } from "lucide-react";

const ITEMS = [
  { icon: Shield, label: "Red Apostólica UCDH" },
  { icon: BookOpen, label: "6 Cursos Activos" },
  { icon: Users, label: "92+ Estudiantes" },
  { icon: Award, label: "Certificación Digital" },
];

export default function UniversityTrustBar() {
  return (
    <div className="bg-gray-50 border-y border-gray-100 py-4 px-4">
      <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-10 flex-wrap">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <span key={i} className="flex items-center gap-2 text-[13px] font-semibold text-gray-500">
              <Icon size={15} className="text-[#023E87]" /> {item.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}