import { Bell, CheckCircle2, Cloud, ListChecks, Moon, Plus, Search, Sun, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AuthPanel } from "./components/AuthPanel";
import { ChecklistBoard } from "./components/ChecklistBoard";
import { NotificationCenter } from "./components/NotificationCenter";
import { TaskComposer } from "./components/TaskComposer";
import { TaskList } from "./components/TaskList";
import { useListItStore } from "./store/listItStore";

type View = "tasks" | "checklists";

export const App = () => {
  const [view, setView] = useState<View>("tasks");
  const [showComposer, setShowComposer] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const {
    theme,
    setTheme,
    profile,
    search,
    setSearch,
    taskFilter,
    setTaskFilter,
    sortMode,
    setSortMode,
    syncStatus,
    simulateSync,
    toast,
    clearToast,
    undoDeleteTask,
    tasks,
    checklists
  } = useListItStore();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 5000);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  useEffect(() => {
    const timer = window.setInterval(simulateSync, 300_000);
    window.addEventListener("focus", simulateSync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", simulateSync);
    };
  }, [simulateSync]);

  const dueTodayCount = useMemo(
    () => tasks.filter((task) => task.dueAt && new Date(task.dueAt).toDateString() === new Date().toDateString() && !task.completed).length,
    [tasks]
  );

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Primary">
        <div className="brand">
          <CheckCircle2 aria-hidden="true" />
          <div>
            <strong>ListIt</strong>
            <span>{profile.mode === "guest" ? "Guest mode" : profile.email}</span>
          </div>
        </div>

        <nav className="nav-stack">
          <button className={view === "tasks" ? "active" : ""} onClick={() => setView("tasks")}>
            <CheckCircle2 aria-hidden="true" /> Tasks
          </button>
          <button className={view === "checklists" ? "active" : ""} onClick={() => setView("checklists")}>
            <ListChecks aria-hidden="true" /> Checklists
          </button>
        </nav>

        <div className="sidebar-meta">
          <div>
            <span>Tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div>
            <span>Due today</span>
            <strong>{dueTodayCount}</strong>
          </div>
          <div>
            <span>Lists</span>
            <strong>{checklists.length}</strong>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <label className="searchbox">
            <Search aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks and checklist items" />
          </label>
          <div className="toolbar">
            <button title="Sync" onClick={simulateSync} className="icon-button">
              <Cloud aria-hidden="true" />
              <span className="visually-hidden">Sync</span>
            </button>
            <button title="Notifications" onClick={() => setShowNotifications(true)} className="icon-button">
              <Bell aria-hidden="true" />
              <span className="visually-hidden">Notifications</span>
            </button>
            <button title="Account" onClick={() => setShowAuth(true)} className="icon-button">
              <UserRound aria-hidden="true" />
              <span className="visually-hidden">Account</span>
            </button>
            <button title="Toggle theme" onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="icon-button">
              {theme === "light" ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
              <span className="visually-hidden">Toggle theme</span>
            </button>
            <button className="primary-action" onClick={() => setShowComposer(true)}>
              <Plus aria-hidden="true" /> New
            </button>
          </div>
        </header>

        <div className="content-head">
          <div>
            <p>{syncStatus === "local" ? "Stored locally" : syncStatus === "syncing" ? "Syncing..." : "Synced"}</p>
            <h1>{view === "tasks" ? "Today and next" : "Reusable checklists"}</h1>
          </div>
          {view === "tasks" && (
            <div className="filters" aria-label="Task filters">
              {(["all", "today", "overdue", "completed"] as const).map((filter) => (
                <button key={filter} className={taskFilter === filter ? "active" : ""} onClick={() => setTaskFilter(filter)}>
                  {filter}
                </button>
              ))}
              <select value={sortMode} onChange={(event) => setSortMode(event.target.value as typeof sortMode)} aria-label="Sort tasks">
                <option value="manual">Manual</option>
                <option value="dueDate">Due date</option>
                <option value="createdAt">Created</option>
              </select>
            </div>
          )}
        </div>

        {view === "tasks" ? <TaskList /> : <ChecklistBoard />}
      </section>

      {showComposer && <TaskComposer onClose={() => setShowComposer(false)} initialMode={view} />}
      {showAuth && <AuthPanel onClose={() => setShowAuth(false)} />}
      {showNotifications && <NotificationCenter onClose={() => setShowNotifications(false)} />}
      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
          {toast.includes("Undo") && <button onClick={undoDeleteTask}>Undo</button>}
        </div>
      )}
    </main>
  );
};
