import apiClient from './apiClient';
import type { PlanSuscripcion, Suscripcion } from '../types';

export interface ResumenEmpresaSuscripcion {
  empresa_id: number;
  empresa_ruc: string;
  empresa_nombre: string;
  empresa_activa: boolean;
  suscripcion: Suscripcion | null;
}

export interface ModuloSistema {
  id?: number;
  seccion?: number | null;
  seccion_codigo?: string;
  seccion_nombre?: string;
  codigo: string;
  label: string;
  ruta: string;
  grupo: string;
  icono?: string;
  orden?: number;
  activo?: boolean;
  external?: boolean;
}

export interface SeccionModulo {
  id?: number;
  codigo: string;
  nombre: string;
  orden?: number;
  activo?: boolean;
}

export interface PagoSuscripcion {
  id: number;
  suscripcion: number;
  monto: string;
  tipo: string;
  estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'REEMBOLSADO';
  metodo: string;
  referencia: string;
  fecha_creacion: string;
}

export interface IntentoPagoPlanResponse {
  id: string;
  estado: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';
  monto: string;
  precio_base: string;
  processing_fee: string;
  processing_fee_tax: string;
  moneda: 'USD';
  pagoplux?: { remail: string; rename: string; environment: 'sandbox' | 'prod' };
  proveedor: 'PAGOPLUX' | 'PAYPHONE';
  payphone?: Record<string, unknown>;
}

export interface CotizacionPagoPlan {
  precio_base: string;
  payphone: { processing_fee: string; processing_fee_tax: string; total: string };
  pagoplux: { processing_fee: string; processing_fee_tax: string; total: string };
}

