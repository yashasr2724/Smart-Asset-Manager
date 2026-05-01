import { useState, useEffect } from "react";
import {
  storage,
  type Section,
  type Subject,
  type Faculty,
  type TimeSlot,
  type Room,
  type TimetableEntry,
} from "@/lib/storage";
import { generateTimetable } from "@/lib/timetable-generator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, AlertCircle, RefreshCw } from "lucide-react";

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];
const DAYS_MON_FRI = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const DAYS_MON_SAT = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function formatTime(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${period}`;
}

function typeLabel(subj: Subject): { label: string; color: string } {
  if (subj.subjectType === "Class") return { label: "Theory", color: "secondary" };
  if (subj.labType === "Core Lab") return { label: "Core", color: "default" };
  return { label: "IPCC", color: "destructive" };
}

export function Generate() {
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [allSlots, setAllSlots] = useState<TimeSlot[]>([]);

  const [selectedSemester, setSelectedSemester] = useState("1");
  const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>([]);
  const [workingDays, setWorkingDays] = useState<"Mon-Fri" | "Mon-Sat">("Mon-Fri");
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({});
  const [generatedTimetables, setGeneratedTimetables] = useState<TimetableEntry[]>([]);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setSections(storage.getSections());
    setSubjects(storage.getSubjects());
    setFaculty(storage.getFaculty());
    setRooms(storage.getRooms());
    const slots = storage
      .getTimeSlots()
      .sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime));
    setAllSlots(slots);
    setGeneratedTimetables(storage.getTimetables());
  }, []);

  const semesterSections = sections.filter((s) => s.semester === selectedSemester);
  const semesterSubjects = subjects.filter((s) => s.semester === selectedSemester);
  const classSlots = allSlots.filter((s) => s.slotType === "Class");

  const toggleSection = (id: string) => {
    setSelectedSectionIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    setError("");
    if (selectedSectionIds.length === 0) {
      setError("Please select at least one section.");
      return;
    }
    if (classSlots.length === 0) {
      setError("No class time slots defined. Add time slots first.");
      return;
    }
    if (semesterSubjects.length === 0) {
      setError("No subjects for this semester.");
      return;
    }

    setGenerating(true);
    const days = workingDays === "Mon-Fri" ? DAYS_MON_FRI : DAYS_MON_SAT;
    const selectedSections = sections.filter((s) => selectedSectionIds.includes(s.id));

    const subjectConfigs = semesterSubjects
      .filter((subj) => (subjectCounts[subj.id] ?? 0) > 0)
      .map((subj) => ({
        subject: subj,
        faculty: faculty.filter((f) => subj.facultyIds.includes(f.id)),
        classesPerWeek: subjectCounts[subj.id] ?? 1,
      }));

    if (subjectConfigs.length === 0) {
      setError("Set at least 1 session per week for at least one subject.");
      setGenerating(false);
      return;
    }

    try {
      const results = generateTimetable(
        {
          sections: selectedSections,
          subjectConfigs,
          workingDays: days,
          allRooms: rooms,
          allFaculty: faculty,
        },
        allSlots
      );

      const existingTimetables = storage
        .getTimetables()
        .filter((t) => !selectedSectionIds.includes(t.sectionId));
      const merged = [...existingTimetables, ...results];
      storage.saveTimetables(merged);
      setGeneratedTimetables(merged);
    } catch {
      setError("Timetable generation failed. Check your configuration.");
    } finally {
      setGenerating(false);
    }
  };

  const selectedTimetables = generatedTimetables.filter((t) =>
    selectedSectionIds.includes(t.sectionId)
  );

  const days = workingDays === "Mon-Fri" ? DAYS_MON_FRI : DAYS_MON_SAT;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Generate Timetable</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Labs occupy 2 consecutive slots with 2 faculty. Core labs → lab rooms, IPCC labs → classrooms.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── LEFT PANEL ─── */}
        <div className="lg:col-span-1 space-y-0">
          <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Configuration</h2>
            </div>

            <div className="px-5 py-4 space-y-5 border-b border-border">
              {/* Semester */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Semester</Label>
                <Select
                  value={selectedSemester}
                  onValueChange={(v) => {
                    setSelectedSemester(v);
                    setSelectedSectionIds([]);
                    setSubjectCounts({});
                  }}
                >
                  <SelectTrigger data-testid="select-gen-semester">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEMESTERS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sections toggle pills */}
              <div className="space-y-1.5">
                {semesterSections.length === 0 ? (
                  <p className="text-xs text-muted-foreground p-2 bg-muted rounded-lg">
                    No sections for Semester {selectedSemester}.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {semesterSections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => toggleSection(sec.id)}
                        className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-all ${
                          selectedSectionIds.includes(sec.id)
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border text-foreground hover:border-primary/50"
                        }`}
                        data-testid={`pill-section-${sec.id}`}
                      >
                        Section {sec.section}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Working Days */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Working Days</Label>
                <Select
                  value={workingDays}
                  onValueChange={(v) => setWorkingDays(v as typeof workingDays)}
                >
                  <SelectTrigger data-testid="select-days">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mon-Fri">5 Days (Mon–Fri)</SelectItem>
                    <SelectItem value="Mon-Sat">6 Days (Mon–Sat)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Sessions per week */}
            {semesterSubjects.length > 0 && (
              <div className="px-5 py-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Sessions Per Week (per section)
                </p>
                <div className="space-y-3">
                  {semesterSubjects.map((subj) => {
                    const assignedFac = faculty.filter((f) =>
                      subj.facultyIds.includes(f.id)
                    );
                    const { label, color } = typeLabel(subj);
                    return (
                      <div
                        key={subj.id}
                        className="flex items-start justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-foreground">
                              {subj.code}
                            </span>
                            <Badge
                              variant={color as "default" | "secondary" | "destructive" | "outline"}
                              className="text-[10px] px-1.5 py-0 h-4"
                            >
                              {label}
                            </Badge>
                          </div>
                          {assignedFac.length > 0 ? (
                            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                              {assignedFac.map((f) => f.name).join(" / ")}
                            </p>
                          ) : (
                            <p className="text-[11px] text-orange-500 mt-0.5">No faculty</p>
                          )}
                        </div>
                        <Input
                          type="number"
                          min={0}
                          max={6}
                          className="w-12 h-7 text-xs text-center px-1 flex-shrink-0"
                          value={subjectCounts[subj.id] !== undefined ? subjectCounts[subj.id] : ""}
                          placeholder="0"
                          onChange={(e) =>
                            setSubjectCounts((prev) => ({
                              ...prev,
                              [subj.id]: Math.max(
                                0,
                                Math.min(6, parseInt(e.target.value) || 0)
                              ),
                            }))
                          }
                          data-testid={`input-sessions-${subj.id}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {error && (
              <div className="mx-5 mb-4 flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <div className="px-5 pb-5">
              <Button
                className="w-full gap-2"
                onClick={handleGenerate}
                disabled={generating}
                data-testid="button-generate"
              >
                {generating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <CalendarDays className="w-4 h-4" />
                )}
                Generate for {selectedSectionIds.length} Section
                {selectedSectionIds.length !== 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT PANEL ─── */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Generated Timetables</h2>
            </div>

            {selectedTimetables.length === 0 ? (
              <div className="p-16 text-center flex flex-col items-center gap-3">
                <CalendarDays className="w-12 h-12 text-muted-foreground/20" />
                <p className="text-muted-foreground font-medium">No timetable generated yet</p>
                <p className="text-sm text-muted-foreground/70">
                  Select a semester and click Generate.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {selectedTimetables.map((timetable) => (
                  <TimetableView
                    key={timetable.sectionId}
                    timetable={timetable}
                    classSlots={classSlots}
                    allSlots={allSlots}
                    days={days}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimetableView({
  timetable,
  classSlots,
  allSlots,
  days,
}: {
  timetable: TimetableEntry;
  classSlots: TimeSlot[];
  allSlots: TimeSlot[];
  days: string[];
}) {
  const allDisplaySlots = [...allSlots].sort(
    (a, b) => parseTime(a.startTime) - parseTime(b.startTime)
  );
  const breakSlots = allSlots.filter((s) => s.slotType === "Break");

  return (
    <div>
      <div className="px-5 py-3 bg-muted/20 border-b border-border">
        <h3 className="font-semibold text-sm text-foreground">
          Semester {timetable.semester} — Section {timetable.section}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {classSlots.length} class periods · {breakSlots.length} breaks
        </p>
      </div>
      <div className="overflow-x-auto">
        <table
          className="w-full text-xs border-collapse"
          data-testid={`timetable-${timetable.sectionId}`}
        >
          <thead>
            <tr className="bg-muted/40">
              <th className="px-3 py-2.5 text-left font-semibold text-muted-foreground border-b border-border sticky left-0 bg-muted/40 min-w-[70px] z-10">
                Day
              </th>
              {allDisplaySlots.map((slot) => (
                <th
                  key={slot.id}
                  className={`px-2 py-2.5 font-semibold text-muted-foreground border-b border-border text-center min-w-[90px] ${
                    slot.slotType === "Break"
                      ? "bg-orange-50/70 dark:bg-orange-900/10"
                      : ""
                  }`}
                >
                  <div className="text-xs">{formatTime(slot.startTime)}</div>
                  <div className="font-normal text-muted-foreground/60 text-[10px]">
                    {slot.slotType === "Break" ? "Break" : formatTime(slot.endTime)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day, dayIdx) => (
              <tr
                key={day}
                className={dayIdx % 2 === 0 ? "bg-background" : "bg-muted/10"}
              >
                <td className="px-3 py-2 font-semibold text-xs text-foreground border-r border-border sticky left-0 bg-inherit z-10">
                  {day.slice(0, 3)}
                </td>
                {allDisplaySlots.map((slot) => {
                  if (slot.slotType === "Break") {
                    return (
                      <td
                        key={slot.id}
                        className="px-2 py-2 text-center border-r border-border last:border-r-0 bg-orange-50/50 dark:bg-orange-900/10"
                      >
                        <span className="text-orange-400 dark:text-orange-500 font-medium">
                          —
                        </span>
                      </td>
                    );
                  }

                  const cell = timetable.grid[day]?.[slot.id];
                  if (!cell) {
                    return (
                      <td
                        key={slot.id}
                        className="px-2 py-2 border-r border-border last:border-r-0"
                      />
                    );
                  }

                  if (cell.labSpan) return null;

                  const isLab = cell.isLab;
                  const slotIdx = allDisplaySlots.findIndex((s) => s.id === slot.id);
                  const nextSlot = allDisplaySlots[slotIdx + 1];
                  const colspan =
                    isLab && nextSlot && nextSlot.slotType === "Class" ? 2 : 1;

                  return (
                    <td
                      key={slot.id}
                      colSpan={colspan}
                      className={`px-2 py-1.5 border-r border-border last:border-r-0 align-top ${
                        isLab
                          ? "bg-blue-50 dark:bg-blue-950/20"
                          : "bg-emerald-50/60 dark:bg-emerald-950/10"
                      }`}
                      data-testid={`cell-${timetable.sectionId}-${day}-${slot.id}`}
                    >
                      <div className="space-y-0.5">
                        <p
                          className={`font-bold leading-tight ${
                            isLab
                              ? "text-blue-700 dark:text-blue-400"
                              : "text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {cell.subjectCode}
                        </p>
                        <p className="text-foreground/80 leading-tight text-[11px]">
                          {cell.subjectName.length > 16
                            ? cell.subjectName.slice(0, 14) + "…"
                            : cell.subjectName}
                        </p>
                        <p className="text-muted-foreground leading-tight text-[10px]">
                          {cell.facultyName}
                        </p>
                        <p className="text-muted-foreground/70 leading-tight text-[10px]">
                          {cell.roomName}
                        </p>
                        {isLab && (
                          <span className="inline-block text-[9px] px-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded">
                            Lab
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
