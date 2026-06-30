import { ListPlus, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { fromInputDateTime } from "../lib/date";
import { useListItStore } from "../store/listItStore";
import type { Recurrence } from "../types";

export const TaskComposer = ({ onClose, initialMode }: { onClose: () => void; initialMode: "tasks" | "checklists" }) => {
  const { tags, addTask, addChecklist } = useListItStore();
  const [mode, setMode] = useState(initialMode);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [reminder, setReminder] = useState(true);
  const [recurrence, setRecurrence] = useState<Recurrence>("none");
  const [customIntervalDays, setCustomIntervalDays] = useState(3);
  const [tagId, setTagId] = useState("");
  const [items, setItems] = useState("Passport\nCharger\nMedication");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "tasks") {
      addTask({
        title,
        description,
        dueAt: fromInputDateTime(dueAt),
        reminderAt: reminder ? fromInputDateTime(dueAt) : undefined,
        recurrence,
        customIntervalDays,
        tagId: tagId || undefined
      });
    } else {
      addChecklist({ name: title, items: items.split("\n").map((item) => item.trim()) });
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel" role="dialog" aria-modal="true" aria-label="Create item">
        <div className="modal-head">
          <div>
            <p>Create</p>
            <h2>{mode === "tasks" ? "New task" : "New checklist"}</h2>
          </div>
          <button className="icon-button" title="Close" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="segmented">
          <button className={mode === "tasks" ? "active" : ""} onClick={() => setMode("tasks")}>Task</button>
          <button className={mode === "checklists" ? "active" : ""} onClick={() => setMode("checklists")}>Checklist</button>
        </div>
        <form className="form-grid" onSubmit={submit}>
          <label>
            {mode === "tasks" ? "Task title" : "Checklist name"}
            <input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder={mode === "tasks" ? "Pay electricity bill" : "Packing"} />
          </label>
          {mode === "tasks" ? (
            <>
              <label>
                Description
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional notes" />
              </label>
              <div className="field-row">
                <label>
                  Due date and time
                  <input type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} />
                </label>
                <label>
                  Tag
                  <select value={tagId} onChange={(event) => setTagId(event.target.value)}>
                    <option value="">None</option>
                    {tags.map((tag) => (
                      <option key={tag.id} value={tag.id}>{tag.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="field-row">
                <label>
                  Repeat
                  <select value={recurrence} onChange={(event) => setRecurrence(event.target.value as Recurrence)}>
                    <option value="none">Never</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="custom">Every N days</option>
                  </select>
                </label>
                {recurrence === "custom" && (
                  <label>
                    Days
                    <input type="number" min="1" value={customIntervalDays} onChange={(event) => setCustomIntervalDays(Number(event.target.value))} />
                  </label>
                )}
              </div>
              <label className="toggle-row">
                <span>
                  <strong>One-time reminder</strong>
                  <small>Uses the due date and time</small>
                </span>
                <input type="checkbox" checked={reminder} onChange={(event) => setReminder(event.target.checked)} disabled={!dueAt} />
              </label>
            </>
          ) : (
            <label>
              Items
              <textarea rows={8} value={items} onChange={(event) => setItems(event.target.value)} />
            </label>
          )}
          <button className="primary-action full" type="submit">
            <ListPlus aria-hidden="true" /> Save
          </button>
        </form>
      </section>
    </div>
  );
};
