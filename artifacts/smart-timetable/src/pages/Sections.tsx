import { useState, useEffect } from "react";
import { storage, generateId, type Section, type Room } from "@/lib/storage";
import { Trash2, Plus, Users } from "lucide-react";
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
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ semester: "1", section: "A", roomId: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    setSections(storage.getSections());
    setRooms(storage.getRooms());
  }, []);

  const assignedRoomIds = sections.map((s) => s.roomId);
  const availableRooms = rooms.filter((r) => !assignedRoomIds.includes(r.id));

  const openAdd = () => {
    setForm({ semester: "1", section: "A", roomId: availableRooms[0]?.id ?? "" });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.roomId) {
      setError("Please select an available room.");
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

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.name ?? "Unknown";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sections</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage semester sections and room assignments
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
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Semester
                </th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Section
                </th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Assigned Room
                </th>
                <th className="text-right px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Actions
                </th>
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
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(sec.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      data-testid={`button-delete-section-${sec.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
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
                    <SelectItem key={s} value={s}>
                      Semester {s}
                    </SelectItem>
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
                    <SelectItem key={s} value={s}>
                      Section {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Assign Room</Label>
              {availableRooms.length === 0 ? (
                <div className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                  No available rooms. All rooms are assigned or no rooms added.
                </div>
              ) : (
                <Select
                  value={form.roomId}
                  onValueChange={(v) => {
                    setForm((f) => ({ ...f, roomId: v }));
                    setError("");
                  }}
                >
                  <SelectTrigger data-testid="select-room">
                    <SelectValue placeholder="Select a room..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRooms.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name} ({r.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={availableRooms.length === 0}
              data-testid="button-save-section"
            >
              Add Section
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
