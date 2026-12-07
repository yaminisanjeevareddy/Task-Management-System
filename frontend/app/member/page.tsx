"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  LogOut,
  CheckCircle,
  Clock,
  ListTodo,
  AlertCircle
} from "lucide-react";

const API = "http://localhost:5000";

type Task = {
  task_id: number;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  progress: number;
  due_date: string | null;
  assigned_to: number;
};

export default function MemberDashboard() {
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      router.push("/login");
      return;
    }

    const currentUser = JSON.parse(savedUser);

    if (currentUser.role === "PROJECT_MANAGER") {
      router.push("/manager");
      return;
    }

    setUser(currentUser);
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.log("Error loading tasks:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateTaskStatus(task: Task, newStatus: string) {
    const newProgress =
      newStatus === "COMPLETED"
        ? 100
        : newStatus === "PENDING"
        ? 0
        : task.progress || 50;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/tasks/${task.task_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          category: task.category,
          priority: task.priority,
          status: newStatus,
          progress: newProgress,
          assigned_to: task.assigned_to,
          due_date: task.due_date
        })
      });

      if (res.ok) {
        fetchTasks();
      } else {
        alert("Unable to update task status");
      }
    } catch {
      alert("Server connection failed");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  const completed = tasks.filter((t) => t.status === "COMPLETED").length;
  const pending = tasks.filter((t) => t.status === "PENDING").length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;

  const columns = [
    { name: "To Do", status: "PENDING" },
    { name: "In Progress", status: "IN_PROGRESS" },
    { name: "Testing", status: "TESTING" },
    { name: "Completed", status: "COMPLETED" }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="flex items-center justify-between border-b bg-white px-6 py-4 md:px-10">
        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <LayoutDashboard size={23} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Task<span className="text-indigo-600">Flow</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="font-semibold text-slate-800">
              {user?.name || "Team Member"}
            </p>
            <p className="text-xs text-slate-500">Team Member</p>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        {/* Heading */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            Member Dashboard
          </h2>
          <p className="mt-2 text-slate-500">
            View your assigned tasks and update your progress.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "My Tasks", value: tasks.length, icon: ListTodo, color: "text-indigo-600" },
            { title: "Completed", value: completed, icon: CheckCircle, color: "text-green-600" },
            { title: "In Progress", value: inProgress, icon: Clock, color: "text-blue-600" },
            { title: "Pending", value: pending, icon: AlertCircle, color: "text-orange-600" }
          ].map((item, index) => (
            <div key={index} className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-slate-500">{item.title}</p>
                <item.icon className={item.color} size={23} />
              </div>
              <h3 className="mt-3 text-3xl font-bold text-slate-800">
                {item.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <Search className="text-slate-400" size={20} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your tasks..."
            className="w-full bg-transparent text-slate-700 outline-none"
          />
        </div>

        {/* Task Board */}
        {loading ? (
          <p className="text-center text-slate-500">Loading tasks...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {columns.map((column) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.status === column.status
              );

              return (
                <div key={column.status} className="rounded-xl bg-slate-100 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-700">
                      {column.name}
                    </h3>
                    <span className="rounded-full bg-white px-3 py-1 text-sm">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <div
                        key={task.task_id}
                        className="rounded-xl bg-white p-4 shadow-sm"
                      >
                        <h4 className="font-semibold text-slate-800">
                          {task.title}
                        </h4>

                        <p className="mt-2 text-sm text-slate-500">
                          {task.description}
                        </p>

                        <div className="mt-4 flex justify-between text-xs text-slate-500">
                          <span>{task.priority}</span>
                          <span>{task.due_date || "No deadline"}</span>
                        </div>

                        <div className="mt-3 h-2 rounded-full bg-slate-100">
                          <div
                            className="h-2 rounded-full bg-indigo-600"
                            style={{ width: `${task.progress || 0}%` }}
                          />
                        </div>

                        <p className="mt-1 text-right text-xs text-slate-500">
                          {task.progress || 0}%
                        </p>

                        {/* Status Selector for Member */}
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateTaskStatus(task, e.target.value)
                          }
                          className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 outline-none"
                        >
                          <option value="PENDING">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="TESTING">Testing</option>
                          <option value="COMPLETED">Completed</option>
                        </select>
                      </div>
                    ))}

                    {columnTasks.length === 0 && (
                      <p className="py-6 text-center text-sm text-slate-400">
                        No tasks
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
