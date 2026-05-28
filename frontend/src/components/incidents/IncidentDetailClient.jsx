"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import AssignTechnicianForm from "@/components/incidents/AssignTechnicianForm";
import CloseIncidentForm from "@/components/incidents/CloseIncidentForm";
import StatusBadge from "@/components/incidents/StatusBadge";
import AsyncState from "@/components/ui/AsyncState";
import { useAuthSession } from "@/hooks/useAuthSession";
import { getIncidentById } from "@/lib/api";
import {
  canAssignIncident,
  canResolveIncident,
  getRoleLabel,
} from "@/lib/rolePermissions";
import { formatDate } from "@/utils/formatDate";

/**
 * Detalle cliente de un incidente.
 *
 * Lee el detalle desde `lib/api.js`, mantiene la UI desacoplada del origen
 * de datos real y aplica permisos visuales según el rol autenticado.
 *
 * @param {{ incidentId: string | number }} props - Props del componente.
 * @returns {JSX.Element} Detalle de incidente.
 */
export default function IncidentDetailClient({ incidentId }) {
  const session = useAuthSession();

  const [incident, setIncident] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /**
   * Busca el incidente por ID mediante la capa de API del frontend.
   *
   * @returns {Promise<void>}
   */
  const syncIncidentState = useCallback(async () => {
    setErrorMessage("");

    try {
      const selectedIncident = await getIncidentById(incidentId);

      setIncident(selectedIncident || null);
    } catch (error) {
      setErrorMessage(
        error?.message || "No se pudo cargar el detalle del incidente.",
      );
      setIncident(null);
    } finally {
      setHasLoaded(true);
    }
  }, [incidentId]);

  /**
   * Sincroniza el detalle al montar el componente y cuando hay cambios reales.
   *
   * No se escucha `focus` para evitar recargas completas al volver a la pestaña.
   */
  useEffect(() => {
    syncIncidentState();

    window.addEventListener("opscore-incident-updated", syncIncidentState);
    window.addEventListener("opscore-auth-updated", syncIncidentState);
    window.addEventListener("storage", syncIncidentState);

    return () => {
      window.removeEventListener("opscore-incident-updated", syncIncidentState);
      window.removeEventListener("opscore-auth-updated", syncIncidentState);
      window.removeEventListener("storage", syncIncidentState);
    };
  }, [syncIncidentState]);

  if (!hasLoaded) {
    return (
      <AsyncState
        eyebrow="Detalle"
        title="Cargando incidente"
        description="Estamos obteniendo el detalle del reporte seleccionado."
        variant="loading"
        isBusy
      />
    );
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <Link href="/incidents" className="btn-secondary w-fit">
          ← Volver a incidentes
        </Link>

        <AsyncState
          eyebrow="Error de carga"
          title="No se pudo cargar el incidente"
          description={errorMessage}
          variant="error"
        >
          <button
            type="button"
            className="btn-secondary w-fit"
            onClick={syncIncidentState}
          >
            Reintentar
          </button>
        </AsyncState>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="space-y-6">
        <Link href="/incidents" className="btn-secondary w-fit">
          ← Volver a incidentes
        </Link>

        <AsyncState
          eyebrow="Incidente no encontrado"
          title="No encontramos el incidente solicitado"
          description="Puede que el reporte no exista, haya sido eliminado o no esté disponible para tu usuario actual."
          variant="empty"
        />
      </div>
    );
  }

  const currentUser = session?.user;
  const userCanAssign = canAssignIncident(currentUser);
  const userCanResolve = canResolveIncident(currentUser, incident);
  const currentRoleLabel = getRoleLabel(currentUser?.role);
  const isClosedIncident = incident.status === "Cerrado";

  return (
    <section className="page-container space-y-8">
      <Link href="/incidents" className="btn-secondary w-fit">
        ← Volver a incidentes
      </Link>

      <article className="panel p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-3xl">
            <p className="page-eyebrow">Detalle del incidente</p>

            <h1 className="page-title">{incident.title}</h1>

            <p className="page-description">{incident.description}</p>
          </div>

          <div className="shrink-0">
            <StatusBadge status={incident.status} />
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-(--border-muted) pt-6 md:grid-cols-2 xl:grid-cols-3">
          <DetailItem label="ID" value={incident.id} />
          <DetailItem label="Tipo" value={incident.type} />
          <DetailItem label="Área" value={incident.area} />
          <DetailItem label="Prioridad" value={incident.priority} />
          <DetailItem label="Estado actual" value={incident.status} />
          <DetailItem label="Reportado por" value={incident.reportedBy} />
          <DetailItem label="Responsable actual" value={incident.assignedTo} />

          <DetailItem
            label="Causa raíz"
            value={incident.rootCause || "Sin causa raíz registrada"}
          />

          {incident.shift ? (
            <DetailItem label="Turno" value={incident.shift} />
          ) : null}

          {incident.location ? (
            <DetailItem label="Ubicación" value={incident.location} />
          ) : null}

          <DetailItem
            label="Fecha de creación"
            value={formatDate(incident.createdAt)}
          />

          <DetailItem
            label="Fecha de resolución"
            value={
              incident.resolvedAt ? formatDate(incident.resolvedAt) : "Pendiente"
            }
          />
        </div>

        {incident.resolutionTime ? (
          <div className="mt-8 rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] p-5">
            <p className="page-eyebrow text-(--status-resolved)">
              Tiempo de resolución
            </p>

            <p className="mt-2 text-3xl font-black tracking-tight text-(--text-primary)">
              {incident.resolutionTime}
            </p>
          </div>
        ) : null}

        {isClosedIncident ? (
          <div className="mt-8 rounded-md border border-[rgba(45,106,79,0.28)] bg-[rgba(45,106,79,0.08)] p-5">
            <p className="font-bold text-(--status-resolved)">Resolución</p>

            <p className="mt-2 text-sm leading-6 text-(--text-secondary)">
              {incident.resolutionNote ||
                "Incidente cerrado. La nota de resolución no está disponible."}
            </p>

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
              Causa raíz
            </p>

            <p className="mt-1 font-bold text-(--text-primary)">
              {incident.rootCause || "Sin causa raíz registrada"}
            </p>
          </div>
        ) : null}
      </article>

      {userCanAssign && !isClosedIncident ? (
        <AssignTechnicianForm
          incidentId={incident.id}
          currentAssignedTo={incident.assignedTo}
          currentStatus={incident.status}
        />
      ) : null}

      {userCanAssign && isClosedIncident ? (
        <BlockedActionNotice
          title="Asignación no disponible"
          message="Este incidente ya está cerrado. No se pueden asignar técnicos a un incidente cerrado."
        />
      ) : null}

      {!userCanAssign ? (
        <PermissionNotice
          title="Asignación no disponible"
          message={`Tu rol actual (${currentRoleLabel}) no tiene permisos para asignar técnicos.`}
        />
      ) : null}

      {userCanResolve ? (
        <CloseIncidentForm
          incidentId={incident.id}
          currentStatus={incident.status}
          currentResolvedAt={incident.resolvedAt}
          currentResolutionNote={incident.resolutionNote}
        />
      ) : (
        <PermissionNotice
          title="Cierre no disponible"
          message={`Tu rol actual (${currentRoleLabel}) no tiene permisos para cerrar este incidente.`}
        />
      )}
    </section>
  );
}

