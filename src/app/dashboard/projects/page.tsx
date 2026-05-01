import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ProjectsClient } from "./ProjectsClient";

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  // Admin can see all projects, member can see assigned projects
  const projects = await prisma.project.findMany({
    where: session.user.role === "ADMIN" ? undefined : {
      members: {
        some: { id: session.user.id }
      }
    },
    include: {
      members: { select: { id: true, name: true, email: true } },
      tasks: { select: { id: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  let allUsers: any[] = [];
  if (session.user.role === "ADMIN") {
    allUsers = await prisma.user.findMany({
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" }
    });
  }

  return <ProjectsClient initialProjects={projects} userRole={session.user.role} allUsers={allUsers} />;
}
