import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import type { TimeSlot } from "@/lib/storage";
import { Trash2, Plus, Clock } from "lucide-react";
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

export function TimeSlots() {
  const [timeslots, setTimeslots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<{ startTime: string; endTime: string; slotType: "Class" | "Break" | "Lunch" }>({ startTime: "", endTime: "", slotType: "Class" });
  const [error, setError] = useState("");

  useEffect(() => {
    api.timeslots.list().then(setTimeslots).finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    if (!form.startTime || !form.endTime) { setError("Start and end times are required."); return; }
    if (form.startTime >= form.endTime) { setError("End time must be after start time."); return; }
    try {
      const created = await api.timeslots.create({
        startTime: form.startTime,
        endTime: form.endTime,
        slotType: form.slotType,
      });
      setTimeslots((prev) => [...prev, created]);
      setForm({ startTime: "", endTime: "", slotType: "Class" });
      setShowAdd(false);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to add timeslot");
    }
  };

  const handleDelete = async (id: string) => {
    await api.timeslots.remove(id);
    setTimeslots((prev) => prev.filter((t) => t.id !== id));
    setDeleteId(null);
  };

  if (loading) return <div className="p-8 text-muted-foreground text-sm">Loading...</div>;

  const classSlotsCount = timeslots.filter((t) => t.slotType === "Class").length;
  const breakSlotsCount = timeslots.filter((t) => t.slotType !== "Class").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Time Slots</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Define periods for the daily timetable
            {timeslots.length > 0 && (
              <span className="ml-2 text-xs">
                ({classSlotsCount} class {classSlotsCount === 1 ? "slot" : "slots"}, {breakSlotsCount} {breakSlotsCount === 1 ? "break" : "breaks"})
              </span>
            )}
          </p>
        </div>
        <Button onClick={() => { setShowAdd(true); setError(""); }} className="gap-2" data-testid="button-add-timeslot">
          <Plus className="w-4 h-4" />
          Add Slot
        </Button>
      </div>

      {/* Inline Add Form */}
      {showAdd && (
        <div className="bg-card border border-primary/30 rounded-xl p-4 mb-4 shadow-sm">
          <h3 className="font-semibold text-sm mb-3 text-foreground">New Time Slot</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Start Time</Label>
              <Input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                className="h-8 text-sm"
                data-testid="input-start-time"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">End Time</Label>
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                className="h-8 text-sm"
                data-testid="input-end-time"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Slot Type</Label>
              <Select value={form.slotType} onValueChange={(v) => setForm((f) => ({ ...f, slotType: v as "Class" | "Break" | "Lunch" }))}>
                <SelectTrigger className="h-8 text-sm" data-testid="select-slot-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Class">Class</SelectItem>
                  <SelectItem value="Break">Break</SelectItem>
                  <SelectItem value="Lunch">Lunch</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && <p className="text-destructive text-xs mt-2">{error}</p>}
          <div className="flex gap-2 mt-3 justify-end">
            <Button size="sm" variant="outline" onClick={() => { setShowAdd(false); setError(""); }}>Cancel</Button>
            <Button size="sm" onClick={handleAdd} data-testid="button-save-timeslot">Add Slot</Button>
          </div>
        </div>
      )}

      {timeslots.length === 0 && !showAdd ? (
        <div className="bg-card border border-card-border rounded-xl p-12 text-center shadow-sm">
          <Clock className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No time slots defined yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Add class periods and breaks for the daily schedule</p>
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm" data-testid="table-timeslots">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                {["#", "Start Time", "End Time", "Type", ""].map((h, i) => (
                  <th key={i} className={`text-left px-5 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider ${i === 4 ? "text-right" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {timeslots.map((slot, idx) => (
                <tr key={slot.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-timeslot-${slot.id}`}>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs">{idx + 1}</td>
                  <td className="px-5 py-3.5 font-mono text-foreground font-medium">{slot.startTime}</td>
                  <td className="px-5 py-3.5 font-mono text-foreground">{slot.endTime}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium ${
                      slot.slotType === "Class"
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                        : slot.slotType === "Lunch"
                        ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                        : "bg-muted text-muted-foreground"
                    }`}>{slot.slotType}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(slot.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      data-testid={`button-delete-timeslot-${slot.id}`}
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

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Time Slot?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete this time slot.</AlertDialogDescription>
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
