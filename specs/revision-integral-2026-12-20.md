# Revisión integral: facturación, inventarios y tributación

Fecha: 20 de diciembre de 2026. Alcance: revisión de código y pruebas locales del ERP web y del backend. No se ejecutaron operaciones contra clientes en producción.

## Hallazgos corregidos en este cambio

1. Inventarios contaba entradas y salidas diarias desde la primera página del kardex y comparaba fechas UTC. El backend ahora devuelve conteos completos para el día local de Ecuador; el frontend usa ese resumen y pagina el kardex.
2. Bodegas y lotes mostraban solo una página cuando la API paginaba. Las consultas recorren todas las páginas. Se muestran los nombres de producto y bodega que llegan anidados en la respuesta.
3. Facturas, bodegas, lotes, movimientos y calendario tributario podían mostrar cero registros ante una falla de consulta. Ahora presentan el error y permiten reintentar.
4. El Formulario 104 mostraba las retenciones de IVA emitidas con signo de resta, aunque el cálculo del backend no las descuenta del IVA a pagar. La fila ahora se identifica como informativa.
5. Declaraciones abría un período incorrecto en enero. Ahora abre el último mes cerrado.
6. La descarga ATS producía un XML que no cumplía la ficha técnica oficial. Se deshabilitó el endpoint y se enlazaron los recursos del SRI hasta contar con un generador validado.
7. Recalcular una declaración marcada como presentada podía sobrescribir su estado y cifras. La API ahora devuelve conflicto y conserva el registro.
8. La UI tributaria ahora anuncia al principio que el calendario mensual y los importes son preliminares, aclara la limitación del perfil por empresa y mejora el desbordamiento de pestañas y tabla en pantallas pequeñas.
9. El widget de próximas obligaciones ya no entrega alertas mensuales hipotéticas; la API indica que falta configurar el perfil tributario.

## Pendientes de mayor riesgo

1. **Tributación:** implementar el perfil y las reglas versionadas de `sri-company-tax-profile` antes de afirmar cumplimiento para cualquier empresa. El backend usa órdenes de compra recibidas/parciales como compras y no registra automáticamente retenciones de IVA recibidas. Los formularios 104 y 103 son cálculos preliminares. El calendario sigue suponiendo 104 y 103 mensuales para todas las empresas.
2. **Inventarios:** ejecutar en entorno aislado los escenarios de `inventory-integrity.md`: recepción, venta, transferencia, reintentos, lotes FEFO y reconciliación del kardex. La prueba integrada requiere una base de datos de pruebas aislada configurada explícitamente.
3. **Facturación:** recorrer en entorno aislado creación, firma, envío, autorización, rechazo, reintento, PDF/XML, correo y anulación con nota de crédito. Verificar cada transición y el estado final ante SRI.
4. **UI:** completar revisión autenticada en escritorio y móvil de formularios, navegación, foco de teclado, estados vacíos y mensajes de error. Se revisaron pantallas tributarias locales con datos simulados; no equivalen a una prueba de usuario real.
5. **POS de escritorio:** revisar aparte cola offline y sincronización del repositorio `facturaof1-pos`; esta revisión cubrió el ERP web y sus contratos directos.

No hay staging. La validación de punta a punta exige preparar un entorno de pruebas aislado con datos anonimizados. No se probaron ni modificaron datos de producción.

## Evidencia local

- `npm run build`: correcto.
- `NODE_OPTIONS=--localstorage-file=/private/tmp/facturaof1-vitest-localstorage npm test`: 49 pruebas correctas.
- ESLint de archivos modificados: correcto. El lint completo del repositorio conserva errores previos fuera de estos archivos.
- Sintaxis de `apps/inventarios/views.py`: correcta. La suite Django no se ejecutó porque exige `DJANGO_TEST_DB_NAME` y este entorno no tiene una base local de pruebas configurada.
