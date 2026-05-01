import { useState, useEffect } from "react";
import { storage, generateId, type Room } from "@/lib/storage";
import { Pencil, Trash2, Plus, DoorOpen } from "lucide-react";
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

export function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [form, setForm] = useState({ name: "", type: "Classroom" as Room["type"] });
  const [error, setError] = useState("");

  useEffect(() => {
    setRooms(storage.getRooms());
  }, []);

  const openAdd = () => {
    setEditRoom(null);
    setForm({ name: "", type: "Classroom" });
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditRoom(room);
    setForm({ name: room.name, type: room.type });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      setError("Room name is required.");
      return;
    }
    const duplicate = rooms.find(
      (r) => r.name.toLowerCase() === form.name.trim().toLowerCase() && r.id !== editRoom?.id
    );
    if (duplicate) {
      setError("A room with this name already exists.");
      return;
    }

    let updated: Room[];
    if (editRoom) {
      updated = rooms.map((r) =>
        r.id === editRoom.id ? { ...r, name: form.name.trim(), type: form.type } : r
      );
    } else {
      const newRoom: Room = { id: generateId(), name: form.name.trim(), type: form.type };
      updated = [...rooms, newRoom];
    }
    storage.saveRooms(updated);
    setRooms(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = rooms.filter((r) => r.id !== id);
    storage.saveRooms(updated);
    setRooms(updated);
    setDeleteId(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Rooms</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage classrooms and labs</p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-room">
          <Plus className="w-4 h-4" />
          Add Room
        </Button>
      </div>

      {rooms.length === 0 ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <DoorOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No rooms added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Click "Add Room" to get started</p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-rooms">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Room Name
                </th>
                <th className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Type
                </th>
                <th className="text-right px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rooms.map((room) => (
                <tr
                  key={room.id}
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`row-room-${room.id}`}
                >
                  <td className="px-5 py-3.5 font-medium text-foreground">{room.name}</td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={room.type === "Lab" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {room.type}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(room)}
                        className="h-8 w-8 p-0"
                        data-testid={`button-edit-room-${room.id}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(room.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        data-testid={`button-delete-room-${room.id}`}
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
            <DialogTitle>{editRoom ? "Edit Room" : "Add Room"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="room-name">Room Name / Number</Label>
              <Input
                id="room-name"
                placeholder="e.g. Room 101, CS Lab 1"
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, name: e.target.value }));
                  setError("");
                }}
                data-testid="input-room-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-type">Room Type</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm((f) => ({ ...f, type: v as Room["type"] }))}
              >
                <SelectTrigger data-testid="select-room-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Classroom">Classroom</SelectItem>
                  <SelectItem value="Lab">Lab</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} data-testid="button-save-room">
              {editRoom ? "Save Changes" : "Add Room"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Room?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the room. Any sections assigned to this room may be affected.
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
