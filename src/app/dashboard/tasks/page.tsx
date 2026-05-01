import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TasksClient } from "./TasksClient";

export default async function TasksPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const tasks = await prisma.task.findMany({
    where: session.user.role === "ADMIN" ? undefined : {
      assigneeId: session.user.id
    },
    include: {
      project: { select: { name: true } },
      assignee: { select: { name: true } }
    },
    orderBy: { dueDate: "asc" },
  });

  // Fetch projects user is part of (or all if ADMIN)
  const projects = await prisma.project.findMany({
    where: session.user.role === "ADMIN" ? undefined : {
      members: { some: { id: session.user.id } }
    },
    select: { id: true, name: true, members: { select: { id: true, name: true } } },
    orderBy: { name: "asc" }
  });

  return <TasksClient initialTasks={tasks} userRole={session.user.role} currentUserId={session.user.id} projects={projects} />;
}
