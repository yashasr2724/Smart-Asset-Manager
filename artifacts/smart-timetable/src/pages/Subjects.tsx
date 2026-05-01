import { useState, useEffect } from "react";
import { storage, generateId, type Subject, type Faculty } from "@/lib/storage";
import { Trash2, Plus, BookOpen, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Badge } from "@/components/ui/badge";

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

export function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [assignSubject, setAssignSubject] = useState<Subject | null>(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [form, setForm] = useState<{
    semester: string;
    code: string;
    name: string;
    subjectType: Subject["subjectType"];
    labType?: Subject["labType"];
  }>({
    semester: "1",
    code: "",
    name: "",
    subjectType: "Class",
    labType: undefined,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    setSubjects(storage.getSubjects());
    setFaculty(storage.getFaculty());
  }, []);

  const openAdd = () => {
    setForm({ semester: "1", code: "", name: "", subjectType: "Class", labType: undefined });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.code.trim()) { setError("Subject code is required."); return; }
    if (!form.name.trim()) { setError("Subject name is required."); return; }
    if (form.subjectType === "Lab" && !form.labType) {
      setError("Please select a lab type."); return;
    }

    const newSubject: Subject = {
      id: generateId(),
      semester: form.semester,
      code: form.code.trim(),
      name: form.name.trim(),
      subjectType: form.subjectType,
      labType: form.subjectType === "Lab" ? form.labType : undefined,
      facultyIds: [],
    };
    const updated = [...subjects, newSubject];
    storage.saveSubjects(updated);
    setSubjects(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = subjects.filter((s) => s.id !== id);
    storage.saveSubjects(updated);
    setSubjects(updated);
    setDeleteId(null);
  };

  const openAssignFaculty = (subj: Subject) => {
    setAssignSubject(subj);
    setSelectedFacultyId("");
    setAssignDialogOpen(true);
  };

  const handleAssignFaculty = () => {
    if (!assignSubject || !selectedFacultyId) return;
    if (assignSubject.facultyIds.includes(selectedFacultyId)) return;

    const updatedSubjects = subjects.map((s) =>
      s.id === assignSubject.id
        ? { ...s, facultyIds: [...s.facultyIds, selectedFacultyId] }
        : s
    );
    storage.saveSubjects(updatedSubjects);
    setSubjects(updatedSubjects);

    const updatedFaculty = faculty.map((f) =>
      f.id === selectedFacultyId && !f.subjectIds.includes(assignSubject.id)
        ? { ...f, subjectIds: [...f.subjectIds, assignSubject.id] }
        : f
    );
    storage.saveFaculty(updatedFaculty);
    setFaculty(updatedFaculty);
    setAssignDialogOpen(false);
  };

  const getFacultyNames = (facultyIds: string[]) =>
    facultyIds
      .map((id) => faculty.find((f) => f.id === id)?.name)
      .filter(Boolean) as string[];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Subjects</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage course subjects and faculty assignments
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-subject">
          <Plus className="w-4 h-4" />
          Add Subject
        </Button>
      </div>

      {subjects.length === 0 ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No subjects added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Click "Add Subject" to get started</p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-subjects">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Semester", "Code", "Name", "Type", "Assigned Faculty", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subjects.map((subj) => {
                const names = getFacultyNames(subj.facultyIds);
                return (
                  <tr
                    key={subj.id}
                    className="hover:bg-muted/30 transition-colors"
                    data-testid={`row-subject-${subj.id}`}
                  >
                    <td className="px-4 py-3.5 text-foreground">Sem {subj.semester}</td>
                    <td className="px-4 py-3.5 font-mono text-xs font-medium text-foreground">{subj.code}</td>
                    <td className="px-4 py-3.5 font-medium text-foreground">{subj.name}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant={subj.subjectType === "Lab" ? "default" : "secondary"}
                          className="text-xs w-fit"
                        >
                          {subj.subjectType}
                        </Badge>
                        {subj.labType && (
                          <span className="text-xs text-muted-foreground">{subj.labType}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {names.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {names.map((n) => (
                            <span
                              key={n}
                              className="text-xs px-2 py-0.5 bg-accent text-accent-foreground rounded-full"
                            >
                              {n}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">No faculty assigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openAssignFaculty(subj)}
                          className="h-8 px-2 text-xs gap-1"
                          data-testid={`button-assign-faculty-${subj.id}`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Assign
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteId(subj.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          data-testid={`button-delete-subject-${subj.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Subject</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Semester</Label>
              <Select value={form.semester} onValueChange={(v) => setForm((f) => ({ ...f, semester: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((s) => (
                    <SelectItem key={s} value={s}>Semester {s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subject Code</Label>
              <Input
                placeholder="e.g. CS301"
                value={form.code}
                onChange={(e) => { setForm((f) => ({ ...f, code: e.target.value })); setError(""); }}
                data-testid="input-subject-code"
              />
            </div>
            <div className="space-y-2">
              <Label>Subject Name</Label>
              <Input
                placeholder="e.g. Data Structures"
                value={form.name}
                onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setError(""); }}
                data-testid="input-subject-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Subject Type</Label>
              <div className="flex gap-3">
                {(["Class", "Lab"] as Subject["subjectType"][]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, subjectType: t, labType: undefined }))}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                      form.subjectType === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                    data-testid={`button-subject-type-${t.toLowerCase()}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {form.subjectType === "Lab" && (
              <div className="space-y-2">
                <Label>Lab Type</Label>
                <Select
                  value={form.labType ?? ""}
                  onValueChange={(v) => {
                    setForm((f) => ({ ...f, labType: v as Subject["labType"] }));
                    setError("");
                  }}
                >
                  <SelectTrigger data-testid="select-lab-type">
                    <SelectValue placeholder="Select lab type..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Core Lab">Core Lab (uses Lab room)</SelectItem>
                    <SelectItem value="IPCC Lab">IPCC Lab (uses Classroom)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} data-testid="button-save-subject">Add Subject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Assign Faculty — {assignSubject?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Faculty</Label>
              {faculty.length === 0 ? (
                <p className="text-sm text-muted-foreground">No faculty available. Add faculty first.</p>
              ) : (
                <Select value={selectedFacultyId} onValueChange={setSelectedFacultyId}>
                  <SelectTrigger data-testid="select-assign-faculty">
                    <SelectValue placeholder="Choose faculty..." />
                  </SelectTrigger>
                  <SelectContent>
                    {faculty
                      .filter((f) => !assignSubject?.facultyIds.includes(f.id))
                      .map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name} ({f.facultyId})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {assignSubject && assignSubject.facultyIds.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">Currently assigned:</p>
                <div className="flex flex-wrap gap-1">
                  {getFacultyNames(assignSubject.facultyIds).map((n) => (
                    <span key={n} className="text-xs px-2 py-1 bg-accent text-accent-foreground rounded-full">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAssignFaculty} disabled={!selectedFacultyId} data-testid="button-confirm-assign-faculty">
              Assign Faculty
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the subject and remove it from all faculty assignments.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
