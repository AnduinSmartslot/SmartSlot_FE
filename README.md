# SmartSlot Frontend

SmartSlot is an AI-powered team resource allocation system. The Manager enters project requirements, the Backend scores and suggests teams, and the Manager decides. The LLM only explains why a team was suggested and the workload risk.

**Live app:** [https://smartslot-fe.vercel.app](https://smartslot-fe.vercel.app)  
**Live API / Swagger:** [https://smartslot.runasp.net/swagger](https://smartslot.runasp.net/swagger)  
**Backend repo:** [https://github.com/AnduinSmartslot/Smartslot_BE](https://github.com/AnduinSmartslot/Smartslot_BE)

The live demo opens as Manager automatically. The Login page is still available.

Forgot password is not complete. The live app does not send a reset email, and a reset token is not returned.

The LLM explanation is written in English.

## Branches

- `main`: default GitHub branch
- `deploy`: live deployment branch used by Vercel

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Manager | `manager@smartslot.local` | `test123` |
| Admin | `admin@smartslot.local` | `test123` |

Employees are HR records. They do not sign in.

## Documentation

| File | Content |
|---|---|
| [docs/SmartSlot_Project_Specification_EN.md](docs/SmartSlot_Project_Specification_EN.md) | Product specification |
| [docs/SmartSlot_Project_Specification_VN.md](docs/SmartSlot_Project_Specification_VN.md) | Đặc tả sản phẩm |
| [docs/SmartSlot_Database_Design_EN.md](docs/SmartSlot_Database_Design_EN.md) | Database design |
| [docs/SmartSlot_Database_Design_VN.md](docs/SmartSlot_Database_Design_VN.md) | Thiết kế database |
| [docs/SmartSlot_API_By_Role_EN.md](docs/SmartSlot_API_By_Role_EN.md) | APIs by role |
| [docs/SmartSlot_API_By_Role_VN.md](docs/SmartSlot_API_By_Role_VN.md) | API theo role |

## Run locally

Requirements: Node.js and the SmartSlot API running at `http://localhost:5265`.

1. Copy `.env.example` to `.env`.
2. Keep `VITE_API_BASE_URL=http://localhost:5265` for local development.
3. Install and start:

```powershell
npm install
npm run dev
```

The app opens at [http://localhost:5173](http://localhost:5173).

## Live deploy

Vercel production uses:

```text
VITE_API_BASE_URL=https://smartslot.runasp.net
```

`vercel.json` rewrites client routes to `index.html`, so refreshing `/dashboard`, `/projects`, and the other pages still opens the app.
