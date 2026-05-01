"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { CheckCircle2, Clock, AlertCircle, CheckSquare } from "lucide-react";
import Link from "next/link";


export function DashboardClient({ stats, recentTasks, userRole, chartData }: any) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard overview</h1>
        <p className="text-muted-foreground">Here's what's happening with your projects today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat: any, index: number) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="glass-card p-6 rounded-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <p className="text-muted-foreground text-sm font-medium mb-2">{stat.label}</p>
            <p className="text-4xl font-bold">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5"
        >
          <h2 className="text-lg font-semibold mb-6">Productivity Trend</h2>
          <div className="h-[300px] w-full" style={{ minHeight: 300 }}>
            <ResponsiveContainer width="100%" height="100%" minHeight={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.5)" tick={{fill: 'rgba(255,255,255,0.5)'}} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#e4e4e7' }}
                />
                <Area type="monotone" dataKey="tasks" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Upcoming Tasks</h2>
            <Link href="/dashboard/tasks" className="text-sm text-primary hover:text-primary/80">View all</Link>
          </div>
          
          <div className="space-y-4 flex-1 overflow-auto">
            {recentTasks.length > 0 ? recentTasks.map((task: any) => (
              <div key={task.id} className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-sm text-foreground mb-1">{task.title}</h3>
                    <p className="text-xs text-muted-foreground">{task.project.name}</p>
                  </div>
                  {task.status === "COMPLETED" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : task.status === "TODO" ? (
                    <AlertCircle className="w-4 h-4 text-yellow-500" />
                  ) : (
                    <Clock className="w-4 h-4 text-blue-500" />
                  )}
                </div>
                {task.dueDate && (
                  <div className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    {format(new Date(task.dueDate), "MMM dd, yyyy")}
                  </div>
                )}
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                <CheckSquare className="w-12 h-12 mb-3 opacity-20" />
                <p>No upcoming tasks</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
