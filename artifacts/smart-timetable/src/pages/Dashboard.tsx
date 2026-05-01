import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { DoorOpen, Users, BookOpen, UserCheck, Clock, TrendingUp } from "lucide-react";

interface Stats {
  rooms: number;
  sections: number;
  subjects: number;
  faculty: number;
  timeslots: number;
  timetables: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    rooms: 0, sections: 0, subjects: 0, faculty: 0, timeslots: 0, timetables: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.rooms.list(),
      api.sections.list(),
      api.subjects.list(),
      api.faculty.list(),
      api.timeslots.list(),
      api.timetables.list(),
    ]).then(([rooms, sections, subjects, faculty, timeslots, timetables]) => {
      setStats({
        rooms: rooms.length,
        sections: sections.length,
        subjects: subjects.length,
        faculty: faculty.length,
        timeslots: timeslots.length,
        timetables: timetables.length,
      });
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Rooms", value: stats.rooms, icon: DoorOpen, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
    { label: "Sections", value: stats.sections, icon: Users, color: "bg-green-500/10 text-green-600 dark:text-green-400" },
    { label: "Subjects", value: stats.subjects, icon: BookOpen, color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
    { label: "Faculty", value: stats.faculty, icon: UserCheck, color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
    { label: "Time Slots", value: stats.timeslots, icon: Clock, color: "bg-pink-500/10 text-pink-600 dark:text-pink-400" },
    { label: "Timetables Generated", value: stats.timetables, icon: TrendingUp, color: "bg-teal-500/10 text-teal-600 dark:text-teal-400" },
  ];

  const readinessChecks = [
    { label: "Rooms configured", ok: stats.rooms > 0 },
    { label: "Sections defined", ok: stats.sections > 0 },
    { label: "Subjects added", ok: stats.subjects > 0 },
    { label: "Faculty added", ok: stats.faculty > 0 },
    { label: "Time slots defined", ok: stats.timeslots > 0 },
  ];
  const allReady = readinessChecks.every((c) => c.ok);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of your timetable configuration</p>
      </div>

      {!loading && (
        <div className={`rounded-xl border p-4 mb-6 ${allReady ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" : "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800"}`}>
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-2 h-2 rounded-full ${allReady ? "bg-green-500" : "bg-amber-500"}`} />
            <span className={`font-semibold text-sm ${allReady ? "text-green-700 dark:text-green-400" : "text-amber-700 dark:text-amber-400"}`}>
              {allReady ? "Ready to generate timetable" : "Setup in progress"}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {readinessChecks.map((check) => (
              <div key={check.label} className="flex items-center gap-1.5 text-xs">
                <span className={check.ok ? "text-green-600 dark:text-green-400" : "text-muted-foreground/50"}>
                  {check.ok ? "✓" : "○"}
                </span>
                <span className={check.ok ? "text-foreground" : "text-muted-foreground/70"}>{check.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-card border border-card-border rounded-xl p-4 shadow-sm">
              <div className={`inline-flex p-2.5 rounded-lg mb-3 ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-2xl font-bold text-foreground">{loading ? "—" : card.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{card.label}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
        <h2 className="font-semibold text-foreground mb-3">Quick Start Guide</h2>
        <ol className="space-y-2 text-sm text-muted-foreground">
          {[
            "Add rooms (classrooms and labs) under the Rooms page",
            "Define sections with their semester and classroom assignments",
            "Add subjects with codes, names, and sessions per week",
            "Add faculty members and assign their subjects",
            "Set up daily time slots (class periods and breaks)",
            "Generate conflict-free timetables from the Generate page",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="shrink-0 w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs flex items-center justify-center font-semibold mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