export const suscripcionesService = {
  getPlanes: async (): Promise<PlanSuscripcion[]> => {
    const { data } = await apiClient.get('/suscripciones/planes/');
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getCotizacionPagoPlan: async (id: number): Promise<CotizacionPagoPlan> => {
    const { data } = await apiClient.get(`/suscripciones/planes/${id}/cotizacion-pago/`);
    return data;
  },

  getTodosPlanes: async (): Promise<PlanSuscripcion[]> => {
    const { data } = await apiClient.get('/suscripciones/planes/?all=1');
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  createPlan: async (payload: Partial<PlanSuscripcion>): Promise<PlanSuscripcion> => {
    const { data } = await apiClient.post('/suscripciones/planes/', payload);
    return data;
  },

  updatePlan: async (id: number, payload: Partial<PlanSuscripcion>): Promise<PlanSuscripcion> => {
    const { data } = await apiClient.patch(`/suscripciones/planes/${id}/`, payload);
    return data;
  },

  deletePlan: async (id: number): Promise<void> => {
    await apiClient.delete(`/suscripciones/planes/${id}/`);
  },

  getSuscripcionActiva: async (): Promise<Suscripcion | null> => {
    const { data } = await apiClient.get('/suscripciones/suscripciones/activa/');
    return data;
  },

  getMisPagos: async (): Promise<PagoSuscripcion[]> => {
    const { data } = await apiClient.get('/suscripciones/suscripciones/mis-pagos/');
    return data;
  },

  crearIntentoPagoPlan: async (plan_id: number, proveedor: 'PAGOPLUX' | 'PAYPHONE', expected_total: string): Promise<IntentoPagoPlanResponse> => {
    const { data } = await apiClient.post('/suscripciones/suscripciones/intentos-pago/', { plan_id, proveedor, expected_total });
    return data;
  },

  confirmarPayPhonePlan: async (id: number, clientTransactionId: string): Promise<void> => {
    await apiClient.post('/suscripciones/payphone/planes/confirmar/', { id, clientTransactionId });
  },

  getEstadoIntentoPagoPlan: async (id: string): Promise<{ id: string; estado: string; suscripcion_id: number | null }> => {
    const { data } = await apiClient.get('/suscripciones/suscripciones/intentos-pago/estado/', { params: { id } });
    return data;
  },

  createSuscripcion: async (payload: Partial<Suscripcion>): Promise<Suscripcion> => {
    const { data } = await apiClient.post('/suscripciones/suscripciones/', payload);
    return data;
  },

  updateSuscripcion: async (id: number, payload: Partial<Suscripcion>): Promise<Suscripcion> => {
    const { data } = await apiClient.patch(`/suscripciones/suscripciones/${id}/`, payload);
    return data;
  },

  deleteSuscripcion: async (id: number): Promise<void> => {
    await apiClient.delete(`/suscripciones/suscripciones/${id}/`);
  },

  // ── SUPER_ADMIN ────────────────────────────────────────────────────────────
  getResumenAdmin: async (): Promise<ResumenEmpresaSuscripcion[]> => {
    const { data } = await apiClient.get('/suscripciones/suscripciones/resumen-admin/');
    return data;
  },

  crearTrial: async (empresa_id: number, plan_id: number, dias_prueba = 30): Promise<Suscripcion> => {
    const { data } = await apiClient.post('/suscripciones/suscripciones/crear-trial/', { empresa_id, plan_id, dias_prueba });
    return data;
  },

  activar:  async (id: number): Promise<Suscripcion> => {
    const { data } = await apiClient.post(`/suscripciones/suscripciones/${id}/activar/`);
    return data;
  },

  suspender: async (id: number): Promise<Suscripcion> => {
    const { data } = await apiClient.post(`/suscripciones/suscripciones/${id}/suspender/`);
    return data;
  },

  renovar: async (id: number): Promise<Suscripcion> => {
    const { data } = await apiClient.post(`/suscripciones/suscripciones/${id}/renovar/`);
    return data;
  },

  cancelar: async (id: number): Promise<Suscripcion> => {
    const { data } = await apiClient.post(`/suscripciones/suscripciones/${id}/cancelar/`);
    return data;
  },

  cambiarPlan: async (plan_id: number): Promise<Suscripcion> => {
    const { data } = await apiClient.post('/suscripciones/suscripciones/cambiar-plan/', { plan_id });
    return data;
  },

  toggleAutoRenovar: async (enabled?: boolean): Promise<Suscripcion> => {
    const body = enabled !== undefined ? { enabled } : {};
    const { data } = await apiClient.post('/suscripciones/suscripciones/toggle-auto-renovar/', body);
    return data;
  },

  // ── Módulos / Matriz de permisos ─────────────────────────────────────────
  getMisModulos: async (): Promise<string[]> => {
    const { data } = await apiClient.get('/suscripciones/mis-modulos/');
    return data.modulos ?? [];
  },

  getCatalogModulos: async (): Promise<ModuloSistema[]> => {
    const { data } = await apiClient.get('/suscripciones/modulos-catalogo/');
    return data;
  },

  getModulosSistema: async (): Promise<ModuloSistema[]> => {
    const { data } = await apiClient.get('/suscripciones/modulos/');
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getSeccionesModulos: async (): Promise<SeccionModulo[]> => {
    const { data } = await apiClient.get('/suscripciones/modulos-secciones/');
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  createSeccionModulo: async (payload: Partial<SeccionModulo>): Promise<SeccionModulo> => {
    const { data } = await apiClient.post('/suscripciones/modulos-secciones/', payload);
    return data;
  },

  updateSeccionModulo: async (id: number, payload: Partial<SeccionModulo>): Promise<SeccionModulo> => {
    const { data } = await apiClient.patch(`/suscripciones/modulos-secciones/${id}/`, payload);
    return data;
  },

  deleteSeccionModulo: async (id: number): Promise<void> => {
    await apiClient.delete(`/suscripciones/modulos-secciones/${id}/`);
  },

  createModuloSistema: async (payload: Partial<ModuloSistema>): Promise<ModuloSistema> => {
    const { data } = await apiClient.post('/suscripciones/modulos/', payload);
    return data;
  },

  updateModuloSistema: async (id: number, payload: Partial<ModuloSistema>): Promise<ModuloSistema> => {
    const { data } = await apiClient.patch(`/suscripciones/modulos/${id}/`, payload);
    return data;
  },

  deleteModuloSistema: async (id: number): Promise<void> => {
    await apiClient.delete(`/suscripciones/modulos/${id}/`);
  },

  getModulosPlan: async (planId: number): Promise<string[]> => {
    const { data } = await apiClient.get(`/suscripciones/planes/${planId}/modulos/`);
    return data.modulos ?? [];
  },

  setModulosPlan: async (planId: number, modulos: string[]): Promise<string[]> => {
    const { data } = await apiClient.put(`/suscripciones/planes/${planId}/modulos/`, { modulos });
    return data.modulos ?? [];
  },
};
