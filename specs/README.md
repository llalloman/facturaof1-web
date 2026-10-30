# Source of truth - FacturaOF1 Web

El alcance incluye el POS web (`/pos`) y sus flujos de caja conectados al ERP.
El cliente POS de escritorio, su cola offline y su sincronización local viven en
el repositorio hermano `facturaof1-pos`.

Define UX, rutas, permisos de consumo y escenarios del ERP. Las reglas fiscales
y contratos API se referencian desde `facturaof1-back`; no se duplican aquí.
