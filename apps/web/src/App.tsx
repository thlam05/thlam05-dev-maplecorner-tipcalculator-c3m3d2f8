import { Suspense } from "react";
import { Route, Switch } from "wouter";
import { LoadingState } from "@/components/layout/states";
import StartPage from "./pages/StartPage";

export default function App() {
  return (
    <Suspense fallback={<div className="p-8"><LoadingState rows={3} /></div>}>
      <Switch>
        <Route path="/" component={StartPage} />
        <Route>
          <div className="p-8 text-muted-foreground">Page not found.</div>
        </Route>
      </Switch>
    </Suspense>
  );
}
