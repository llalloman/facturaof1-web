import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inventariosService } from '../../services/inventariosService';
import { bodegasService } from '../../services/bodegasService';
import { FiPackage, FiAlertTriangle, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import BodegasTab from './BodegasTab';
import MovimientosTab from './MovimientosTab';
import LotesTab from './LotesTab';

const InventariosPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'bodegas' | 'movimientos' | 'lotes'>('bodegas');

  const { data: bodegas, isError: bodegasError } = useQuery({
    queryKey: ['bodegas'],
    queryFn: bodegasService.getAll,
  });

  const { data: productosBajoStock, isError: stockError } = useQuery({
    queryKey: ['productos-bajo-stock'],
    queryFn: inventariosService.getProductosBajoStock,
  });

  const { data: resumenHoy, isError: resumenError } = useQuery({
    queryKey: ['resumen-movimientos-hoy'],
    queryFn: inventariosService.getResumenHoy,
  });

  const bodegasArray = Array.isArray(bodegas) ? bodegas : [];
  const bajoStockArray = Array.isArray(productosBajoStock) ? productosBajoStock : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Inventarios
        </h1>
        <p className="text-gray-600 mt-1">Bodegas, movimientos y lotes de la empresa activa</p>
      </div>

      {(bodegasError || stockError || resumenError) && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar todos los indicadores. Revisa la conexión y vuelve a intentar.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Bodegas</p>
              <p className="text-3xl font-bold text-gray-800">{bodegasError || !bodegas ? '—' : bodegasArray.length}</p>
            </div>
            <FiPackage className="hidden text-2xl text-green-600 sm:block" />
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Bajo stock</p>
              <p className="text-3xl font-bold text-gray-800">{stockError || !productosBajoStock ? '—' : bajoStockArray.length}</p>
            </div>
            <FiAlertTriangle className="hidden text-2xl text-amber-600 sm:block" />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Entradas Hoy</p>
              <p className="text-3xl font-bold text-gray-800">{resumenError || !resumenHoy ? '—' : resumenHoy.entradas}</p>
            </div>
            <FiTrendingUp className="hidden text-2xl text-blue-600 sm:block" />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Salidas Hoy</p>
              <p className="text-3xl font-bold text-gray-800">{resumenError || !resumenHoy ? '—' : resumenHoy.salidas}</p>
            </div>
            <FiTrendingDown className="hidden text-2xl text-red-600 sm:block" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6">
        {/* Tabs */}
        <div role="tablist" aria-label="Secciones de inventario" className="mb-6 flex gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {(['bodegas', 'movimientos', 'lotes'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`min-w-max flex-1 rounded-md px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                activeTab === tab
                  ? 'bg-white text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'bodegas' ? 'Bodegas' : tab === 'movimientos' ? 'Movimientos' : 'Lotes y caducidad'}
            </button>
          ))}
        </div>

        {activeTab === 'bodegas' && <BodegasTab />}
        {activeTab === 'movimientos' && <MovimientosTab />}
        {activeTab === 'lotes' && <LotesTab />}
      </div>
    </div>
  );
};

export default InventariosPage;
