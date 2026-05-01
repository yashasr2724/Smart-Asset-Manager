import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { Faculty, Subject } from "@/lib/storage";
import { Trash2, Plus, UserCheck, X } from "lucide-react";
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

export function FacultyPage() {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [addName, setAddName] = useState("");
  const [addFacultyId, setAddFacultyId] = useState("");
  const [editName, setEditName] = useState("");
  const [editFacultyId, setEditFacultyId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.faculty.list(), api.subjects.list()])
      .then(([f, s]) => { setFaculties(f); setSubjects(s); })
      .finally(() => setLoading(false));
  }, []);

  const handleAddSubmit = async () => {
    if (!addName.trim() || !addFacultyId.trim()) { setError("Name and Faculty ID are required."); return; }
    try {
      const created = await api.faculty.create({ name: addName.trim(), facultyId: addFacultyId.trim().toUpperCase() });
      setFaculties((prev) => [...prev, created]);
      setAddName(""); setAddFacultyId(""); setShowAdd(false); setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to add faculty");
    }
  };

  const startEdit = (fac: Faculty) => {
    setEditId(fac.id); setEditName(fac.name); setEditFacultyId(fac.facultyId); setError("");
  };

  const handleEditSave = async (id: string) => {
    try {
      const updated = await api.faculty.update(id, { name: editName.trim(), facultyId: editFacultyId.trim().toUpperCase() });
      setFaculties((prev) => prev.map((f) => (f.id === id ? updated : f)));
      setEditId(null); setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to update faculty");
    }
  };

  const handleDelete = async (id: string) => {
    await api.faculty.remove(id);
    setFaculties((prev) => prev.filter((f) => f.id !== id));
    setDeleteId(null);
  };

  const handleAssignSubject = async (facultyId: string, subjectId: string) => {
    try {
      const updated = await api.faculty.assignSubject(facultyId, subjectId);
      setFaculties((prev) => prev.map((f) => (f.id === facultyId ? updated : f)));
    } catch { /* already assigned */ }
  };

  const handleRemoveSubject = async (facultyId: string, subjectId: string) => {
    const updated = await api.faculty.removeSubject(facultyId, subjectId);
    setFaculties((prev) => prev.map((f) => (f.id === facultyId ? updated : f)));
  };

  const getSubjectsNotAssigned = (fac: Faculty) =>
    subjects.filter((s) => !fac.subjectIds.includes(s.id));

  if (loading) return <div className="p-8 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Faculty</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage faculty members and their subject assignments</p>
        </div>
        <Button onClick={() => { setShowAdd(true); setError(""); }} className="gap-2" data-testid="button-add-faculty">
          <Plus className="w-4 h-4" />
          Add Faculty
        </Button>
      </div>

      {/* Inline Add Form */}
      {showAdd && (
        <div className="bg-card border border-primary/30 rounded-xl p-4 mb-4 shadow-sm">
          <h3 className="font-semibold text-sm mb-3 text-foreground">New Faculty Member</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name *</Label>
              <Input placeholder="Dr. John Doe" value={addName} onChange={(e) => setAddName(e.target.value)} className="h-8 text-sm" data-testid="input-faculty-name" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Faculty ID *</Label>
              <Input placeholder="FAC001" value={addFacultyId} onChange={(e) => setAddFacultyId(e.target.value)} className="h-8 text-sm" data-testid="input-faculty-id" />
            </div>
          </div>
          {error && <p className="text-destructive text-xs mt-2">{error}</p>}
          <div className="flex gap-2 mt-3 justify-end">
            <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setError(""); }}>Cancel</Button>
            <Button size="sm" onClick={handleAddSubmit} data-testid="button-save-faculty">Add Faculty</Button>
          </div>
        </div>
      )}

      {faculties.length === 0 && !showAdd ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <UserCheck className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No faculty added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Add subjects first, then assign them to faculty</p>
        </div>
      ) : (
        <div className="space-y-2">
          {faculties.map((fac) => (
            <div key={fac.id} className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden" data-testid={`row-faculty-${fac.id}`}>
              {editId === fac.id ? (
                <div className="p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Full Name *</Label>
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Faculty ID *</Label>
                      <Input value={editFacultyId} onChange={(e) => setEditFacultyId(e.target.value)} className="h-8 text-sm" />
                    </div>
                  </div>
                  {error && <p className="text-destructive text-xs mt-2">{error}</p>}
                  <div className="flex gap-2 mt-3 justify-end">
                    <Button size="sm" variant="outline" onClick={() => { setEditId(null); setError(""); }}>Cancel</Button>
                    <Button size="sm" onClick={() => handleEditSave(fac.id)}>Save</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-sm text-foreground">{fac.name}</span>
                      <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{fac.facultyId}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2 items-center">
                      {fac.subjectIds.map((sid) => {
                        const subj = subjects.find((s) => s.id === sid);
                        if (!subj) return null;
                        return (
                          <span key={sid} className="inline-flex items-center gap-1 text-xs bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5 font-medium">
                            {subj.code} — {subj.name}
                            <button type="button" onClick={() => handleRemoveSubject(fac.id, sid)} className="ml-0.5 rounded-full hover:bg-muted p-0.5 transition-colors">
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        );
                      })}
                      {getSubjectsNotAssigned(fac).length > 0 && (
                        <Select value="" onValueChange={(v) => v && handleAssignSubject(fac.id, v)}>
                          <SelectTrigger className="h-6 px-2 text-xs w-auto gap-1 border-dashed" data-testid={`select-subject-${fac.id}`}>
                            <Plus className="w-3 h-3" />
                            <SelectValue placeholder="Assign subject" />
                          </SelectTrigger>
                          <SelectContent className="max-h-56 overflow-y-auto">
                            {getSubjectsNotAssigned(fac).map((subj) => (
                              <SelectItem key={subj.id} value={subj.id}>{subj.code} — {subj.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(fac)} className="h-7 px-2 text-xs">Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteId(fac.id)} className="h-7 w-7 p-0 text-destructive hover:text-destructive" data-testid={`button-delete-faculty-${fac.id}`}>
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
            <AlertDialogTitle>Delete Faculty?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this faculty member.</AlertDialogDescription>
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
