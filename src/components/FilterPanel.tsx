import { institutionDepartments } from "@/lib/dashboard-data";

interface FilterPanelProps {
  institution: string;
  department: string;
  onInstitutionChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
}

export function FilterPanel({
  institution,
  department,
  onInstitutionChange,
  onDepartmentChange,
}: FilterPanelProps) {
  const institutions = ["all", "E&T", "S&H", "Dental"] as const;
  const departments =
    institution === "all"
      ? Object.values(institutionDepartments).flat()
      : institutionDepartments[institution as keyof typeof institutionDepartments] || [];

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-micro border border-border-subtle bg-cyber-surface/40 p-3">
      <span className="font-tech text-[10px] uppercase tracking-[0.18em] text-text-muted">Filters</span>
      <div className="flex flex-wrap gap-2">
        {institutions.map((inst) => (
          <button
            key={inst}
            onClick={() => {
              onInstitutionChange(inst);
              if (inst !== "all") {
                const depts = institutionDepartments[inst];
                onDepartmentChange(depts[0]);
              } else {
                onDepartmentChange("all");
              }
            }}
            className={`rounded-micro px-3 py-2 font-tech text-[10px] uppercase tracking-[0.14em] transition-all ${
              institution === inst
                ? "border border-neon-cyan bg-neon-cyan/10 text-neon-cyan"
                : "border border-border-subtle text-text-muted hover:border-neon-cyan/50 hover:text-neon-cyan"
            }`}
          >
            {inst === "all" ? "All" : inst}
          </button>
        ))}
      </div>
      <select
        value={department}
        onChange={(e) => onDepartmentChange(e.target.value)}
        className="min-w-[180px] rounded-micro border border-border-subtle bg-cyber-bg px-3 py-2 font-tech text-[10px] uppercase tracking-[0.14em] text-text-primary outline-none transition-all focus:border-neon-cyan"
      >
        <option value="all" className="bg-cyber-bg">All Departments</option>
        {Array.from(new Set(departments)).map((dept) => (
          <option key={dept} value={dept} className="bg-cyber-bg">
            {dept}
          </option>
        ))}
      </select>
      <button
        onClick={() => {
          onInstitutionChange("all");
          onDepartmentChange("all");
        }}
        className="rounded-micro border border-neon-cyan px-3 py-2 font-tech text-[10px] uppercase tracking-[0.14em] text-neon-cyan transition-all hover:bg-neon-cyan hover:text-cyber-bg"
      >
        Reset
      </button>
    </div>
  );
}

