import { useState, useEffect } from "react";
import { storage, generateId, type Subject, type Faculty } from "@/lib/storage";
import { Trash2, Plus, BookOpen, UserPlus, Pencil, X } from "lucide-react";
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

type FormState = {
  semester: string;
  code: string;
  name: string;
  subjectType: Subject["subjectType"];
  labType?: Subject["labType"];
};

export function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState<Subject | null>(null);
  const [assignSubject, setAssignSubject] = useState<Subject | null>(null);
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [filterSemester, setFilterSemester] = useState("All");
  const [form, setForm] = useState<FormState>({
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
    setEditSubject(null);
    setForm({ semester: "1", code: "", name: "", subjectType: "Class", labType: undefined });
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (subj: Subject) => {
    setEditSubject(subj);
    setForm({
      semester: subj.semester,
      code: subj.code,
      name: subj.name,
      subjectType: subj.subjectType,
      labType: subj.labType,
    });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.code.trim()) { setError("Subject code is required."); return; }
    if (!form.name.trim()) { setError("Subject name is required."); return; }
    if (form.subjectType === "Lab" && !form.labType) {
      setError("Please select a lab type."); return;
    }

    let updated: Subject[];
    if (editSubject) {
      updated = subjects.map((s) =>
        s.id === editSubject.id
          ? {
              ...s,
              semester: form.semester,
              code: form.code.trim(),
              name: form.name.trim(),
              subjectType: form.subjectType,
              labType: form.subjectType === "Lab" ? form.labType : undefined,
            }
          : s
      );
    } else {
      const newSubject: Subject = {
        id: generateId(),
        semester: form.semester,
        code: form.code.trim(),
        name: form.name.trim(),
        subjectType: form.subjectType,
        labType: form.subjectType === "Lab" ? form.labType : undefined,
        facultyIds: [],
      };
      updated = [...subjects, newSubject];
    }
    storage.saveSubjects(updated);
    setSubjects(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = subjects.filter((s) => s.id !== id);
    storage.saveSubjects(updated);
    setSubjects(updated);

    // Remove from faculty assignments too
    const updatedFaculty = faculty.map((f) => ({
      ...f,
      subjectIds: f.subjectIds.filter((sid) => sid !== id),
    }));
    storage.saveFaculty(updatedFaculty);
    setFaculty(updatedFaculty);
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

  const removeFaculty = (subjId: string, facId: string) => {
    const updatedSubjects = subjects.map((s) =>
      s.id === subjId
        ? { ...s, facultyIds: s.facultyIds.filter((id) => id !== facId) }
        : s
    );
    storage.saveSubjects(updatedSubjects);
    setSubjects(updatedSubjects);

    const updatedFaculty = faculty.map((f) =>
      f.id === facId
        ? { ...f, subjectIds: f.subjectIds.filter((sid) => sid !== subjId) }
        : f
    );
    storage.saveFaculty(updatedFaculty);
    setFaculty(updatedFaculty);
  };

  const getFacultyById = (id: string) => faculty.find((f) => f.id === id);

  const filteredSubjects =
    filterSemester === "All"
      ? subjects
      : subjects.filter((s) => s.semester === filterSemester);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Subject Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage courses, types, and faculty assignments.
        </p>
      </div>

      {/* Add / Edit form card */}
      <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm mb-6">
        <div className="flex items-center gap-2 mb-5">
          <BookOpen className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            {editSubject ? "Edit Subject" : "Add New Subject"}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label>Semester / Term</Label>
            <Select value={form.semester} onValueChange={(v) => setForm((f) => ({ ...f, semester: v }))}>
              <SelectTrigger data-testid="select-subject-semester">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={s}>Semester {s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Subject Code</Label>
            <Input
              placeholder="e.g. CS101"
              value={form.code}
              onChange={(e) => { setForm((f) => ({ ...f, code: e.target.value })); setError(""); }}
              data-testid="input-subject-code"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Subject Name</Label>
            <Input
              placeholder="e.g. Data Structures"
              value={form.name}
              onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setError(""); }}
              data-testid="input-subject-name"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <Label>Subject Type</Label>
            <Select
              value={form.subjectType}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, subjectType: v as Subject["subjectType"], labType: undefined }))
              }
            >
              <SelectTrigger data-testid="select-subject-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Class">Theory (1 faculty, 1 hr)</SelectItem>
                <SelectItem value="Lab">Lab (2 consecutive slots)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {form.subjectType === "Lab" && (
            <div className="space-y-1.5">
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
        </div>
        {error && <p className="text-destructive text-sm mb-3">{error}</p>}
        <div className="flex items-center justify-end gap-2">
          {editSubject && (
            <Button
              variant="outline"
              onClick={() => {
                setEditSubject(null);
                setForm({ semester: "1", code: "", name: "", subjectType: "Class", labType: undefined });
                setError("");
              }}
            >
              Cancel
            </Button>
          )}
          <Button onClick={handleSave} data-testid="button-save-subject">
            {editSubject ? "Save Changes" : "Add Subject"}
          </Button>
        </div>
      </div>

      {/* Subject list */}
      <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Subjects List</h2>
          <Select value={filterSemester} onValueChange={setFilterSemester}>
            <SelectTrigger className="w-40 h-8 text-xs" data-testid="select-filter-semester">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Semesters</SelectItem>
              {SEMESTERS.map((s) => (
                <SelectItem key={s} value={s}>Semester {s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {filteredSubjects.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No subjects found</p>
          </div>
        ) : (
          <table className="w-full text-sm" data-testid="table-subjects">
            <thead>
              <tr className="bg-muted/50">
                {["Semester", "Code", "Name", "Type", "Assigned Faculty", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider border-b border-border"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSubjects.map((subj) => (
                <tr
                  key={subj.id}
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`row-subject-${subj.id}`}
                >
                  <td className="px-4 py-3 text-foreground text-xs font-medium">{subj.semester}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">{subj.code}</td>
                  <td className="px-4 py-3 text-foreground">{subj.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <Badge
                        variant={subj.subjectType === "Lab" ? "default" : "secondary"}
                        className="text-xs w-fit"
                      >
                        {subj.subjectType === "Class" ? "Theory" : subj.labType === "Core Lab" ? "Core" : "IPCC"}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {subj.facultyIds.map((fid) => {
                        const fac = getFacultyById(fid);
                        if (!fac) return null;
                        return (
                          <span
                            key={fid}
                            className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-accent text-accent-foreground rounded-full"
                          >
                            {fac.name}
                            <button
                              onClick={() => removeFaculty(subj.id, fid)}
                              className="ml-0.5 hover:text-destructive transition-colors"
                              data-testid={`button-remove-faculty-${subj.id}-${fid}`}
                              title="Remove faculty"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openAssignFaculty(subj)}
                        className="h-6 px-2 text-xs gap-1 rounded-full"
                        data-testid={`button-assign-faculty-${subj.id}`}
                      >
                        <UserPlus className="w-3 h-3" />
                        Assign
                      </Button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(subj)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                        data-testid={`button-edit-subject-${subj.id}`}
                        title="Edit subject"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(subj.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        data-testid={`button-delete-subject-${subj.id}`}
                        title="Delete subject"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Assign Faculty Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Faculty — {assignSubject?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Faculty</Label>
              {faculty.filter((f) => !assignSubject?.facultyIds.includes(f.id)).length === 0 ? (
                <p className="text-sm text-muted-foreground p-2 bg-muted rounded-lg">
                  All faculty are already assigned, or no faculty added yet.
                </p>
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
                  {assignSubject.facultyIds.map((fid) => {
                    const fac = getFacultyById(fid);
                    return fac ? (
                      <span key={fid} className="text-xs px-2 py-1 bg-accent text-accent-foreground rounded-full">
                        {fac.name}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleAssignFaculty}
              disabled={!selectedFacultyId}
              data-testid="button-confirm-assign-faculty"
            >
              Assign Faculty
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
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
