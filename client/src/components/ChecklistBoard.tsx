import { Copy, GripVertical, Plus, RotateCcw, Trash2 } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useListItStore } from "../store/listItStore";
import type { Checklist } from "../types";

export const ChecklistBoard = () => {
  const { checklists, search } = useListItStore();
  const needle = search.toLowerCase();
  const visible = useMemo(
    () => checklists.filter((list) => list.name.toLowerCase().includes(needle) || list.items.some((item) => item.title.toLowerCase().includes(needle))),
    [checklists, needle]
  );

  if (visible.length === 0) {
    return <div className="empty-state wide">No checklists yet. Create one for groceries, packing, or repeatable routines.</div>;
  }

  return (
    <div className="checklist-grid">
      {visible.map((checklist) => <ChecklistCard key={checklist.id} checklist={checklist} />)}
    </div>
  );
};

const ChecklistCard = ({ checklist }: { checklist: Checklist }) => {
  const { addChecklistItem, toggleChecklistItem, removeChecklistItem, resetChecklist, duplicateChecklist, reorderChecklistItem } = useListItStore();
  const [title, setTitle] = useState("");
  const [dragId, setDragId] = useState<string>();
  const completed = checklist.items.filter((item) => item.completed).length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    addChecklistItem(checklist.id, title);
    setTitle("");
  };

  return (
    <article className="checklist-card">
      <header>
        <div>
          <h2>{checklist.name}</h2>
          <p>{completed} of {checklist.items.length} complete</p>
        </div>
        <div className="row-actions">
          <button className="icon-button" title="Duplicate" onClick={() => duplicateChecklist(checklist.id)}>
            <Copy aria-hidden="true" />
          </button>
          <button className="icon-button" title="Reset" onClick={() => resetChecklist(checklist.id)}>
            <RotateCcw aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${checklist.items.length ? (completed / checklist.items.length) * 100 : 0}%` }} />
      </div>
      <div className="checklist-items">
        {checklist.items.map((item) => (
          <div
            key={item.id}
            className={`checklist-item ${item.completed ? "complete" : ""}`}
            draggable
            onDragStart={() => setDragId(item.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dragId && reorderChecklistItem(checklist.id, dragId, item.id)}
          >
            <GripVertical aria-hidden="true" />
            <label>
              <input type="checkbox" checked={item.completed} onChange={() => toggleChecklistItem(checklist.id, item.id)} />
              <span>{item.title}</span>
            </label>
            <button className="icon-button danger-button" title="Remove item" onClick={() => removeChecklistItem(checklist.id, item.id)}>
              <Trash2 aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <form className="add-item-row" onSubmit={submit}>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add item" />
        <button className="icon-button" title="Add item" type="submit">
          <Plus aria-hidden="true" />
        </button>
      </form>
    </article>
  );
};
