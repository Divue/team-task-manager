"use client";

import { useSession } from "next-auth/react";
import { Bell, Search } from "lucide-react";

export function Topbar() {
  const { data: session } = useSession();

  return (
    <header className="h-20 border-b border-white/10 glass-card flex items-center justify-between px-8 z-30 sticky top-0">
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects, tasks..."
            className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground"
          />
        </div>
      </div>

      <div className="flex items-center gap-6 ml-4">
        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none">{session?.user?.name || "User"}</p>
            <p className="text-xs text-muted-foreground mt-1">{session?.user?.role || "Member"}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary/80 to-purple-500/80 flex items-center justify-center text-white font-semibold">
            {session?.user?.name?.charAt(0) || "U"}
          </div>
        </div>
      </div>
    </header>
  );
}
