import { Bell, CalendarClock, Check, GripVertical, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { formatDue, isOverdue, isToday, toInputDateTime, fromInputDateTime } from "../lib/date";
import { useListItStore } from "../store/listItStore";
import type { Recurrence, Task } from "../types";

export const TaskList = () => {
  const { tasks, tags, search, taskFilter, sortMode, toggleTask, deleteTask, reorderTask, updateTask } = useListItStore();
  const [dragId, setDragId] = useState<string>();
  const [editingId, setEditingId] = useState<string>();

  const visibleTasks = useMemo(() => {
    const needle = search.toLowerCase();
    return tasks
      .filter((task) => task.title.toLowerCase().includes(needle) || task.description.toLowerCase().includes(needle))
      .filter((task) => {
        if (taskFilter === "today") return isToday(task.dueAt) && !task.completed;
        if (taskFilter === "overdue") return isOverdue(task.dueAt, task.completed);
        if (taskFilter === "completed") return task.completed;
        return true;
      })
      .sort((a, b) => {
        if (sortMode === "dueDate") return `${a.dueAt ?? "9999"}`.localeCompare(`${b.dueAt ?? "9999"}`);
        if (sortMode === "createdAt") return b.createdAt.localeCompare(a.createdAt);
        return a.order - b.order;
      });
  }, [tasks, search, taskFilter, sortMode]);

  if (visibleTasks.length === 0) {
    return <div className="empty-state wide">No matching tasks yet. Create one with the New button.</div>;
  }

  return (
    <div className="task-list" aria-label="Tasks">
      {visibleTasks.map((task) => {
        const tag = tags.find((item) => item.id === task.tagId);
        return (
          <article
            key={task.id}
            className={`task-row ${task.completed ? "complete" : ""}`}
            draggable
            onDragStart={() => setDragId(task.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dragId && reorderTask(dragId, task.id)}
          >
            <GripVertical aria-hidden="true" className="drag-handle" />
            <button className="check-button" title="Toggle complete" onClick={() => toggleTask(task.id)}>
              {task.completed && <Check aria-hidden="true" />}
            </button>
            {editingId === task.id ? (
              <TaskInlineEditor task={task} onClose={() => setEditingId(undefined)} />
            ) : (
              <div className="task-main">
                <div className="task-titleline">
                  <strong>{task.title}</strong>
                  {tag && <span className="tag-chip" style={{ "--tag": tag.color } as CSSProperties}>{tag.name}</span>}
                </div>
                {task.description && <p>{task.description}</p>}
                <div className="meta-line">
                  <span className={isOverdue(task.dueAt, task.completed) ? "danger" : ""}>
                    <CalendarClock aria-hidden="true" /> {formatDue(task.dueAt)}
                  </span>
                  {task.reminderAt && <span><Bell aria-hidden="true" /> Reminder</span>}
                  {task.recurrence !== "none" && <span><RotateCcw aria-hidden="true" /> {task.recurrence}</span>}
                </div>
              </div>
            )}
            <div className="row-actions">
              <button className="icon-button" title="Edit task" onClick={() => setEditingId(task.id)}>
                <Pencil aria-hidden="true" />
              </button>
              <button className="icon-button danger-button" title="Delete task" onClick={() => deleteTask(task.id)}>
                <Trash2 aria-hidden="true" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};

const TaskInlineEditor = ({ task, onClose }: { task: Task; onClose: () => void }) => {
  const { tags, updateTask } = useListItStore();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [dueAt, setDueAt] = useState(toInputDateTime(task.dueAt));
  const [recurrence, setRecurrence] = useState<Recurrence>(task.recurrence);
  const [tagId, setTagId] = useState(task.tagId ?? "");

  return (
    <form
      className="inline-editor"
      onSubmit={(event) => {
        event.preventDefault();
        updateTask(task.id, { title, description, dueAt: fromInputDateTime(dueAt), reminderAt: task.reminderAt ? fromInputDateTime(dueAt) : undefined, recurrence, tagId });
        onClose();
      }}
    >
      <input value={title} onChange={(event) => setTitle(event.target.value)} />
      <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
      <div className="field-row">
        <input type="datetime-local" value={dueAt} onChange={(event) => setDueAt(event.target.value)} />
        <select value={tagId} onChange={(event) => setTagId(event.target.value)}>
          <option value="">No tag</option>
          {tags.map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
        </select>
        <select value={recurrence} onChange={(event) => setRecurrence(event.target.value as Recurrence)}>
          <option value="none">Never</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      <div className="button-row">
        <button className="secondary" type="button" onClick={onClose}>Cancel</button>
        <button className="primary-action" type="submit">Save</button>
      </div>
    </form>
  );
};
