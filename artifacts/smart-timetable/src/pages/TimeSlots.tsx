import { useState, useEffect } from "react";
import { storage, generateId, type TimeSlot } from "@/lib/storage";
import { Trash2, Plus, Clock } from "lucide-react";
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

function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function formatTime(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${period}`;
}

export function TimeSlots() {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ startTime: "", endTime: "", slotType: "Class" as TimeSlot["slotType"] });
  const [error, setError] = useState("");

  useEffect(() => {
    const loaded = storage.getTimeSlots();
    loaded.sort((a, b) => parseTime(a.startTime) - parseTime(b.startTime));
    setSlots(loaded);
  }, []);

  const openAdd = () => {
    setForm({ startTime: "", endTime: "", slotType: "Class" });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.startTime) { setError("Start time is required."); return; }
    if (!form.endTime) { setError("End time is required."); return; }
    if (parseTime(form.startTime) >= parseTime(form.endTime)) {
      setError("End time must be after start time.");
      return;
    }

    const overlap = slots.find(
      (s) =>
        parseTime(form.startTime) < parseTime(s.endTime) &&
        parseTime(form.endTime) > parseTime(s.startTime)
    );
    if (overlap) {
      setError("This slot overlaps with an existing slot.");
      return;
    }

    const newSlot: TimeSlot = {
      id: generateId(),
      startTime: form.startTime,
      endTime: form.endTime,
      slotType: form.slotType,
    };
    const updated = [...slots, newSlot].sort(
      (a, b) => parseTime(a.startTime) - parseTime(b.startTime)
    );
    storage.saveTimeSlots(updated);
    setSlots(updated);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    const updated = slots.filter((s) => s.id !== id);
    storage.saveTimeSlots(updated);
    setSlots(updated);
    setDeleteId(null);
  };

  const classSlots = slots.filter((s) => s.slotType === "Class");
  const breakSlots = slots.filter((s) => s.slotType === "Break");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Time Slots</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Define class periods and break slots
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2" data-testid="button-add-slot">
          <Plus className="w-4 h-4" />
          Add Time Slot
        </Button>
      </div>

      {slots.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-primary">{classSlots.length}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Class Periods</p>
          </div>
          <div className="bg-card border border-card-border rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-orange-500">{breakSlots.length}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">Break Slots</p>
          </div>
        </div>
      )}

      {slots.length === 0 ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No time slots added yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Click "Add Time Slot" to define your schedule
          </p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-slots">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["#", "Start Time", "End Time", "Duration", "Type", "Actions"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {slots.map((slot, i) => {
                const duration = parseTime(slot.endTime) - parseTime(slot.startTime);
                const hours = Math.floor(duration / 60);
                const mins = duration % 60;
                const durationStr = hours > 0
                  ? (mins > 0 ? `${hours}h ${mins}m` : `${hours}h`)
                  : `${mins}m`;

                return (
                  <tr
                    key={slot.id}
                    className="hover:bg-muted/30 transition-colors"
                    data-testid={`row-slot-${slot.id}`}
                  >
                    <td className="px-5 py-3.5 text-muted-foreground">{i + 1}</td>
                    <td className="px-5 py-3.5 font-medium text-foreground">{formatTime(slot.startTime)}</td>
                    <td className="px-5 py-3.5 font-medium text-foreground">{formatTime(slot.endTime)}</td>
                    <td className="px-5 py-3.5 text-muted-foreground text-xs">{durationStr}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={slot.slotType === "Break" ? "outline" : "secondary"}
                        className={`text-xs ${
                          slot.slotType === "Break"
                            ? "text-orange-600 dark:text-orange-400 border-orange-300 dark:border-orange-700"
                            : ""
                        }`}
                      >
                        {slot.slotType}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(slot.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        data-testid={`button-delete-slot-${slot.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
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
            <DialogTitle>Add Time Slot</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => { setForm((f) => ({ ...f, startTime: e.target.value })); setError(""); }}
                  data-testid="input-start-time"
                />
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <Input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => { setForm((f) => ({ ...f, endTime: e.target.value })); setError(""); }}
                  data-testid="input-end-time"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Slot Type</Label>
              <div className="flex gap-3">
                {(["Class", "Break"] as TimeSlot["slotType"][]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, slotType: t }))}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-all ${
                      form.slotType === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                    data-testid={`button-slot-type-${t.toLowerCase()}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {form.slotType === "Break" && (
                <p className="text-xs text-muted-foreground">
                  Break slots are shown in the schedule but excluded from timetable generation.
                </p>
              )}
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} data-testid="button-save-slot">Add Slot</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Time Slot?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this time slot.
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
