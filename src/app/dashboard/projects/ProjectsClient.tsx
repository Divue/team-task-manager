"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { Plus, MoreVertical, Calendar, CheckSquare, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function ProjectsClient({ initialProjects, userRole, allUsers }: any) {
  const router = useRouter();
  const projects = initialProjects;
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          priority,
          deadline: deadline || undefined,
          memberIds: selectedMembers,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create project");
      }

      // Refresh page to get new project data with relations
      setIsModalOpen(false);
      router.refresh();
      
      // Reset form
      setName("");
      setDescription("");
      setPriority("MEDIUM");
      setDeadline("");
      setSelectedMembers([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const [actionProjectId, setActionProjectId] = useState<string | null>(null);

  const updateProjectStatus = async (projectId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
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
      setActionProjectId(null);
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!confirm("Are you sure you want to delete this project? All associated tasks will be removed.")) return;
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setActionProjectId(null);
    }
  };

  const toggleMember = (id: string) => {
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter(m => m !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Projects</h1>
          <p className="text-muted-foreground">Manage and track your team's projects.</p>
        </div>
        
        {userRole === "ADMIN" && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg py-2.5 px-4 flex items-center justify-center transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.map((project: any, index: number) => {
          const completedTasks = project.tasks.filter((t: any) => t.status === "COMPLETED").length;
          const totalTasks = project.tasks.length;
          const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="glass-card rounded-2xl p-6 border border-white/5 relative group"
            >
              <div className="absolute top-4 right-4">
                <button 
                  onClick={() => setActionProjectId(actionProjectId === project.id ? null : project.id)}
                  className="p-1.5 text-muted-foreground hover:text-foreground rounded-md hover:bg-white/10 transition-colors"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
                {actionProjectId === project.id && userRole === "ADMIN" && (
                  <div className="absolute right-0 top-full mt-1 w-40 glass-card rounded-lg border border-white/10 shadow-xl overflow-hidden z-50 p-1 flex flex-col items-start">
                    {project.status !== "ACTIVE" && (
                      <button onClick={() => updateProjectStatus(project.id, "ACTIVE")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Mark Active</button>
                    )}
                    {project.status !== "ON_HOLD" && (
                      <button onClick={() => updateProjectStatus(project.id, "ON_HOLD")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Put On Hold</button>
                    )}
                    {project.status !== "COMPLETED" && (
                      <button onClick={() => updateProjectStatus(project.id, "COMPLETED")} className="w-full text-left px-3 py-1.5 text-sm hover:bg-white/10 rounded">Mark Completed</button>
                    )}
                    <button onClick={() => deleteProject(project.id)} className="w-full text-left px-3 py-1.5 text-sm text-red-500 hover:bg-red-500/10 rounded mt-1 border-t border-white/5">Delete Project</button>
                  </div>
                )}
                {actionProjectId === project.id && userRole !== "ADMIN" && (
                  <div className="absolute right-0 top-full mt-1 w-40 glass-card rounded-lg border border-white/10 shadow-xl overflow-hidden z-50 p-1 flex flex-col items-start">
                    <p className="w-full text-left px-3 py-1.5 text-xs text-muted-foreground">Admin only actions</p>
                  </div>
                )}
              </div>

              <div className="mb-4 pr-8">
                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mb-3 ${
                  project.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-500" :
                  project.status === "COMPLETED" ? "bg-blue-500/10 text-blue-500" :
                  "bg-orange-500/10 text-orange-500"
                }`}>
                  {project.status}
                </span>
                <h3 className="text-xl font-semibold mb-1 truncate">{project.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                  {project.description || "No description provided."}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500 ease-out" 
                      style={{ width: `${progress}%` }} 
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4" />
                      {completedTasks}/{totalTasks}
                    </div>
                    {project.deadline && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(project.deadline), "MMM d")}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex -space-x-2">
                    {project.members.slice(0, 3).map((member: any) => (
                      <div 
                        key={member.id} 
                        className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 border-2 border-[#18181b] flex items-center justify-center text-[10px] text-white font-medium shadow-sm"
                        title={member.name}
                      >
                        {member.name.charAt(0)}
                      </div>
                    ))}
                    {project.members.length > 3 && (
                      <div className="w-7 h-7 rounded-full bg-secondary border-2 border-[#18181b] flex items-center justify-center text-[10px] text-muted-foreground font-medium shadow-sm">
                        +{project.members.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* New Project Modal */}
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
              
              <h2 className="text-xl font-bold mb-6">Create New Project</h2>
              
              {error && (
                <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Project Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                    placeholder="e.g. Website Redesign"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none h-24 resize-none"
                    placeholder="Project details..."
                  />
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
                    <label className="block text-sm font-medium mb-1">Deadline</label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-3 text-sm focus:ring-2 focus:ring-primary/50 outline-none [color-scheme:dark]"
                    />
                  </div>
                </div>

                {allUsers && allUsers.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Assign Members</label>
                    <div className="max-h-32 overflow-y-auto space-y-1 bg-black/20 border border-white/10 rounded-lg p-2">
                      {allUsers.map((user: any) => (
                        <label key={user.id} className="flex items-center gap-2 p-2 hover:bg-white/5 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedMembers.includes(user.id)}
                            onChange={() => toggleMember(user.id)}
                            className="rounded border-white/10 bg-black/20 text-primary"
                          />
                          <span className="text-sm">{user.name} <span className="text-muted-foreground text-xs">({user.email})</span></span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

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
                    Create Project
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
