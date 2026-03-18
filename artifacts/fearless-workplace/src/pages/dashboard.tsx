import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { ClipboardList, BookOpen, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 py-8">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-display font-bold mb-2">Hello, {user?.name?.split(' ')[0] || 'there'}.</h1>
        <p className="text-lg text-muted-foreground">What would you like to do today?</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <Link href="/assessment">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer h-full p-8 rounded-3xl bg-gradient-to-br from-white/5 to-transparent border border-white/10 hover:border-white/20 transition-colors"
          >
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
              <ClipboardList className="w-7 h-7 text-white group-hover:text-primary transition-colors" />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-3">Take the Assessment</h2>
            <p className="text-muted-foreground mb-8">
              Answer 15 quick questions to identify the specific toxic behaviors affecting your workplace.
            </p>
            <div className="flex items-center text-sm font-medium text-white group-hover:text-primary transition-colors">
              Start Assessment <ChevronRight className="ml-1 w-4 h-4" />
            </div>
          </motion.div>
        </Link>

        <Link href="/library">
          <motion.div 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group cursor-pointer h-full p-8 rounded-3xl bg-gradient-to-br from-white/5 to-transparent border border-white/10 hover:border-white/20 transition-colors"
          >
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
              <BookOpen className="w-7 h-7 text-white group-hover:text-primary transition-colors" />
            </div>
            <h2 className="text-2xl font-display font-semibold mb-3">Browse the Library</h2>
            <p className="text-muted-foreground mb-8">
              Explore all 80+ documented behaviors, actionable scripts, and defense strategies.
            </p>
            <div className="flex items-center text-sm font-medium text-white group-hover:text-primary transition-colors">
              Open Library <ChevronRight className="ml-1 w-4 h-4" />
            </div>
          </motion.div>
        </Link>
      </div>
    </div>
  );
}
