import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { DoorOpen, Users, BookOpen, UserCheck, Clock, TrendingUp } from "lucide-react";

interface Stats {
  rooms: number;
  sections: number;
  subjects: number;
  faculty: number;
  timeSlots: number;
}

const statCards = [
  {
    label: "Total Rooms",
    key: "rooms" as keyof Stats,
    icon: DoorOpen,
    color: "from-blue-500 to-blue-600",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    text: "text-blue-600 dark:text-blue-400",
  },
  {
    label: "Total Sections",
    key: "sections" as keyof Stats,
    icon: Users,
    color: "from-purple-500 to-purple-600",
    bg: "bg-purple-50 dark:bg-purple-950/30",
    text: "text-purple-600 dark:text-purple-400",
  },
  {
    label: "Total Subjects",
    key: "subjects" as keyof Stats,
    icon: BookOpen,
    color: "from-emerald-500 to-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  {
    label: "Total Faculty",
    key: "faculty" as keyof Stats,
    icon: UserCheck,
    color: "from-orange-500 to-orange-600",
    bg: "bg-orange-50 dark:bg-orange-950/30",
    text: "text-orange-600 dark:text-orange-400",
  },
  {
    label: "Time Slots",
    key: "timeSlots" as keyof Stats,
    icon: Clock,
    color: "from-rose-500 to-rose-600",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    text: "text-rose-600 dark:text-rose-400",
  },
];

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    rooms: 0,
    sections: 0,
    subjects: 0,
    faculty: 0,
    timeSlots: 0,
  });

  useEffect(() => {
    setStats({
      rooms: storage.getRooms().length,
      sections: storage.getSections().length,
      subjects: storage.getSubjects().length,
      faculty: storage.getFaculty().length,
      timeSlots: storage.getTimeSlots().length,
    });
  }, []);

  const readyToGenerate =
    stats.rooms > 0 &&
    stats.sections > 0 &&
    stats.subjects > 0 &&
    stats.faculty > 0 &&
    stats.timeSlots > 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your timetable configuration
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {statCards.map(({ label, key, icon: Icon, bg, text }) => (
          <div
            key={key}
            className="bg-card border border-card-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
            data-testid={`stat-card-${key}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${text}`} />
              </div>
              <TrendingUp className="w-4 h-4 text-muted-foreground/40" />
            </div>
            <p className="text-3xl font-bold text-foreground" data-testid={`stat-value-${key}`}>
              {stats[key]}
            </p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-foreground mb-4">
            System Status
          </h2>
          <ul className="space-y-3">
            {[
              { label: "Rooms configured", done: stats.rooms > 0 },
              { label: "Sections created", done: stats.sections > 0 },
              { label: "Subjects added", done: stats.subjects > 0 },
              { label: "Faculty registered", done: stats.faculty > 0 },
              { label: "Time slots defined", done: stats.timeSlots > 0 },
            ].map(({ label, done }) => (
              <li key={label} className="flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    done
                      ? "bg-emerald-100 dark:bg-emerald-900/30"
                      : "bg-muted"
                  }`}
                >
                  {done ? (
                    <svg className="w-3 h-3 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                  )}
                </div>
                <span className={`text-sm ${done ? "text-foreground" : "text-muted-foreground"}`}>
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-foreground mb-4">
            Quick Start Guide
          </h2>
          <ol className="space-y-2.5">
            {[
              { step: "1", label: "Add rooms", sub: "Define classrooms and labs" },
              { step: "2", label: "Create sections", sub: "Assign rooms to sections" },
              { step: "3", label: "Add subjects", sub: "Define class and lab subjects" },
              { step: "4", label: "Register faculty", sub: "Assign subjects to faculty" },
              { step: "5", label: "Set time slots", sub: "Define class periods and breaks" },
              { step: "6", label: "Generate timetable", sub: "Create conflict-free schedules" },
            ].map(({ step, label, sub }) => (
              <li key={step} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {step}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
              </li>
            ))}
          </ol>

          {readyToGenerate && (
            <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                Ready to generate timetables!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
