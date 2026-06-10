import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Layout } from "./components/Layout";
import NotFound from "@/pages/not-found";

// Pages
import LandingPage from "./pages/landing";
import LoginPage from "./pages/login";
import PaymentSuccessPage from "./pages/payment-success";
import RegisterPage from "./pages/register";
import DashboardPage from "./pages/dashboard";
import AssessmentPage from "./pages/assessment";
import LibraryPage from "./pages/library";
import PatternDetailPage from "./pages/pattern-detail";
import AzIndexPage from "./pages/az-index";
import MyResultsPage from "./pages/my-results";
import PoliticalSkillBuilderPage from "./pages/political-skill-builder";
import PoliticalSkillDetailPage from "./pages/political-skill-detail";
import PsiAssessmentPage from "./pages/psi-assessment";
import FeedbackPage from "./pages/feedback";

// Setup global fetch interceptor to inject Authorization header
const originalFetch = window.fetch;
window.fetch = async (input, init = {}) => {
  const token = localStorage.getItem("fearless_token");
  if (token) {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    init = { ...init, headers };
  }
  return originalFetch(input, init);
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Wrapper for protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register" component={RegisterPage} />
        <Route path="/payment-success" component={PaymentSuccessPage} />
        
        <Route path="/dashboard">
          <ProtectedRoute component={DashboardPage} />
        </Route>
        
        <Route path="/assessment">
          <ProtectedRoute component={AssessmentPage} />
        </Route>
        
        <Route path="/library">
          <ProtectedRoute component={LibraryPage} />
        </Route>
        
        <Route path="/library/pattern/:slug">
          <ProtectedRoute component={PatternDetailPage} />
        </Route>
        
        <Route path="/az-index">
          <ProtectedRoute component={AzIndexPage} />
        </Route>

        <Route path="/my-results">
          <ProtectedRoute component={MyResultsPage} />
        </Route>

        <Route path="/skill-builder">
          <ProtectedRoute component={PoliticalSkillBuilderPage} />
        </Route>

        <Route path="/skill-builder/:slug">
          <ProtectedRoute component={PoliticalSkillDetailPage} />
        </Route>

        <Route path="/psi-assessment">
          <ProtectedRoute component={PsiAssessmentPage} />
        </Route>

        <Route path="/feedback">
          <ProtectedRoute component={FeedbackPage} />
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
