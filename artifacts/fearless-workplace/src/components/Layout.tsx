import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { User, LogOut, Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLogoutUser } from "@workspace/api-client-react";
import { InAppBrowserBanner } from "./InAppBrowserBanner";
import { RatingWidget } from "./RatingWidget";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { mutate: doLogout } = useLogoutUser();

  const handleLogout = () => {
    // Always clear session locally — don't wait for API (Instagram browser can block it)
    logout();
    // Also fire the API call in the background, but don't depend on it
    doLogout(undefined, {});
  };

  const navItems = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Library", href: "/library" },
    { label: "Assessment", href: "/assessment" },
    { label: "My Results", href: "/my-results" },
    { label: "A-Z Index", href: "/az-index" },
    { label: "Skill Builder", href: "/skill-builder" },
    { label: "Skills Self-Check", href: "/psi-assessment" },
    ...(user?.isAdmin ? [{ label: "⭐ Feedback", href: "/feedback" }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <InAppBrowserBanner />
      {user && <RatingWidget />}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href={user ? "/dashboard" : "/"} className="flex items-center hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Fearless Workplace" className="h-14 w-auto" />
          </Link>

          {user && (
            <>
              <nav className="hidden md:flex items-center gap-6">
                {navItems.map(item => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={`text-sm font-medium transition-colors ${
                      location === item.href ? "text-primary" : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="hidden md:flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground border-r border-white/10 pr-4">
                  <User className="w-4 h-4" />
                  <span>{user.name}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-white">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>

              <button 
                className="md:hidden p-2 text-muted-foreground hover:text-white"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </>
          )}
          
          {!user && location !== "/login" && location !== "/payment-success" && (
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                Log in
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {isMobileMenuOpen && user && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-background border-b border-white/5"
            >
              <nav className="flex flex-col p-4 gap-4">
                {navItems.map(item => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-sm font-medium p-2 rounded-md ${
                      location === item.href ? "bg-white/5 text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="h-px bg-white/5 my-2" />
                <button 
                  onClick={handleLogout}
                  className="text-sm font-medium p-2 text-muted-foreground flex items-center text-left"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout ({user.name})
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8">
        {children}
      </main>
      
      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-white/5 mt-auto">
        <p>© {new Date().getFullYear()} Fearless Workplace Navigator. All rights reserved.</p>
      </footer>
    </div>
  );
}
