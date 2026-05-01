import { useState, useEffect } from "react";
import { storage, generateId, type Section, type Room } from "@/lib/storage";
import { Trash2, Plus, Users, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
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
const SECTIONS = ["A", "B", "C", "D"];

export function Sections() {
  const [sections, setSections] = useState<Section[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [labDialogOpen, setLabDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [labSection, setLabSection] = useState<Section | null>(null);
  const [labRoomId, setLabRoomId] = useState("");
  const [form, setForm] = useState({ semester: "1", section: "A", roomId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    setSections(storage.getSections());
    setRooms(storage.getRooms());
  }, []);

  const classrooms = rooms.filter((r) => r.type === "Classroom");
  const labRooms = rooms.filter((r) => r.type === "Lab");
  const assignedClassroomIds = sections.map((s) => s.roomId);
  const availableClassrooms = classrooms.filter((r) => !assignedClassroomIds.includes(r.id));

  const openAdd = () => {
    setForm({ semester: "1", section: "A", roomId: availableClassrooms[0]?.id ?? "" });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.roomId) {
      setError("Please select an available classroom.");
      return;
    }
    const duplicate = sections.find(
      (s) => s.semester === form.semester && s.section === form.section
    );
    if (duplicate) {
      setError(`Section ${form.section} for Semester ${form.semester} already exists.`);
      return;
    }

    const newSection: Section = {
      id: generateId(),
      semester: form.semester,
      section: form.section,
      roomId: form.roomId,
    };
    const updated = [...sections, newSection];
    storage.saveSections(updated);
    setSections(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = sections.filter((s) => s.id !== id);
    storage.saveSections(updated);
    setSections(updated);
    setDeleteId(null);
  };

  const openAssignLab = (sec: Section) => {
    setLabSection(sec);
    setLabRoomId(sec.labRoomId ?? "");
    setLabDialogOpen(true);
  };

  const handleSaveLabRoom = () => {
    if (!labSection) return;
    const resolvedId = labRoomId === "none" || labRoomId === "" ? undefined : labRoomId;
    const updated = sections.map((s) =>
      s.id === labSection.id ? { ...s, labRoomId: resolvedId } : s
    );
    storage.saveSections(updated);
    setSections(updated);
    setLabDialogOpen(false);
  };

  const getRoomName = (roomId: string | undefined) =>
    roomId ? rooms.find((r) => r.id === roomId)?.name ?? "—" : "—";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sections</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage semester sections, classroom and lab room assignments
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-section">
          <Plus className="w-4 h-4" />
          Add Section
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <Users className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No sections added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Make sure you have rooms added first
          </p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-sections">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["Semester", "Section", "Classroom", "Lab Room", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sections.map((sec) => (
                <tr
                  key={sec.id}
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`row-section-${sec.id}`}
                >
                  <td className="px-5 py-3.5 text-foreground font-medium">
                    Semester {sec.semester}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm">
                      {sec.section}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-foreground">{getRoomName(sec.roomId)}</td>
                  <td className="px-5 py-3.5">
                    {sec.labRoomId ? (
                      <span className="text-foreground">{getRoomName(sec.labRoomId)}</span>
                    ) : (
                      <span className="text-muted-foreground/60 text-xs italic">Not assigned</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openAssignLab(sec)}
                        className="h-7 px-2.5 text-xs gap-1.5"
                        data-testid={`button-assign-lab-${sec.id}`}
                      >
                        <FlaskConical className="w-3 h-3" />
                        {sec.labRoomId ? "Change Lab" : "Assign Lab"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(sec.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        data-testid={`button-delete-section-${sec.id}`}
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

      {/* Add Section Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Section</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Semester</Label>
              <Select
                value={form.semester}
                onValueChange={(v) => setForm((f) => ({ ...f, semester: v }))}
              >
                <SelectTrigger data-testid="select-semester">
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
              <Label>Section</Label>
              <Select
                value={form.section}
                onValueChange={(v) => setForm((f) => ({ ...f, section: v }))}
              >
                <SelectTrigger data-testid="select-section">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS.map((s) => (
                    <SelectItem key={s} value={s}>Section {s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Assign Classroom</Label>
              {availableClassrooms.length === 0 ? (
                <div className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                  No available classrooms. All classrooms are assigned or none added.
                </div>
              ) : (
                <Select
                  value={form.roomId}
                  onValueChange={(v) => { setForm((f) => ({ ...f, roomId: v })); setError(""); }}
                >
                  <SelectTrigger data-testid="select-room">
                    <SelectValue placeholder="Select a classroom..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableClassrooms.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={availableClassrooms.length === 0}
              data-testid="button-save-section"
            >
              Add Section
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Lab Room Dialog */}
      <Dialog open={labDialogOpen} onOpenChange={setLabDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Assign Lab Room — Sem {labSection?.semester} Section {labSection?.section}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              The assigned lab room will be used for Core Lab subjects in this section.
            </p>
            {labRooms.length === 0 ? (
              <div className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                No lab rooms available. Add a Lab type room first.
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Lab Room</Label>
                <Select value={labRoomId} onValueChange={setLabRoomId}>
                  <SelectTrigger data-testid="select-lab-room">
                    <SelectValue placeholder="Select lab room..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">— No lab room —</SelectItem>
                    {labRooms.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLabDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSaveLabRoom}
              disabled={labRooms.length === 0}
              data-testid="button-save-lab-room"
            >
              Save Lab Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Section?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the section and free up its assigned room.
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
