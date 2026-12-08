import { lazy, Suspense, useEffect, useRef, useState } from "react";
import api from "@/services/api";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";

import { AppSidebar } from "@/components/app-sidebar";

const GpuComponent = lazy(() =>
  import("@/feature/Component").then((module) => ({ default: module.Component })),
);
const RamComponent = lazy(() =>
  import("@/feature/RamComponent").then((module) => ({ default: module.RamComponent })),
);
const StorageComponent = lazy(() =>
  import("@/feature/StorageComponent").then((module) => ({ default: module.StorageComponent })),
);
const MotherboardComponent = lazy(() =>
  import("@/feature/MotherboardComponent").then((module) => ({ default: module.MotherboardComponent })),
);
const ProcessorComponent = lazy(() =>
  import("@/feature/ProcessorComponent").then((module) => ({ default: module.ProcessorComponent })),
);
const PsuComponent = lazy(() =>
  import("@/feature/PsuComponent").then((module) => ({ default: module.PsuComponent })),
);
const CoolerComponent = lazy(() =>
  import("@/feature/CoolerComponent").then((module) => ({ default: module.CoolerComponent })),
);
const CabinetComponent = lazy(() =>
  import("@/feature/CabinetComponent").then((module) => ({ default: module.CabinetComponent })),
);

const ACTIVE_CATEGORY_STORAGE_KEY = "product-operations-manager.active-category";
const CATEGORY_IDS = [
  "gpu",
  "ram",
  "storage",
  "motherboard",
  "processor",
  "psu",
  "cooler",
  "cabinet",
];

function getInitialCategory() {
  try {
    const savedCategory = window.localStorage.getItem(ACTIVE_CATEGORY_STORAGE_KEY);
    return CATEGORY_IDS.includes(savedCategory) ? savedCategory : "gpu";
  } catch {
    return "gpu";
  }
}

function App() {
  const [activeCategory, setActiveCategory] = useState(getInitialCategory);
  const [isAdmin, setIsAdmin] = useState(false);
  const authRequestRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_CATEGORY_STORAGE_KEY, activeCategory);
    } catch {
      // Keep category switching available if browser storage is unavailable.
    }
  }, [activeCategory]);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++authRequestRef.current;

    api.get("/v1/users/me", { signal: controller.signal })
      .then((response) => {
        if (requestId === authRequestRef.current) {
          setIsAdmin(response.data?.data?.user?.role === "admin");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted && requestId === authRequestRef.current) {
          setIsAdmin(false);
        }
      });

    return () => controller.abort();
  }, []);

  function handleAdminLogin(user) {
    authRequestRef.current += 1;
    setIsAdmin(user?.role === "admin");
  }

  function handleAdminLogout() {
    authRequestRef.current += 1;
    setIsAdmin(false);
  }

  const title = {
    ram: "RAM",
    storage: "Storage",
    motherboard: "Motherboard",
    processor: "Processor",
    psu: "PSU",
    cooler: "Cooler",
    cabinet: "Cabinet",
  }[activeCategory] ?? "Graphics Cards";
  const ActiveComponent = {
    gpu: GpuComponent,
    ram: RamComponent,
    storage: StorageComponent,
    motherboard: MotherboardComponent,
    processor: ProcessorComponent,
    psu: PsuComponent,
    cooler: CoolerComponent,
    cabinet: CabinetComponent,
  }[activeCategory] ?? GpuComponent;

  return (
    <SidebarProvider>
      <AppSidebar
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        isAdmin={isAdmin}
        onLoginSuccess={handleAdminLogin}
        onLogoutSuccess={handleAdminLogout}
      />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-3 sm:px-4">
          <SidebarTrigger />
          <h1 className="truncate font-semibold">{title}</h1>
        </header>
        <div className="mx-auto w-full min-w-0 max-w-screen-2xl flex-1 p-3 sm:p-4 md:p-6">
          <Suspense
            fallback={(
              <div className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">
                Loading inventory…
              </div>
            )}
          >
            <ActiveComponent canManage={isAdmin} />
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
