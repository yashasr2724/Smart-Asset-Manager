import { useState, useEffect } from "react";
import { storage, generateId, type Faculty, type Subject } from "@/lib/storage";
import { Pencil, Trash2, Plus, UserCheck, PlusCircle } from "lucide-react";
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

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

export function FacultyPage() {
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editFaculty, setEditFaculty] = useState<Faculty | null>(null);
  const [assignFaculty, setAssignFaculty] = useState<Faculty | null>(null);
  const [form, setForm] = useState({ facultyId: "", name: "" });
  const [assignForm, setAssignForm] = useState({ semester: "1", subjectId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    setFaculty(storage.getFaculty());
    setSubjects(storage.getSubjects());
  }, []);

  const openAdd = () => {
    setEditFaculty(null);
    setForm({ facultyId: "", name: "" });
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (f: Faculty) => {
    setEditFaculty(f);
    setForm({ facultyId: f.facultyId, name: f.name });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.facultyId.trim()) { setError("Faculty ID is required."); return; }
    if (!form.name.trim()) { setError("Faculty name is required."); return; }
    const dup = faculty.find(
      (f) => f.facultyId === form.facultyId.trim() && f.id !== editFaculty?.id
    );
    if (dup) { setError("Faculty ID already exists."); return; }

    let updated: Faculty[];
    if (editFaculty) {
      updated = faculty.map((f) =>
        f.id === editFaculty.id
          ? { ...f, facultyId: form.facultyId.trim(), name: form.name.trim() }
          : f
      );
    } else {
      const newF: Faculty = {
        id: generateId(),
        facultyId: form.facultyId.trim(),
        name: form.name.trim(),
        subjectIds: [],
      };
      updated = [...faculty, newF];
    }
    storage.saveFaculty(updated);
    setFaculty(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = faculty.filter((f) => f.id !== id);
    storage.saveFaculty(updated);
    setFaculty(updated);

    const updatedSubjects = subjects.map((s) => ({
      ...s,
      facultyIds: s.facultyIds.filter((fid) => fid !== id),
    }));
    storage.saveSubjects(updatedSubjects);
    setSubjects(updatedSubjects);
    setDeleteId(null);
  };

  const openAssign = (f: Faculty) => {
    setAssignFaculty(f);
    setAssignForm({ semester: "1", subjectId: "" });
    setAssignDialogOpen(true);
  };

  const semesterSubjects = subjects.filter(
    (s) =>
      s.semester === assignForm.semester &&
      !assignFaculty?.subjectIds.includes(s.id)
  );

  const handleAssignSubject = () => {
    if (!assignFaculty || !assignForm.subjectId) return;

    const updatedFaculty = faculty.map((f) =>
      f.id === assignFaculty.id && !f.subjectIds.includes(assignForm.subjectId)
        ? { ...f, subjectIds: [...f.subjectIds, assignForm.subjectId] }
        : f
    );
    storage.saveFaculty(updatedFaculty);
    setFaculty(updatedFaculty);

    const updatedSubjects = subjects.map((s) =>
      s.id === assignForm.subjectId && !s.facultyIds.includes(assignFaculty.id)
        ? { ...s, facultyIds: [...s.facultyIds, assignFaculty.id] }
        : s
    );
    storage.saveSubjects(updatedSubjects);
    setSubjects(updatedSubjects);
    setAssignDialogOpen(false);
  };

  const getSubjectName = (id: string) => subjects.find((s) => s.id === id)?.name ?? "Unknown";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Faculty</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage faculty and subject assignments</p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-faculty">
          <Plus className="w-4 h-4" />
          Add Faculty
        </Button>
      </div>

      {faculty.length === 0 ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <UserCheck className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No faculty added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Click "Add Faculty" to get started</p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-faculty">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Faculty ID", "Name", "Assigned Subjects", "Actions"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {faculty.map((f) => (
                <tr
                  key={f.id}
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`row-faculty-${f.id}`}
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-foreground">{f.facultyId}</td>
                  <td className="px-5 py-3.5 font-medium text-foreground">{f.name}</td>
                  <td className="px-5 py-3.5">
                    {f.subjectIds.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {f.subjectIds.map((sid) => (
                          <span
                            key={sid}
                            className="text-xs px-2 py-0.5 bg-accent text-accent-foreground rounded-full"
                          >
                            {getSubjectName(sid)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">No subjects assigned</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openAssign(f)}
                        className="h-8 px-2 text-xs gap-1"
                        data-testid={`button-assign-subject-${f.id}`}
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Assign
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(f)}
                        className="h-8 w-8 p-0"
                        data-testid={`button-edit-faculty-${f.id}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(f.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        data-testid={`button-delete-faculty-${f.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editFaculty ? "Edit Faculty" : "Add Faculty"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Faculty ID</Label>
              <Input
                placeholder="e.g. FAC001"
                value={form.facultyId}
                onChange={(e) => { setForm((f) => ({ ...f, facultyId: e.target.value })); setError(""); }}
                data-testid="input-faculty-id"
              />
            </div>
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                placeholder="e.g. Dr. John Smith"
                value={form.name}
                onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setError(""); }}
                data-testid="input-faculty-name"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} data-testid="button-save-faculty">
              {editFaculty ? "Save Changes" : "Add Faculty"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Subject — {assignFaculty?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Semester</Label>
              <Select
                value={assignForm.semester}
                onValueChange={(v) => setAssignForm((f) => ({ ...f, semester: v, subjectId: "" }))}
              >
                <SelectTrigger data-testid="select-assign-semester">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((s) => (
                    <SelectItem key={s} value={s}>Semester {s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Select Subject</Label>
              {semesterSubjects.length === 0 ? (
                <p className="text-sm text-muted-foreground p-2 bg-muted rounded-lg">
                  No unassigned subjects for Semester {assignForm.semester}.
                </p>
              ) : (
                <Select
                  value={assignForm.subjectId}
                  onValueChange={(v) => setAssignForm((f) => ({ ...f, subjectId: v }))}
                >
                  <SelectTrigger data-testid="select-assign-subject">
                    <SelectValue placeholder="Choose subject..." />
                  </SelectTrigger>
                  <SelectContent>
                    {semesterSubjects.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleAssignSubject}
              disabled={!assignForm.subjectId}
              data-testid="button-confirm-assign-subject"
            >
              Assign Subject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Faculty?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the faculty member and remove all their subject assignments.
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
