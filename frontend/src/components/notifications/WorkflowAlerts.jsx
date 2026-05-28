"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { getWorkflowNotifications } from "@/lib/incidentWorkflow";

const STORAGE_PREFIX = "opscore_seen_workflow_notifications";

/**
 * Genera una key de localStorage por usuario.
 *
 * @param {Record<string, unknown> | null | undefined} user - Usuario actual.
 * @returns {string} Key de almacenamiento.
 */
function getStorageKey(user) {
  const userId = String(user?.id ?? user?.pk ?? user?.username ?? "anonymous");

  return `${STORAGE_PREFIX}_${userId}`;
}

/**
 * Lee IDs de alertas vistas desde localStorage.
 *
 * @param {string} key - Key de almacenamiento.
 * @returns {string[]} IDs vistos.
 */
function readSeenNotificationIds(key) {
  try {
    const storedValue = window.localStorage.getItem(key);

    if (!storedValue) {
      return [];
    }

    const parsedValue = JSON.parse(storedValue);

    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch {
    return [];
  }
}

/**
 * Persiste IDs de alertas vistas en localStorage.
 *
 * @param {string} key - Key de almacenamiento.
 * @param {string[]} notificationIds - IDs vistos.
 * @returns {void}
 */
function writeSeenNotificationIds(key, notificationIds) {
  window.localStorage.setItem(key, JSON.stringify(notificationIds));
}

/**
 * Muestra alertas internas derivadas del estado actual de incidentes.
 *
 * Esta implementación cubre el MVP sin prometer push, email ni realtime.
 *
 * @param {{
 *   incidents: Record<string, unknown>[],
 *   user: Record<string, unknown> | null | undefined,
 *   className?: string
 * }} props - Props del componente.
 * @returns {JSX.Element | null} Alertas visibles.
 */
export default function WorkflowAlerts({ incidents, user, className = "" }) {
  const storageKey = useMemo(() => getStorageKey(user), [user]);
  const [seenNotificationIds, setSeenNotificationIds] = useState([]);

  const notifications = useMemo(() => {
    return getWorkflowNotifications(incidents, user);
  }, [incidents, user]);

  const visibleNotifications = notifications.filter((notification) => {
    return !seenNotificationIds.includes(notification.id);
  });

  useEffect(() => {
    setSeenNotificationIds(readSeenNotificationIds(storageKey));
  }, [storageKey]);

  const handleMarkAsSeen = (notificationId) => {
    const nextSeenNotificationIds = [
      ...new Set([...seenNotificationIds, notificationId]),
    ];

    setSeenNotificationIds(nextSeenNotificationIds);
    writeSeenNotificationIds(storageKey, nextSeenNotificationIds);
  };

  const handleMarkAllAsSeen = () => {
    const nextSeenNotificationIds = [
      ...new Set([
        ...seenNotificationIds,
        ...visibleNotifications.map((notification) => notification.id),
      ]),
    ];

    setSeenNotificationIds(nextSeenNotificationIds);
    writeSeenNotificationIds(storageKey, nextSeenNotificationIds);
  };

  if (!visibleNotifications.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="workflow-alerts-title"
      aria-live="polite"
      className={`rounded-md border border-[rgba(232,93,4,0.28)] bg-[rgba(232,93,4,0.08)] p-5 shadow-(--shadow-card) ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="page-eyebrow">Alertas operativas</p>

          <h2
            id="workflow-alerts-title"
            className="text-xl font-bold text-(--text-primary)"
          >
            {visibleNotifications.length} alerta
            {visibleNotifications.length === 1 ? "" : "s"} pendiente
            {visibleNotifications.length === 1 ? "" : "s"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-(--text-muted)">
            Alertas internas calculadas desde los incidentes actuales del
            sistema.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsSeen}
          className="btn-secondary w-full sm:w-fit"
        >
          Marcar todas como vistas
        </button>
      </div>

      <ul className="mt-5 grid gap-3">
        {visibleNotifications.map((notification) => (
          <li
            key={notification.id}
            className="rounded-md border border-(--border-muted) bg-(--surface) p-4"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h3 className="font-bold text-(--text-primary)">
                  {notification.title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-(--text-muted)">
                  {notification.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
                <Link href={notification.href} className="btn-primary">
                  Ver incidente
                </Link>

                <button
                  type="button"
                  onClick={() => handleMarkAsSeen(notification.id)}
                  className="btn-secondary"
                >
                  Marcar vista
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}