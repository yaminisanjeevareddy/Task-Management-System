
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

import {
  LayoutDashboard,
  Search,
  Plus,
  LogOut,
  CheckCircle,
  Clock,
  ListTodo,
  AlertCircle,
  Trash2,
  Pencil,
  Users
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
  member_name: string;
};

export default function ManagerDashboard() {
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      router.push("/login");
      return;
    }

    const currentUser = JSON.parse(savedUser);

    if (currentUser.role !== "PROJECT_MANAGER") {
      router.push("/member");
      return;
    }

    setUser(currentUser);
    fetchTasks();
  }, []);

  // Get all tasks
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

  // Logout
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  // Delete task
  async function deleteTask(id: number) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        fetchTasks();
      } else {
        alert("Unable to delete task");
      }
    } catch {
      alert("Server connection failed");
    }
  }

  // Edit task
  async function editTask(task: Task) {
    const title = window.prompt("Enter task title:", task.title);

    if (title === null || !title.trim()) return;

    const description = window.prompt(
      "Enter description:",
      task.description || ""
    );

    if (description === null) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/tasks/${task.task_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category: task.category,
          priority: task.priority,
          status: task.status,
          progress: task.progress,
          assigned_to: task.assigned_to,
          due_date: task.due_date
        })
      });

      if (res.ok) {
        fetchTasks();
      } else {
        alert("Unable to update task");
      }
    } catch {
      alert("Server connection failed");
    }
  }

  // Search by task title or member name
  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase()) ||
    (task.member_name || "").toLowerCase().includes(search.toLowerCase())
  );

  const completed = tasks.filter(
    t => t.status === "COMPLETED"
  ).length;

  const pending = tasks.filter(
    t => t.status === "PENDING"
  ).length;

  const inProgress = tasks.filter(
    t => t.status === "IN_PROGRESS"
  ).length;

  const testing = tasks.filter(
    t => t.status === "TESTING"
  ).length;

  const columns = [
    { name: "To Do", status: "PENDING", color: "bg-orange-500" },
    { name: "In Progress", status: "IN_PROGRESS", color: "bg-blue-500" },
    { name: "Testing", status: "TESTING", color: "bg-purple-500" },
    { name: "Completed", status: "COMPLETED", color: "bg-green-500" }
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
              {user?.name || "Manager"}
            </p>
            <p className="text-xs text-slate-500">
              Project Manager
            </p>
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
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              Manager Dashboard
            </h2>

            <p className="mt-2 text-slate-500">
              Manage tasks and monitor your team's progress.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={19} />
            Add Task
          </button>

        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            title="Total Tasks"
            value={tasks.length}
            icon={<ListTodo size={23} />}
            color="text-indigo-600"
            bg="bg-indigo-50"
          />

          <StatCard
            title="Completed"
            value={completed}
            icon={<CheckCircle size={23} />}
            color="text-green-600"
            bg="bg-green-50"
          />

          <StatCard
            title="In Progress"
            value={inProgress}
            icon={<Clock size={23} />}
            color="text-blue-600"
            bg="bg-blue-50"
          />

          <StatCard
            title="Pending"
            value={pending}
            icon={<AlertCircle size={23} />}
            color="text-orange-600"
            bg="bg-orange-50"
          />

        </div>

        {/* Testing summary */}
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-purple-100 bg-purple-50 p-4">
          <Clock className="text-purple-600" size={22} />

          <p className="font-medium text-purple-800">
            Tasks currently in Testing:
            <span className="ml-2 font-bold">{testing}</span>
          </p>
        </div>

        {/* Search */}
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

          <Search className="text-slate-400" size={21} />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search task or team member name..."
            className="w-full bg-transparent text-slate-700 outline-none"
          />

        </div>

        {/* Task Board */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

          {columns.map(column => {

            const columnTasks = filteredTasks.filter(
              task => task.status === column.status
            );

            return (
              <div
                key={column.status}
                className="min-h-64 rounded-xl border border-slate-200 bg-slate-100/70 p-4"
              >

                <div className="mb-4 flex items-center justify-between">

                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${column.color}`} />

                    <h3 className="font-semibold text-slate-700">
                      {column.name}
                    </h3>
                  </div>

                  <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-slate-600">
                    {columnTasks.length}
                  </span>

                </div>

                <div className="space-y-4">

                  {columnTasks.map(task => (

                    <div
                      key={task.task_id}
                      className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md"
                    >

                      <div className="mb-3 flex items-start justify-between gap-2">

                        <h4 className="font-semibold text-slate-800">
                          {task.title}
                        </h4>

                        <span className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          task.priority === "HIGH"
                            ? "bg-red-50 text-red-600"
                            : task.priority === "MEDIUM"
                            ? "bg-yellow-50 text-yellow-700"
                            : "bg-green-50 text-green-700"
                        }`}>
                          {task.priority}
                        </span>

                      </div>

                      <p className="mb-3 text-sm text-slate-500">
                        {task.description || "No description"}
                      </p>

                      <div className="mb-3 flex items-center gap-2 text-sm text-indigo-600">
                        <Users size={16} />
                        {task.member_name || `Member #${task.assigned_to}`}
                      </div>

                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{task.category}</span>
                        <span>{task.due_date || "No deadline"}</span>
                      </div>

                      {/* Progress */}
                      <div className="mt-4">

                        <div className="mb-2 flex justify-between text-xs">
                          <span className="font-medium text-slate-600">
                            Progress
                          </span>

                          <span className="font-semibold text-indigo-600">
                            {task.progress || 0}%
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{
                              width: `${task.progress || 0}%`
                            }}
                          />
                        </div>

                      </div>

                      {/* Actions */}
                      <div className="mt-4 flex justify-end gap-2 border-t pt-3">

                        <button
                          onClick={() => editTask(task)}
                          className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-100"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => deleteTask(task.task_id)}
                          className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>

                      </div>

                    </div>

                  ))}

                  {columnTasks.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-400">
                      No tasks here
                    </div>
                  )}

                </div>
              </div>
            );
          })}

        </div>

        {/* Loading */}
        {loading && (
          <p className="mt-6 text-center text-slate-500">
            Loading tasks...
          </p>
        )}

        {!loading && filteredTasks.length === 0 && (
          <p className="mt-6 text-center text-slate-500">
            No matching tasks found.
          </p>
        )}

      </main>

      {/* Add Task Modal */}
      {showModal && (
        <Modal
          close={() => setShowModal(false)}
          refresh={fetchTasks}
        />
      )}

    </div>
  );
}


// Statistics Card
function StatCard({ title, value, icon, color, bg }: any) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-lg p-3 ${bg} ${color}`}>
          {icon}
        </div>

      </div>

      <h3 className="mt-3 text-3xl font-bold text-slate-800">
        {value}
      </h3>

    </div>
  );
}
