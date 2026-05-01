import type { Room, Section, Subject, Faculty, TimeSlot, TimetableEntry } from "./storage";

const BASE = "/api";

async function req<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed: ${res.status}`);
  }
  return data as T;
}

export const api = {
  rooms: {
    list: () => req<Room[]>("GET", "/rooms"),
    create: (body: Omit<Room, "id">) => req<Room>("POST", "/rooms", body),
    update: (id: string, body: Omit<Room, "id">) =>
      req<Room>("PUT", `/rooms/${id}`, body),
    remove: (id: string) => req<{ ok: boolean }>("DELETE", `/rooms/${id}`),
  },

  sections: {
    list: () => req<Section[]>("GET", "/sections"),
    create: (body: { semester: string; section: string; roomId: string }) =>
      req<Section>("POST", "/sections", body),
    update: (id: string, body: { labRoomId?: string | null }) =>
      req<Section>("PUT", `/sections/${id}`, body),
    remove: (id: string) => req<{ ok: boolean }>("DELETE", `/sections/${id}`),
  },

  subjects: {
    list: () => req<Subject[]>("GET", "/subjects"),
    create: (body: { code: string; name: string; semester: string; isLab: boolean; labType?: string; sessionsPerWeek: number }) =>
      req<Subject>("POST", "/subjects", body),
    update: (id: string, body: { code: string; name: string; semester: string; isLab: boolean; labType?: string; sessionsPerWeek: number }) =>
      req<Subject>("PUT", `/subjects/${id}`, body),
    remove: (id: string) => req<{ ok: boolean }>("DELETE", `/subjects/${id}`),
    assignFaculty: (subjectId: string, facultyId: string) =>
      req<Subject>("POST", `/subjects/${subjectId}/faculty`, { facultyId }),
    removeFaculty: (subjectId: string, facultyId: string) =>
      req<Subject>("DELETE", `/subjects/${subjectId}/faculty/${facultyId}`),
  },

  faculty: {
    list: () => req<Faculty[]>("GET", "/faculty"),
    create: (body: Omit<Faculty, "id" | "subjectIds">) =>
      req<Faculty>("POST", "/faculty", body),
    update: (id: string, body: Omit<Faculty, "id" | "subjectIds">) =>
      req<Faculty>("PUT", `/faculty/${id}`, body),
    remove: (id: string) => req<{ ok: boolean }>("DELETE", `/faculty/${id}`),
    assignSubject: (facultyId: string, subjectId: string) =>
      req<Faculty>("POST", `/faculty/${facultyId}/subjects`, { subjectId }),
    removeSubject: (facultyId: string, subjectId: string) =>
      req<Faculty>("DELETE", `/faculty/${facultyId}/subjects/${subjectId}`),
  },

  timeslots: {
    list: () => req<TimeSlot[]>("GET", "/timeslots"),
    create: (body: Omit<TimeSlot, "id">) =>
      req<TimeSlot>("POST", "/timeslots", body),
    remove: (id: string) => req<{ ok: boolean }>("DELETE", `/timeslots/${id}`),
  },

  timetables: {
    list: () => req<TimetableEntry[]>("GET", "/timetables"),
    save: (entries: TimetableEntry[]) =>
      req<TimetableEntry[]>("POST", "/timetables", entries),
  },
};
