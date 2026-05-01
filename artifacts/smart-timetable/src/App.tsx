import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { Rooms } from "@/pages/Rooms";
import { Sections } from "@/pages/Sections";
import { Subjects } from "@/pages/Subjects";
import { FacultyPage } from "@/pages/Faculty";
import { TimeSlots } from "@/pages/TimeSlots";
import { Generate } from "@/pages/Generate";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/rooms" component={Rooms} />
        <Route path="/sections" component={Sections} />
        <Route path="/subjects" component={Subjects} />
        <Route path="/faculty" component={FacultyPage} />
        <Route path="/timeslots" component={TimeSlots} />
        <Route path="/generate" component={Generate} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
