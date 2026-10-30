# FacturaOF1 Web

Frontend independiente para la operación ERP de FacturaOF1. Consume el API
central definido por `VITE_API_URL` y se construye con `VITE_APP_TARGET=facturaof1`.

```powershell
npm ci
npm run test -- --run
npm run build
docker compose --env-file .env.example config --quiet
```
