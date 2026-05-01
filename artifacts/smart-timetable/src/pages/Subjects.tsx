import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { Subject, Faculty } from "@/lib/storage";
import { Trash2, Plus, BookOpen, X } from "lucide-react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];
const LAB_TYPES = ["Core Lab", "IPCC Lab"] as const;

type AddForm = {
  code: string;
  name: string;
  semester: string;
  isLab: boolean;
  labType: "Core Lab" | "IPCC Lab" | "";
  sessionsPerWeek: string;
};

function SubjectFormFields({
  f,
  setF,
}: {
  f: AddForm;
  setF: React.Dispatch<React.SetStateAction<AddForm>>;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label className="text-xs">Subject Code *</Label>
        <Input placeholder="CS101" value={f.code} onChange={(e) => setF((x) => ({ ...x, code: e.target.value }))} className="h-8 text-sm" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Subject Name *</Label>
        <Input placeholder="Data Structures" value={f.name} onChange={(e) => setF((x) => ({ ...x, name: e.target.value }))} className="h-8 text-sm" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Semester</Label>
        <Select value={f.semester} onValueChange={(v) => setF((x) => ({ ...x, semester: v }))}>
          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-56 overflow-y-auto">
            {SEMESTERS.map((s) => <SelectItem key={s} value={s}>Semester {s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Sessions / Week</Label>
        <Input type="number" min={1} max={10} value={f.sessionsPerWeek} onChange={(e) => setF((x) => ({ ...x, sessionsPerWeek: e.target.value }))} className="h-8 text-sm" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Lab Subject?</Label>
        <Select value={f.isLab ? "yes" : "no"} onValueChange={(v) => setF((x) => ({ ...x, isLab: v === "yes", labType: v === "yes" ? x.labType : "" }))}>
          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="no">No (Lecture)</SelectItem>
            <SelectItem value="yes">Yes (Lab)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {f.isLab && (
        <div className="space-y-1.5">
          <Label className="text-xs">Lab Type</Label>
          <Select value={f.labType} onValueChange={(v) => setF((x) => ({ ...x, labType: v as "Core Lab" | "IPCC Lab" }))}>
            <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Select..." /></SelectTrigger>
            <SelectContent>
              {LAB_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

export function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const blank: AddForm = { code: "", name: "", semester: "1", isLab: false, labType: "", sessionsPerWeek: "4" };
  const [form, setForm] = useState<AddForm>(blank);
  const [editForm, setEditForm] = useState<AddForm>(blank);

  useEffect(() => {
    Promise.all([api.subjects.list(), api.faculty.list()])
      .then(([s, f]) => { setSubjects(s); setFaculties(f); })
      .finally(() => setLoading(false));
  }, []);

  const handleAddSubmit = async () => {
    if (!form.code.trim() || !form.name.trim()) { setError("Code and name are required."); return; }
    try {
      const newSubj = await api.subjects.create({
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        semester: form.semester,
        isLab: form.isLab,
        labType: form.isLab && form.labType ? form.labType : undefined,
        sessionsPerWeek: parseInt(form.sessionsPerWeek) || 4,
      });
      setSubjects((prev) => [...prev, newSubj]);
      setForm(blank);
      setShowAdd(false);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to add subject");
    }
  };

  const startEdit = (subj: Subject) => {
    setEditId(subj.id);
    setEditForm({
      code: subj.code,
      name: subj.name,
      semester: subj.semester,
      isLab: subj.isLab,
      labType: (subj.labType as "Core Lab" | "IPCC Lab" | "") ?? "",
      sessionsPerWeek: String(subj.sessionsPerWeek),
    });
    setError("");
  };

  const handleEditSave = async (id: string) => {
    try {
      const updated = await api.subjects.update(id, {
        code: editForm.code.trim().toUpperCase(),
        name: editForm.name.trim(),
        semester: editForm.semester,
        isLab: editForm.isLab,
        labType: editForm.isLab && editForm.labType ? editForm.labType : undefined,
        sessionsPerWeek: parseInt(editForm.sessionsPerWeek) || 4,
      });
      setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
      setEditId(null);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to update subject");
    }
  };

  const handleDelete = async (id: string) => {
    await api.subjects.remove(id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setDeleteId(null);
  };

  const handleAssignFaculty = async (subjectId: string, facultyId: string) => {
    try {
      const updated = await api.subjects.assignFaculty(subjectId, facultyId);
      setSubjects((prev) => prev.map((s) => (s.id === subjectId ? updated : s)));
    } catch { /* already assigned */ }
  };

  const handleRemoveFaculty = async (subjectId: string, facultyId: string) => {
    const updated = await api.subjects.removeFaculty(subjectId, facultyId);
    setSubjects((prev) => prev.map((s) => (s.id === subjectId ? updated : s)));
  };

  const getFacultiesNotAssigned = (subj: Subject) =>
    faculties.filter((f) => !subj.facultyIds.includes(f.id));

  if (loading) return <div className="p-8 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Subjects</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage subjects and assign faculty</p>
        </div>
        <Button onClick={() => { setShowAdd(true); setError(""); }} className="gap-2" data-testid="button-add-subject">
          <Plus className="w-4 h-4" />
          Add Subject
        </Button>
      </div>

      {showAdd && (
        <div className="bg-card border border-primary/30 rounded-xl p-4 mb-4 shadow-sm">
          <h3 className="font-semibold text-sm mb-3 text-foreground">New Subject</h3>
          <SubjectFormFields f={form} setF={setForm} />
          {error && <p className="text-destructive text-xs mt-2">{error}</p>}
          <div className="flex gap-2 mt-3 justify-end">
            <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setError(""); }}>Cancel</Button>
            <Button size="sm" onClick={handleAddSubmit} data-testid="button-save-subject">Add Subject</Button>
          </div>
        </div>
      )}

      {subjects.length === 0 && !showAdd ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No subjects added yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {subjects.map((subj) => (
            <div key={subj.id} className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden" data-testid={`row-subject-${subj.id}`}>
              {editId === subj.id ? (
                <div className="p-4">
                  <SubjectFormFields f={editForm} setF={setEditForm} />
                  {error && <p className="text-destructive text-xs mt-2">{error}</p>}
                  <div className="flex gap-2 mt-3 justify-end">
                    <Button size="sm" variant="outline" onClick={() => { setEditId(null); setError(""); }}>Cancel</Button>
                    <Button size="sm" onClick={() => handleEditSave(subj.id)}>Save</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded font-semibold text-foreground">{subj.code}</span>
                      <span className="font-semibold text-sm text-foreground">{subj.name}</span>
                      <span className="text-xs text-muted-foreground">Sem {subj.semester}</span>
                      {subj.isLab && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-medium">
                          {subj.labType ?? "Lab"}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">{subj.sessionsPerWeek} sessions/week</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2 items-center">
                      {subj.facultyIds.map((fid) => {
                        const fac = faculties.find((f) => f.id === fid);
                        if (!fac) return null;
                        return (
                          <span key={fid} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-0.5 font-medium">
                            {fac.name}
                            <button type="button" onClick={() => handleRemoveFaculty(subj.id, fid)} className="ml-0.5 rounded-full hover:bg-primary/20 p-0.5 transition-colors">
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        );
                      })}
                      {getFacultiesNotAssigned(subj).length > 0 && (
                        <Select value="" onValueChange={(v) => v && handleAssignFaculty(subj.id, v)}>
                          <SelectTrigger className="h-6 px-2 text-xs w-auto gap-1 border-dashed" data-testid={`select-faculty-${subj.id}`}>
                            <Plus className="w-3 h-3" />
                            <SelectValue placeholder="Add faculty" />
                          </SelectTrigger>
                          <SelectContent className="max-h-56 overflow-y-auto">
                            {getFacultiesNotAssigned(subj).map((fac) => (
                              <SelectItem key={fac.id} value={fac.id}>{fac.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(subj)} className="h-7 px-2 text-xs">Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteId(subj.id)} className="h-7 w-7 p-0 text-destructive hover:text-destructive" data-testid={`button-delete-subject-${subj.id}`}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete the subject.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && handleDelete(deleteId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
