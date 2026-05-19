"use client";

import { useEffect, useState } from "react";

import { getDemoRole } from "@/lib/demoRoleStorage";

/**
 * Hook cliente para leer y sincronizar el rol demo activo.
 */
export function useDemoRole() {
  const [demoRole, setDemoRole] = useState(null);

  useEffect(() => {
    function syncDemoRole() {
      setDemoRole(getDemoRole());
    }

    syncDemoRole();

    window.addEventListener("opscore-demo-role-updated", syncDemoRole);
    window.addEventListener("storage", syncDemoRole);
    window.addEventListener("focus", syncDemoRole);

    return () => {
      window.removeEventListener("opscore-demo-role-updated", syncDemoRole);
      window.removeEventListener("storage", syncDemoRole);
      window.removeEventListener("focus", syncDemoRole);
    };
  }, []);

  return demoRole;
}