import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      
      <div className="z-10 flex flex-col items-center justify-center text-center space-y-6 max-w-md p-8 glass-card rounded-2xl relative">
        <div className="absolute inset-0 rounded-2xl ring-1 ring-white/10" />
        
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-4 relative z-10">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold tracking-tight mb-2">404</h1>
          <h2 className="text-xl font-semibold mb-2">Page Not Found</h2>
          <p className="text-muted-foreground">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <Link 
          href="/" 
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg py-2.5 px-6 flex items-center justify-center transition-all mt-4 relative z-10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
