import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DashboardClient } from "./DashboardClient";
import { subDays, startOfDay, endOfDay, format } from "date-fns";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const isAdmin = session.user.role === "ADMIN";

  // Fetch metrics
  const totalProjects = await prisma.project.count();
  const activeProjects = await prisma.project.count({ where: { status: "ACTIVE" } });

  const myTasksCount = await prisma.task.count({
    where: isAdmin ? undefined : { assigneeId: session.user.id },
  });

  const completedTasks = await prisma.task.count({
    where: isAdmin
      ? { status: "COMPLETED" }
      : { assigneeId: session.user.id, status: "COMPLETED" },
  });

  const recentTasks = await prisma.task.findMany({
    where: isAdmin ? undefined : { assigneeId: session.user.id },
    orderBy: { dueDate: "asc" },
    take: 5,
    include: { project: true },
  });

  // Build last-7-days chart data using real completed tasks per day
  const today = new Date();
  const chartData = await Promise.all(
    Array.from({ length: 7 }, (_, i) => {
      const day = subDays(today, 6 - i);
      return prisma.task
        .count({
          where: {
            updatedAt: { gte: startOfDay(day), lte: endOfDay(day) },
            status: "COMPLETED",
            ...(isAdmin ? {} : { assigneeId: session.user.id }),
          },
        })
        .then((count) => ({ name: format(day, "EEE"), tasks: count }));
    })
  );

  const stats = [
    { label: "Total Projects", value: totalProjects.toString() },
    { label: "Active Projects", value: activeProjects.toString() },
    { label: isAdmin ? "All Tasks" : "My Tasks", value: myTasksCount.toString() },
    { label: "Completed", value: completedTasks.toString() },
  ];

  return (
    <DashboardClient
      stats={stats}
      recentTasks={recentTasks}
      userRole={session.user.role}
      chartData={chartData}
    />
  );
}