/**
 * Componente auxiliar para mostrar pares label/value.
 *
 * @param {{ label: string, value: string | number | null | undefined }} props - Props del detalle.
 * @returns {JSX.Element} Item de detalle.
 */
function DetailItem({ label, value }) {
  return (
    <div className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-5 transition hover:border-(--brand-accent)">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--text-muted)">
        {label}
      </p>

      <p className="mt-3 font-bold leading-6 text-(--text-primary)">
        {value || "Sin información"}
      </p>
    </div>
  );
}

/**
 * Aviso visual para acciones bloqueadas por estado del incidente.
 *
 * @param {{ title: string, message: string }} props - Props del aviso.
 * @returns {JSX.Element} Aviso de bloqueo.
 */
function BlockedActionNotice({ title, message }) {
  return (
    <section className="rounded-md border border-[rgba(176,42,55,0.22)] bg-[rgba(176,42,55,0.06)] p-6">
      <p className="page-eyebrow">Flujo bloqueado</p>

      <h2 className="text-xl font-bold text-(--text-primary)">{title}</h2>

      <p className="mt-2 text-sm leading-6 text-(--text-muted)">{message}</p>
    </section>
  );
}

/**
 * Aviso visual para acciones bloqueadas por rol.
 *
 * @param {{ title: string, message: string }} props - Props del aviso.
 * @returns {JSX.Element} Aviso de permisos.
 */
function PermissionNotice({ title, message }) {
  return (
    <section className="rounded-md border border-(--border-muted) bg-(--surface-soft) p-6">
      <p className="page-eyebrow">Permisos</p>

      <h2 className="text-xl font-bold text-(--text-primary)">{title}</h2>

      <p className="mt-2 text-sm leading-6 text-(--text-muted)">{message}</p>
    </section>
  );
}