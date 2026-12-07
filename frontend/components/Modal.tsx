
"use client";

import { useEffect, useState } from "react";
import { X, Plus } from "lucide-react";

const API = "http://localhost:5000";

export default function Modal({ close, refresh }: {
  close: () => void;
  refresh: () => void;
}) {
  const [members, setMembers] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("UI Design");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMembers() {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API}/members`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!res.ok) {
          throw new Error("Could not load team members");
        }

        const data = await res.json();
        setMembers(data);
      } catch (err) {
        setError("Unable to load team members.");
      }
    }

    loadMembers();
  }, []);

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category,
          priority,
          due_date: dueDate || null,
          assigned_to: Number(assignedTo)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Task creation failed");
      }

      await refresh();
      close();

    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Create New Task
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Assign a task to a team member
            </p>
          </div>

          <button
            type="button"
            onClick={close}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <form onSubmit={createTask} className="space-y-4">

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Task Title
            </label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter task title"
              className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the task..."
              rows={3}
              className="w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3"
              >
                <option>UI Design</option>
                <option>Development</option>
                <option>Testing</option>
                <option>Documentation</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                className="w-full rounded-lg border border-slate-200 p-3"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-3"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Assign To
            </label>
            <select
              required
              value={assignedTo}
              onChange={e => setAssignedTo(e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-3"
            >
              <option value="">Select a team member</option>

              {members.map(member => (
                <option key={member.user_id} value={member.user_id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>

            {members.length === 0 && (
              <p className="mt-1 text-xs text-orange-600">
                No team members found.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || members.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            {loading ? "Creating..." : "Create Task"}
          </button>

        </form>

      </div>
    </div>
  );
}
