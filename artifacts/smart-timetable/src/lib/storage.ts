export interface Room {
  id: string;
  name: string;
  type: "Classroom" | "Lab";
}

export interface Section {
  id: string;
  semester: string;
  section: string;
  roomId: string;
  labRoomId?: string;
  roomName?: string;
  labRoomName?: string;
}

export interface Subject {
  id: string;
  semester: string;
  code: string;
  name: string;
  subjectType: "Class" | "Lab";
  labType?: "Core Lab" | "IPCC Lab";
  sessionsPerWeek: number;
  facultyIds: string[];
  /** Convenience alias for subjectType === "Lab" */
  isLab: boolean;
}

export interface Faculty {
  id: string;
  facultyId: string;
  name: string;
  subjectIds: string[];
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  slotType: "Class" | "Break" | "Lunch";
}

export interface TimetableCell {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  facultyId: string;
  facultyName: string;
  roomId: string;
  roomName: string;
  isLab: boolean;
  labSpan?: boolean;
}

export interface TimetableEntry {
  sectionId: string;
  semester: string;
  section: string;
  grid: Record<string, Record<string, TimetableCell | null>>;
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getRooms: (): Room[] => loadFromStorage<Room[]>("rooms", []),
  saveRooms: (rooms: Room[]) => saveToStorage("rooms", rooms),

  getSections: (): Section[] => loadFromStorage<Section[]>("sections", []),
  saveSections: (sections: Section[]) => saveToStorage("sections", sections),

  getSubjects: (): Subject[] => loadFromStorage<Subject[]>("subjects", []),
  saveSubjects: (subjects: Subject[]) => saveToStorage("subjects", subjects),

  getFaculty: (): Faculty[] => loadFromStorage<Faculty[]>("faculty", []),
  saveFaculty: (faculty: Faculty[]) => saveToStorage("faculty", faculty),

  getTimeSlots: (): TimeSlot[] => loadFromStorage<TimeSlot[]>("timeslots", []),
  saveTimeSlots: (slots: TimeSlot[]) => saveToStorage("timeslots", slots),

  getTimetables: (): TimetableEntry[] =>
    loadFromStorage<TimetableEntry[]>("timetable", []),
  saveTimetables: (entries: TimetableEntry[]) =>
    saveToStorage("timetable", entries),
};

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
