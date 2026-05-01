import type {
  Room,
  Section,
  Subject,
  Faculty,
  TimeSlot,
  TimetableCell,
  TimetableEntry,
} from "./storage";

interface SubjectConfig {
  subject: Subject;
  faculty: Faculty[];
  classesPerWeek: number;
}

interface GenerateOptions {
  sections: Section[];
  subjectConfigs: SubjectConfig[];
  workingDays: string[];
  allRooms: Room[];
  allFaculty: Faculty[];
}

function parseTime(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function generateTimetable(
  options: GenerateOptions,
  allSlots: TimeSlot[]
): TimetableEntry[] {
  const { sections, subjectConfigs, workingDays, allRooms, allFaculty } = options;

  const classSlots = allSlots
    .filter((s) => s.slotType === "Class")
    .sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime));

  const results: TimetableEntry[] = [];

  for (const section of sections) {
    const sectionRoom = allRooms.find((r) => r.id === section.roomId);
    if (!sectionRoom) continue;

    const grid: Record<string, Record<string, TimetableCell | null>> = {};
    for (const day of workingDays) {
      grid[day] = {};
      for (const slot of classSlots) {
        grid[day][slot.id] = null;
      }
    }

    const facultySchedule: Record<string, Set<string>> = {};
    const roomSchedule: Record<string, Set<string>> = {};

    const getKey = (day: string, slotId: string) => `${day}__${slotId}`;

    const isFacultyFree = (facId: string, day: string, slotId: string) => {
      const key = getKey(day, slotId);
      return !(facultySchedule[facId]?.has(key));
    };

    const isRoomFree = (roomId: string, day: string, slotId: string) => {
      const key = getKey(day, slotId);
      return !(roomSchedule[roomId]?.has(key));
    };

    const markFaculty = (facId: string, day: string, slotId: string) => {
      const key = getKey(day, slotId);
      if (!facultySchedule[facId]) facultySchedule[facId] = new Set();
      facultySchedule[facId].add(key);
    };

    const markRoom = (roomId: string, day: string, slotId: string) => {
      const key = getKey(day, slotId);
      if (!roomSchedule[roomId]) roomSchedule[roomId] = new Set();
      roomSchedule[roomId].add(key);
    };

    const isCellFree = (day: string, slotId: string) =>
      grid[day][slotId] === null;

    for (const config of subjectConfigs) {
      const { subject, classesPerWeek } = config;

      const assignedFaculty = allFaculty.filter((f) =>
        subject.facultyIds.includes(f.id)
      );
      if (assignedFaculty.length === 0) continue;

      const isLab = subject.subjectType === "Lab";
      const isCoreLabRoom =
        subject.labType === "Core Lab";

      let roomToUse: Room | undefined;
      if (isLab && isCoreLabRoom) {
        const labRoomId = section.labRoomId;
        roomToUse = labRoomId
          ? allRooms.find((r) => r.id === labRoomId)
          : allRooms.find((r) => r.type === "Lab");
      } else if (isLab && subject.labType === "IPCC Lab") {
        roomToUse = sectionRoom.type === "Classroom" ? sectionRoom : allRooms.find((r) => r.type === "Classroom");
      } else {
        roomToUse = sectionRoom;
      }
      if (!roomToUse) continue;

      let scheduled = 0;
      const totalSlots = classSlots.length;
      const dayCount = workingDays.length;

      let attempts = 0;
      const maxAttempts = classesPerWeek * 50;

      while (scheduled < classesPerWeek && attempts < maxAttempts) {
        attempts++;

        const dayIndex = Math.floor(
          (scheduled / classesPerWeek) * dayCount + Math.random() * 2
        ) % dayCount;
        const day = workingDays[dayIndex];

        if (isLab) {
          for (let si = 0; si < totalSlots - 1; si++) {
            const slot1 = classSlots[si];
            const slot2 = classSlots[si + 1];

            const areCells = isCellFree(day, slot1.id) && isCellFree(day, slot2.id);
            const facFree = assignedFaculty.some(
              (f) =>
                isFacultyFree(f.id, day, slot1.id) &&
                isFacultyFree(f.id, day, slot2.id)
            );
            const roomFree =
              isRoomFree(roomToUse.id, day, slot1.id) &&
              isRoomFree(roomToUse.id, day, slot2.id);

            if (areCells && facFree && roomFree) {
              const fac = assignedFaculty.find(
                (f) =>
                  isFacultyFree(f.id, day, slot1.id) &&
                  isFacultyFree(f.id, day, slot2.id)
              )!;

              const cell1: TimetableCell = {
                subjectId: subject.id,
                subjectName: subject.name,
                subjectCode: subject.code,
                facultyId: fac.id,
                facultyName: fac.name,
                roomId: roomToUse.id,
                roomName: roomToUse.name,
                isLab: true,
                labSpan: false,
              };
              const cell2: TimetableCell = {
                ...cell1,
                labSpan: true,
              };

              grid[day][slot1.id] = cell1;
              grid[day][slot2.id] = cell2;
              markFaculty(fac.id, day, slot1.id);
              markFaculty(fac.id, day, slot2.id);
              markRoom(roomToUse.id, day, slot1.id);
              markRoom(roomToUse.id, day, slot2.id);
              scheduled++;
              break;
            }
          }
        } else {
          const slotIndex = Math.floor(Math.random() * totalSlots);
          const slot = classSlots[slotIndex];

          if (!isCellFree(day, slot.id)) continue;

          const facFree = assignedFaculty.some((f) =>
            isFacultyFree(f.id, day, slot.id)
          );
          const roomFree = isRoomFree(roomToUse.id, day, slot.id);

          if (facFree && roomFree) {
            const fac = assignedFaculty.find((f) =>
              isFacultyFree(f.id, day, slot.id)
            )!;

            grid[day][slot.id] = {
              subjectId: subject.id,
              subjectName: subject.name,
              subjectCode: subject.code,
              facultyId: fac.id,
              facultyName: fac.name,
              roomId: roomToUse.id,
              roomName: roomToUse.name,
              isLab: false,
            };

            markFaculty(fac.id, day, slot.id);
            markRoom(roomToUse.id, day, slot.id);
            scheduled++;
          }
        }
      }
    }

    results.push({
      sectionId: section.id,
      semester: section.semester,
      section: section.section,
      grid,
    });
  }

  return results;
}
