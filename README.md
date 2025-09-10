
### Backend
```bash
cd backend
npm install
npm run seed
npm run dev
```
- API: http://localhost:4000
- Docs: http://localhost:4000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
- App: http://localhost:5173

## Docker (opcional)
```bash
docker compose up --build
```
- Frontend: http://localhost:5173 (servido por Nginx en el contenedor)
- Backend: http://localhost:4000

## Entrenamiento desde UI
1) Ve a `#/admin`
2) Obtén token (si `ENABLE_AUTH=true`)
3) Crea intención y pruébala en el chat

## Notas
- SQLite en `backend/src/data/chatbot.db` (se crea solo)
