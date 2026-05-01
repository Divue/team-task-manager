"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Plus, Clock, AlertCircle, CheckCircle2, MoreHorizontal, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function TasksClient({ initialTasks, userRole, currentUserId, projects }: any) {
  const router = useRouter();
  const tasks = initialTasks;
  const [filter, setFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [assigneeId, setAssigneeId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredTasks = tasks.filter((task: any) => {
    if (filter === "ALL") return true;
    return task.status === filter;
  });

  const availableAssignees = projects.find((p: any) => p.id === projectId)?.members || [];

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
          dueDate: dueDate || undefined,
          projectId,
          assigneeId: assigneeId || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create task");
      }

      setIsModalOpen(false);
      router.refresh();

      // Reset form
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setDueDate("");
      setAssigneeId("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setActionTaskId(null);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setActionTaskId(null);
    }
  };

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks and priorities.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-black/20 p-1 rounded-lg border border-white/5">
            {["ALL", "TODO", "IN_PROGRESS", "COMPLETED"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                  filter === status 
                    ? "bg-white/10 text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {status === "IN_PROGRESS" ? "IN PROGRESS" : status}
              </button>
            ))}
          </div>

          {(userRole === "ADMIN") && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg py-2.5 px-4 flex items-center justify-center transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </button>
          )}
        </div>
      </div>

      <div className="bg-black/20 rounded-2xl border border-white/5 overflow-visible">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-5">Task</div>
          <div className="col-span-2">Project</div>
          <div className="col-span-2">Assignee</div>
          <div className="col-span-2">Due Date</div>
          <div className="col-span-1 text-right">Action</div>
        </div>
        
        <div className="divide-y divide-white/5">
          {filteredTasks.length > 0 ? filteredTasks.map((task: any, index: number) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-white/[0.02] transition-colors group relative"
            >
              <div className="col-span-5 flex items-center gap-3">
                {task.status === "COMPLETED" ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                ) : task.status === "IN_PROGRESS" ? (
                  <Clock className="w-5 h-5 text-blue-500 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                )}
                <div>
                  <h4 className="text-sm font-medium text-foreground">{task.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      task.priority === "HIGH" ? "bg-red-500/10 text-red-500" :
                      task.priority === "MEDIUM" ? "bg-yellow-500/10 text-yellow-500" :
                      "bg-blue-500/10 text-blue-500"
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
              <div className="col-span-2 text-sm text-muted-foreground truncate">
                {task.project.name}
              </div>
              <div className="col-span-2 flex items-center gap-2">
                {task.assignee ? (
                  <>
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-[10px] text-white">
                      {task.assignee.name.charAt(0)}
                    </div>
                    <span className="text-sm text-muted-foreground truncate">{task.assignee.name}</span>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground italic">Unassigned</span>
                )}
              </div>
              <div className="col-span-2 text-sm text-muted-foreground">
                {task.dueDate ? format(new Date(task.dueDate), "MMM dd, yyyy") : "-"}
              </div>
              <div className="col-span-1 text-right relative">
                {(userRole === "ADMIN" || currentUserId === task.assigneeId) && (
                  <>
                    <button 
                      onClick={() => setActionTaskId(actionTaskId === task.id ? null : task.id)}
                      className="p-1.5 text-muted-foreground hover:text-foreground opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity rounded-md hover:bg-white/10"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    
                    {actionTaskId === task.id && (
                      <div className="absolute right-0 top-full mt-1 w-40 glass-card rounded-lg border border-white/10 shadow-xl overflow-hidden z-50 p-1 flex flex-col items-start">
                        {task.status !== "TODO" && (
                          <button onClick={() => updateTaskStatus(task.id, "TODO")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Mark as Todo</button>
                        )}
                        {task.status !== "IN_PROGRESS" && (
                          <button onClick={() => updateTaskStatus(task.id, "IN_PROGRESS")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Mark In Progress</button>
                        )}
                        {task.status !== "COMPLETED" && (
                          <button onClick={() => updateTaskStatus(task.id, "COMPLETED")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Mark Completed</button>
                        )}
                        {userRole === "ADMIN" && (
                          <button onClick={() => deleteTask(task.id)} className="w-full text-left px-3 py-1.5 text-sm text-red-500 hover:bg-red-500/10 rounded mt-1 border-t border-white/5">Delete Task</button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )) : (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
              <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
              <p>No tasks found for this filter.</p>
            </div>
          )}
        </div>
      </div>

      {/* New Task Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-lg rounded-2xl p-6 border border-white/10 relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
              
              <h2 className="text-xl font-bold mb-6">Create New Task</h2>
              
              {error && (
                <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                    placeholder="e.g. Design Mockups"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none h-20 resize-none"
                    placeholder="Task details..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Project</label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => {
                      setProjectId(e.target.value);
                      setAssigneeId("");
                    }}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  >
                    {projects.map((p: any) => (
                      <option key={p.id} value={p.id} className="bg-[#18181b]">{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                    >
                      <option value="LOW" className="bg-[#18181b]">Low</option>
                      <option value="MEDIUM" className="bg-[#18181b]">Medium</option>
                      <option value="HIGH" className="bg-[#18181b]">High</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Assignee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  >
                    <option value="" className="bg-[#18181b]">Unassigned</option>
                    {availableAssignees.map((user: any) => (
                      <option key={user.id} value={user.id} className="bg-[#18181b]">{user.name}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
