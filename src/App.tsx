// ============================================
// App Root - Auth Guard + Screen Router + Loader
// ============================================

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { LoginScreen } from "@/screens/LoginScreen";
import { DashboardScreen } from "@/screens/DashboardScreen";
import { InventoryScreen } from "@/screens/InventoryScreen";
import { SalesScreen } from "@/screens/SalesScreen";
import { ExpensesScreen } from "@/screens/ExpensesScreen";
import { Layout, type Screen } from "@/components/Layout";
import { PageLoader } from "@/components/ui/Loader";
import { ToastContainer } from "@/components/ui/Toast";

function ScreenRenderer({ screen }: { screen: Screen }) {
  // Re-key on screen change to trigger page-transition animation
  switch (screen) {
    case "dashboard":
      return <DashboardScreen />;
    case "inventory":
      return <InventoryScreen />;
    case "sales":
      return <SalesScreen />;
    case "expenses":
      return <ExpensesScreen />;
    default:
      return <DashboardScreen />;
  }
}

export function App() {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const [splashDone, setSplashDone] = useState(false);
  const [activeScreen, setActiveScreen] = useState<Screen>("dashboard");

  // Splash screen on first load
  useEffect(() => {
    const t = setTimeout(() => setSplashDone(true), 1500);
    return () => clearTimeout(t);
  }, []);

  if (!splashDone) {
    return <PageLoader text="Starting MotoManager..." />;
  }

  return (
    <>
      <ToastContainer />
      {!isAuthenticated ? (
        <LoginScreen />
      ) : (
        <Layout activeScreen={activeScreen} onNavigate={setActiveScreen}>
          <div key={activeScreen} className="page-transition">
            <ScreenRenderer screen={activeScreen} />
          </div>
        </Layout>
      )}
    </>
  );
}
