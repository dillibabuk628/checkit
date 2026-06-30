import { BellRing, Clock3, X } from "lucide-react";
import { useListItStore } from "../store/listItStore";
import { formatDue } from "../lib/date";

export const NotificationCenter = ({ onClose }: { onClose: () => void }) => {
  const { tasks, profile, toggleDailyDigest, updateTask } = useListItStore();
  const reminders = tasks.filter((task) => task.reminderAt && !task.completed).sort((a, b) => `${a.reminderAt}`.localeCompare(`${b.reminderAt}`));

  const snooze = (taskId: string, minutes: number) => {
    const reminderAt = new Date(Date.now() + minutes * 60_000).toISOString();
    updateTask(taskId, { reminderAt });
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel compact" role="dialog" aria-modal="true" aria-label="Notifications">
        <div className="modal-head">
          <div>
            <p>Reminders</p>
            <h2>Notification center</h2>
          </div>
          <button className="icon-button" title="Close" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <label className="toggle-row">
          <span>
            <strong>Daily digest</strong>
            <small>Summary of today's tasks</small>
          </span>
          <input type="checkbox" checked={profile.dailyDigest} onChange={toggleDailyDigest} />
        </label>
        <div className="notification-list">
          {reminders.length === 0 && <p className="empty-state">No task reminders scheduled.</p>}
          {reminders.map((task) => (
            <article className="notification-item" key={task.id}>
              <BellRing aria-hidden="true" />
              <div>
                <strong>{task.title}</strong>
                <span>{formatDue(task.reminderAt)}</span>
                <div className="snooze-row">
                  <button onClick={() => snooze(task.id, 15)}>
                    <Clock3 aria-hidden="true" /> 15m
                  </button>
                  <button onClick={() => snooze(task.id, 60)}>1h</button>
                  <button onClick={() => snooze(task.id, 1440)}>Tomorrow</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
