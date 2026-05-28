"use client";

import { useEffect, useState } from "react";

import { getCurrentUser } from "@/lib/authApi";
import {
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
} from "@/lib/authStorage";

const initialState = {
  user: null,
  isLoading: true,
  error: "",
};

/**
 * Hook cliente para sincronizar la sesión autenticada.
 *
 * La sesión real se valida contra `/api/auth/me/`.
 * localStorage solo cachea datos no sensibles para pintar UI sin parpadeos.
 *
 * No escucha `window.focus`: volver a la pestaña no debe disparar validaciones
 * automáticas que bloqueen la interfaz o generen renders en cascada.
 *
 * @returns {{
 *   user: { id: string, name: string, email: string, role: string, areaId?: number | null, areaName?: string | null } | null,
 *   isLoading: boolean,
 *   error: string,
 *   refreshSession: () => Promise<void>
 * }} Estado de sesión.
 */
export function useAuthSession() {
  const [sessionState, setSessionState] = useState(initialState);

  useEffect(() => {
    let isMounted = true;

    /**
     * Sincroniza usuario local con usuario real desde Django.
     *
     * @returns {Promise<void>}
     */
    async function syncSession() {
      const cachedSession = getAuthSession();

      if (cachedSession?.user && isMounted) {
        setSessionState({
          user: cachedSession.user,
          isLoading: true,
          error: "",
        });
      }

      try {
        const currentUser = await getCurrentUser();

        if (!isMounted) return;

        if (!currentUser) {
          clearAuthSession({
            notify: false,
          });

          setSessionState({
            user: null,
            isLoading: false,
            error: "",
          });

          return;
        }

        saveAuthSession(
          {
            user: currentUser,
          },
          {
            notify: false,
          },
        );

        setSessionState({
          user: currentUser,
          isLoading: false,
          error: "",
        });
      } catch (error) {
        if (!isMounted) return;

        setSessionState({
          user: cachedSession?.user || null,
          isLoading: false,
          error:
            error?.message ||
            "No se pudo validar la sesión actual. Intentá nuevamente.",
        });
      }
    }

    syncSession();

    window.addEventListener("opscore-auth-updated", syncSession);
    window.addEventListener("storage", syncSession);

    return () => {
      isMounted = false;
      window.removeEventListener("opscore-auth-updated", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  /**
   * Fuerza una nueva validación de sesión contra Django.
   *
   * @returns {Promise<void>}
   */
  async function refreshSession() {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      clearAuthSession();

      setSessionState({
        user: null,
        isLoading: false,
        error: "",
      });

      return;
    }

    saveAuthSession({
      user: currentUser,
    });

    setSessionState({
      user: currentUser,
      isLoading: false,
      error: "",
    });
  }

  return {
    ...sessionState,
    refreshSession,
  };
}