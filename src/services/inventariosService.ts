import apiClient from './apiClient';
import type { LoteInventario, MovimientoInventario } from '../types';

type MovimientoApi = MovimientoInventario & {
  producto_detalle?: { nombre?: string };
  bodega_detalle?: { nombre?: string };
};

type LoteApi = LoteInventario & {
  producto_detalle?: { nombre?: string; codigo_principal?: string };
  bodega_detalle?: { nombre?: string };
};

const movimientoConNombres = (item: MovimientoApi): MovimientoInventario => ({
  ...item,
  producto_nombre: item.producto_detalle?.nombre ?? item.producto_nombre,
  bodega_nombre: item.bodega_detalle?.nombre ?? item.bodega_nombre,
});

const loteConNombres = (item: LoteApi): LoteInventario => ({
  ...item,
  producto_nombre: item.producto_detalle?.nombre ?? item.producto_nombre,
  producto_codigo: item.producto_detalle?.codigo_principal ?? item.producto_codigo,
  bodega_nombre: item.bodega_detalle?.nombre ?? item.bodega_nombre,
});

export const inventariosService = {
  getMovimientosPage: async (page: number) => {
    const { data } = await apiClient.get('/inventarios/movimientos/', { params: { page } });
    if (Array.isArray(data)) {
      return { results: (data as MovimientoApi[]).map(movimientoConNombres), count: data.length, next: null, previous: null };
    }
    const pageData = data as { results: MovimientoApi[]; count: number; next: string | null; previous: string | null };
    return { ...pageData, results: pageData.results.map(movimientoConNombres) };
  },

  getResumenHoy: async () => {
    const { data } = await apiClient.get('/inventarios/movimientos/resumen_hoy/');
    return data as { fecha: string; entradas: number; salidas: number };
  },

  getMovimientos: async () => {
    const { data } = await apiClient.get('/inventarios/movimientos/');
    return Array.isArray(data) ? data : (data.results ?? []) as MovimientoInventario[];
  },

  getMovimientoById: async (id: number) => {
    const response = await apiClient.get<MovimientoInventario>(`/inventarios/movimientos/${id}/`);
    return response.data;
  },

  createMovimiento: async (data: Partial<MovimientoInventario>) => {
    const response = await apiClient.post<MovimientoInventario>('/inventarios/movimientos/', data);
    return response.data;
  },

  getStockPorBodega: async () => {
    const { data } = await apiClient.get('/inventarios/stock/');
    return Array.isArray(data) ? data : (data.results ?? data);
  },

  getProductosBajoStock: async () => {
    const { data } = await apiClient.get('/inventarios/stock/alertas/');
    return Array.isArray(data) ? data : (data.results ?? data);
  },

  getLotes: async (params?: Record<string, unknown>) => {
    const lotes: LoteInventario[] = [];
    let page = 1;
    while (true) {
      const { data } = await apiClient.get('/inventarios/lotes/', {
        params: { ...params, page },
      });
      if (Array.isArray(data)) return (data as LoteApi[]).map(loteConNombres);
      lotes.push(...((data.results ?? []) as LoteApi[]).map(loteConNombres));
      if (!data.next) return lotes;
      page += 1;
    }
  },

  getAlertasCaducidad: async (dias = 30) => {
    const { data } = await apiClient.get('/inventarios/lotes/alertas_caducidad/', {
      params: { dias },
    });
    return (Array.isArray(data) ? data : (data.results ?? [])).map(loteConNombres) as LoteInventario[];
  },
};
