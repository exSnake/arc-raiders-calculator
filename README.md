# Arc Raiders Crafting Calculator

A full-stack web application to optimize crafting, recycling, and selling decisions in Arc Raiders. The optimizer uses a dynamic programming algorithm to find the most profitable sequence of actions given your current inventory.

## Features

- **Multi-step optimization algorithm**: Dynamic programming with memoization to calculate the most profitable sequence (craft, recycle, sell)
- **Recipe management**: Add and edit crafting recipes with multiple ingredients
- **Price management**: Update item selling prices in real-time
- **Recycle rules**: Define what materials you get from recycling items
- **Inventory optimizer**: Input your inventory and get actionable step-by-step recommendations
- **Interactive UI**: Clean, modern interface with dark mode support

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, TanStack Query
- **Backend**: Node.js, Fastify, Prisma ORM, Zod validation
- **Database**: PostgreSQL 15+
- **Monorepo**: pnpm workspaces
- **Algorithm**: Graph-based dynamic programming with pruning and timeout handling

## Getting Started (Windows)

Questa guida ti aiuterà a configurare il progetto su Windows partendo da zero.

### Prerequisiti

Prima di iniziare, devi installare:

1. **Node.js** >= 20.0.0
2. **pnpm** >= 8.0.0
3. **Docker Desktop** (opzionale, per PostgreSQL via Docker)
   - Oppure **PostgreSQL** installato localmente (se non vuoi usare Docker)

---

## Opzione 1: Setup Completo con Docker (Consigliato)

### Passo 1: Installare Node.js

1. Vai su [nodejs.org](https://nodejs.org/)
2. Scarica la versione **LTS** (Long Term Support) per Windows
3. Esegui il file `.msi` scaricato
4. Segui la procedura guidata di installazione (lascia tutte le opzioni predefinite)
5. Riavvia il terminale/PowerShell dopo l'installazione
6. Verifica l'installazione aprendo PowerShell o CMD e digitando:
   ```powershell
   node --version
   ```
   Dovresti vedere una versione >= 20.0.0

### Passo 2: Installare pnpm

Apri PowerShell o CMD e esegui:

**Metodo 1 - Con npm (più semplice):**
```powershell
npm install -g pnpm
```

**Metodo 2 - Con PowerShell script (alternativo):**
```powershell
iwr https://get.pnpm.io/install.ps1 -useb | iex
```

Dopo l'installazione, chiudi e riapri il terminale, poi verifica:
```powershell
pnpm --version
```
Dovresti vedere una versione >= 8.0.0

### Passo 3: Installare Docker Desktop

1. Vai su [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. Scarica **Docker Desktop for Windows**
3. Esegui il file `.exe` scaricato
4. Segui la procedura guidata di installazione
5. **Riavvia il computer** quando richiesto
6. Dopo il riavvio, avvia Docker Desktop dall'icona nel menu Start
7. Attendi che Docker si avvii completamente (icona nella system tray diventa verde)
8. Verifica l'installazione aprendo PowerShell e digitando:
   ```powershell
   docker --version
   docker-compose --version
   ```

### Passo 4: Clonare/Navigare al Progetto

Se hai già il progetto, apri PowerShell o CMD e naviga alla cartella:
```powershell
cd C:\percorso\del\tuo\progetto\arc-raiders-calculator
```

Se devi clonare il repository:
```powershell
git clone <url-del-repository>
cd arc-raiders-calculator
```

### Passo 5: Installare le Dipendenze

Nel terminale, nella root del progetto, esegui:
```powershell
pnpm install
```

Questo installerà tutte le dipendenze per frontend, backend e shared packages.

### Passo 6: Avviare PostgreSQL con Docker

Nel terminale, nella root del progetto, esegui:
```powershell
docker-compose up -d
```

Questo avvierà:
- **PostgreSQL** sulla porta `5433` (mappata dalla porta interna 5432 del container)
- **pgAdmin** sulla porta `5050` (opzionale, per gestire il database)

**Nota:** PostgreSQL è esposto sulla porta `5433` su Windows per evitare conflitti con eventuali installazioni locali di PostgreSQL che usano la porta `5432`.

Verifica che i container siano attivi:
```powershell
docker ps
```

Dovresti vedere due container: `arc-raiders-db` e `arc-raiders-pgadmin`.

### Passo 7: Configurare il Database

1. Crea il file `.env` nella cartella `packages/backend`:
   ```powershell
   cd packages\backend
   ```

2. Crea il file `.env` con questo contenuto:
   ```env
   DATABASE_URL="postgresql://arc_raiders:dev_password@localhost:5433/arc_raiders_calculator"
   PORT=3000
   HOST=0.0.0.0
   CORS_ORIGIN=http://localhost:5173
   ```

   **Nota per Windows:** Se usi PowerShell, puoi creare il file così:
   ```powershell
   @"
   DATABASE_URL="postgresql://arc_raiders:dev_password@localhost:5433/arc_raiders_calculator"
   PORT=3000
   HOST=0.0.0.0
   CORS_ORIGIN=http://localhost:5173
   "@ | Out-File -FilePath .env -Encoding utf8
   ```

   Oppure usa un editor di testo come Notepad, VS Code, ecc.

3. Genera il client Prisma:
   ```powershell
   pnpm prisma:generate
   ```

4. Esegui le migrazioni del database:
   ```powershell
   pnpm prisma:migrate
   ```

5. Popola il database con dati di esempio:
   ```powershell
   pnpm db:seed
   ```

6. Torna alla root del progetto:
   ```powershell
   cd ..\..
   ```

### Passo 8: Avviare il Progetto

Nella root del progetto, esegui:
```powershell
pnpm dev
```

Questo avvierà:
- **Backend** su `http://localhost:3000`
- **Frontend** su `http://localhost:5173`

### Passo 9: Aprire l'Applicazione

Apri il browser e vai su:
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:3000](http://localhost:3000)
- **Health Check**: [http://localhost:3000/health](http://localhost:3000/health)

---

## Opzione 2: Setup senza Docker (PostgreSQL Locale)

Se preferisci non usare Docker, puoi installare PostgreSQL direttamente su Windows.

### Passo 1-2: Installare Node.js e pnpm

Segui i **Passi 1-2** della sezione precedente.

### Passo 3: Installare PostgreSQL

1. Vai su [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. Scarica il **PostgreSQL Installer** (versione 15 o superiore)
3. Esegui il file `.exe` scaricato
4. Durante l'installazione:
   - Scegli una **password per l'utente postgres** (ricordala!)
   - Porta predefinita: `5432` (lasciala così)
   - Completa l'installazione
5. Verifica l'installazione aprendo **pgAdmin** (installato insieme a PostgreSQL) o PowerShell:
   ```powershell
   psql --version
   ```

### Passo 4: Creare il Database

Apri **pgAdmin** (dal menu Start) oppure usa PowerShell:

**Con pgAdmin (GUI):**
1. Connettiti al server PostgreSQL (password che hai scelto durante l'installazione)
2. Click destro su "Databases" → "Create" → "Database"
3. Nome: `arc_raiders_calculator`
4. Click "Save"

**Con PowerShell (CLI):**
```powershell
# Connettiti a PostgreSQL (sostituisci 'tua_password' con la password scelta)
psql -U postgres

# Nel prompt PostgreSQL, esegui:
CREATE DATABASE arc_raiders_calculator;
CREATE USER arc_raiders WITH PASSWORD 'dev_password';
GRANT ALL PRIVILEGES ON DATABASE arc_raiders_calculator TO arc_raiders;
\q
```

### Passo 5: Clonare/Navigare al Progetto

Segui il **Passo 4** della sezione precedente.

### Passo 6: Installare le Dipendenze

Segui il **Passo 5** della sezione precedente.

### Passo 7: Configurare il Database

1. Crea il file `.env` in `packages\backend`:
   ```powershell
   cd packages\backend
   ```

2. Crea il file `.env` con questo contenuto:
   ```env
   DATABASE_URL="postgresql://arc_raiders:dev_password@localhost:5432/arc_raiders_calculator"
   PORT=3000
   HOST=0.0.0.0
   CORS_ORIGIN=http://localhost:5173
   ```

   **Nota:** Se hai creato l'utente `arc_raiders` come sopra, usa quella stringa. Altrimenti usa:
   ```env
   DATABASE_URL="postgresql://postgres:tua_password@localhost:5432/arc_raiders_calculator"
   ```
   (sostituisci `tua_password` con la password scelta durante l'installazione)

3. Genera il client Prisma:
   ```powershell
   pnpm prisma:generate
   ```

4. Esegui le migrazioni:
   ```powershell
   pnpm prisma:migrate
   ```

5. Popola il database:
   ```powershell
   pnpm db:seed
   ```

6. Torna alla root:
   ```powershell
   cd ..\..
   ```

### Passo 8-9: Avviare il Progetto

Segui i **Passi 8-9** della sezione precedente.

---

## Comandi Utili

### Avviare/Fermare Docker

```powershell
# Avviare i container
docker-compose up -d

# Fermare i container
docker-compose down

# Vedere i log
docker-compose logs -f

# Vedere lo stato dei container
docker ps
```

### Reset del Database

Se vuoi resettare il database e ricaricare i dati di esempio:
```powershell
cd packages\backend
pnpm prisma migrate reset
pnpm db:seed
cd ..\..
```

### Aprire Prisma Studio

Per vedere/modificare i dati del database con un'interfaccia grafica:
```powershell
cd packages\backend
pnpm prisma:studio
```
Si aprirà un browser su `http://localhost:5555`

### Accesso a pgAdmin (solo con Docker)

Se hai usato Docker:
1. Apri [http://localhost:5050](http://localhost:5050)
2. Login:
   - Email: `admin@arcraiders.local`
   - Password: `admin`
3. Aggiungi server:
   - Host: `postgres` (o `localhost` se accedi dall'host)
   - Port: `5432`
   - Username: `arc_raiders`
   - Password: `dev_password`

## Usage

### 1. Manage Items (Optional - already seeded)
Go to **Items** page to:
- Add new items (materials, crafted items)
- Set selling prices
- Mark items as craftable/recyclable

### 2. Create Recipes (Optional - already seeded)
Go to **Recipes** page to:
- View existing crafting recipes
- See ingredients required for each recipe
- Check output quantities

### 3. Define Recycle Rules (Optional - already seeded)
Go to **Recycle Rules** page to:
- View what materials you get from recycling items
- Understand the recycling efficiency

### 4. Optimize Your Inventory
Go to **Optimizer** page:
1. Select items from dropdown and add quantities
2. Click "Calculate Optimal Strategy"
3. See recommended actions:
   - Craft certain items for profit
   - Recycle items to get materials
   - Sell everything at optimal point
4. View profit increase and final inventory value

## Project Structure

```
arc-raiders-calculator/
├── packages/
│   ├── backend/                 # Fastify API server
│   │   ├── src/
│   │   │   ├── algorithms/      # Optimization engine
│   │   │   │   ├── CraftingGraph.ts       # Graph construction
│   │   │   │   ├── ProfitCalculator.ts    # Profit calculations
│   │   │   │   └── OptimizationEngine.ts  # DP algorithm
│   │   │   ├── controllers/     # Request handlers
│   │   │   ├── services/        # Business logic
│   │   │   ├── routes/          # API routes
│   │   │   ├── validation/      # Zod schemas
│   │   │   └── server.ts        # Main server
│   │   ├── prisma/
│   │   │   ├── schema.prisma    # Database schema
│   │   │   └── seed.ts          # Sample data
│   │   └── package.json
│   │
│   ├── frontend/                # React application
│   │   ├── src/
│   │   │   ├── pages/           # Page components
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── ItemManager.tsx
│   │   │   │   ├── RecipeManager.tsx
│   │   │   │   ├── RecycleManager.tsx
│   │   │   │   └── Optimizer.tsx
│   │   │   ├── services/        # API client
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   └── package.json
│   │
│   └── shared/                  # Shared TypeScript types
│       └── src/
│           └── types/
│               └── index.ts     # Common interfaces
│
├── docker-compose.yml           # PostgreSQL + pgAdmin
├── package.json                 # Root workspace
└── pnpm-workspace.yaml
```

## API Endpoints

### Items
- `GET /api/items` - List all items
- `POST /api/items` - Create item
- `PUT /api/items/:id` - Update item
- `PATCH /api/items/:id/price` - Update price
- `DELETE /api/items/:id` - Delete item

### Recipes
- `GET /api/recipes` - List all recipes
- `POST /api/recipes` - Create recipe
- `PUT /api/recipes/:id` - Update recipe
- `DELETE /api/recipes/:id` - Delete recipe

### Recycle Rules
- `GET /api/recycle-rules` - List all recycle rules
- `POST /api/recycle-rules` - Create rule
- `PUT /api/recycle-rules/:id` - Update rule
- `DELETE /api/recycle-rules/:id` - Delete rule

### Optimization
- `POST /api/optimize/calculate` - Calculate optimal strategy
  ```json
  {
    "inventory": {
      "item-id-1": 100,
      "item-id-2": 50
    },
    "constraints": {
      "maxCraftingSteps": 5
    }
  }
  ```

## Development

### Available Scripts

**Root level:**
- `pnpm dev` - Start all packages in development mode
- `pnpm build` - Build all packages
- `pnpm lint` - Lint all packages
- `pnpm format` - Format code with Prettier

**Backend:**
- `pnpm dev` - Start dev server with hot reload
- `pnpm build` - Build for production
- `pnpm prisma:generate` - Generate Prisma client
- `pnpm prisma:migrate` - Run migrations
- `pnpm prisma:studio` - Open Prisma Studio
- `pnpm db:seed` - Seed database

**Frontend:**
- `pnpm dev` - Start Vite dev server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build

### Database Management

**Access pgAdmin** (solo con Docker):
1. Apri `http://localhost:5050`
2. Login con:
   - Email: `admin@arcraiders.local`
   - Password: `admin`
3. Aggiungi server:
   - Host: `postgres` (se accedi da dentro Docker) o `localhost` (se accedi dall'host Windows)
   - Port: `5432` (porta interna del container)
   - Username: `arc_raiders`
   - Password: `dev_password`

**Nota importante:** La porta esterna mappata su Windows è `5433`, ma quando accedi tramite pgAdmin (che è dentro Docker), usa la porta interna `5432`.

**Reset database**:
```powershell
cd packages\backend
pnpm prisma migrate reset
pnpm db:seed
cd ..\..
```

## Algorithm Overview

The optimization engine uses a **graph-based dynamic programming algorithm**:

1. **Graph Construction**: Builds a directed graph where:
   - Nodes = Items
   - Edges = Transformations (craft, recycle, sell)

2. **State Space Exploration**: Uses depth-first search with memoization to explore possible inventory states

3. **Dynamic Programming**:
   ```
   MaxProfit(inventory) = max(
     SellAll(inventory),
     max(CraftItem(i) + MaxProfit(newInventory)) for all i,
     max(RecycleItem(i) + MaxProfit(newInventory)) for all i
   )
   ```

4. **Optimizations**:
   - Memoization to avoid recomputing states
   - Pruning dominated strategies
   - Depth limiting (max 5-7 steps)
   - Timeout handling (5 seconds max)

## Customization

### Add Your Own Data

You can add your own Arc Raiders items, recipes, and recycle rules through the UI or by modifying `packages/backend/prisma/seed.ts`.

### Adjust Algorithm Parameters

Edit `packages/backend/src/algorithms/OptimizationEngine.ts`:
- `maxDepth`: Maximum crafting chain length (default: 5)
- `timeout`: Max computation time in ms (default: 5000)

## Troubleshooting

### Problemi Comuni su Windows

#### "pnpm: command not found" o "pnpm non riconosciuto"

**Soluzione:**
1. Chiudi e riapri completamente PowerShell/CMD
2. Verifica che pnpm sia installato: `pnpm --version`
3. Se non funziona, reinstalla pnpm:
   ```powershell
   npm install -g pnpm
   ```
4. Verifica che il PATH contenga la cartella npm globale:
   ```powershell
   echo $env:PATH
   ```
   Dovrebbe contenere qualcosa come `C:\Users\TuoNome\AppData\Roaming\npm`

#### "Docker non si avvia" o "Docker Desktop non risponde"

**Soluzione:**
1. Assicurati che **WSL 2** sia installato (Docker Desktop lo richiede)
   - Apri PowerShell come Amministratore
   - Esegui: `wsl --install`
   - Riavvia il computer
2. Verifica che la virtualizzazione sia abilitata nel BIOS
3. Riavvia Docker Desktop
4. Se il problema persiste, prova a resettare Docker Desktop:
   - Settings → Troubleshoot → Reset to factory defaults

#### "Porta già in uso" (Port already in use)

**Frontend (5173):**
```powershell
# Trova il processo che usa la porta
netstat -ano | findstr :5173
# Termina il processo (sostituisci PID con il numero trovato)
taskkill /PID <PID> /F
```

**Backend (3000):**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**PostgreSQL (5433 con Docker, 5432 locale):**
```powershell
netstat -ano | findstr :5433
taskkill /PID <PID> /F
```

Oppure cambia la porta nel file `.env` o `docker-compose.yml`.

#### Errori di connessione al database

**Con Docker:**
1. Verifica che Docker sia in esecuzione:
   ```powershell
   docker ps
   ```
2. Verifica che il container PostgreSQL sia attivo:
   ```powershell
   docker-compose ps
   ```
3. Controlla i log del container:
   ```powershell
   docker-compose logs postgres
   ```
4. Verifica il file `.env` in `packages\backend`:
   - La porta deve essere `5433` (non 5432) se usi Docker
   - La stringa di connessione deve essere: `postgresql://arc_raiders:dev_password@localhost:5433/arc_raiders_calculator`

**Senza Docker (PostgreSQL locale):**
1. Verifica che il servizio PostgreSQL sia in esecuzione:
   ```powershell
   # Apri "Servizi" (services.msc) e cerca "postgresql"
   # Oppure:
   Get-Service -Name "*postgresql*"
   ```
2. Verifica la porta nel file `.env`:
   - Dovrebbe essere `5432` (porta predefinita di PostgreSQL)
3. Prova a connetterti manualmente:
   ```powershell
   psql -U arc_raiders -d arc_raiders_calculator
   # Oppure:
   psql -U postgres -d arc_raiders_calculator
   ```

#### Errori Prisma

**"Prisma Client not generated":**
```powershell
cd packages\backend
pnpm prisma:generate
```

**"Migration errors":**
```powershell
cd packages\backend
# Reset completo (ATTENZIONE: cancella tutti i dati!)
pnpm prisma migrate reset
pnpm prisma migrate dev
pnpm db:seed
```

**"Schema out of sync":**
```powershell
cd packages\backend
pnpm prisma migrate dev
pnpm prisma:generate
```

#### "Permission denied" o errori di permessi

**Soluzione:**
1. Apri PowerShell come **Amministratore** (click destro → "Esegui come amministratore")
2. Oppure esegui i comandi con privilegi elevati quando necessario

#### "Cannot find module" o errori di dipendenze

**Soluzione:**
```powershell
# Pulisci tutto e reinstalla
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force packages\*\node_modules
pnpm install
```

#### Problemi con il firewall di Windows

Se il backend o il frontend non sono raggiungibili:
1. Apri "Windows Defender Firewall"
2. Clicca "Consenti app attraverso il firewall"
3. Assicurati che Node.js sia nella lista e abilitato

#### PowerShell Execution Policy

Se ricevi errori come "cannot be loaded because running scripts is disabled":
```powershell
# Apri PowerShell come Amministratore
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Altri Problemi

**Port already in use:**
- Frontend (5173): Cambia porta in `packages/frontend/vite.config.ts`
- Backend (3000): Cambia `PORT` in `packages/backend/.env`
- PostgreSQL (5433 con Docker, 5432 locale): Cambia porta in `docker-compose.yml` o configurazione PostgreSQL

**Database connection errors:**
- Verifica che Docker sia in esecuzione (se usi Docker)
- Verifica che PostgreSQL sia in esecuzione (se installato localmente)
- Controlla il file `.env` in `packages/backend`
- Verifica che la porta nel `.env` corrisponda a quella effettiva (5433 per Docker, 5432 per locale)

**Prisma errors:**
```powershell
cd packages\backend
pnpm prisma generate
pnpm prisma migrate dev
```

## Future Enhancements

- [ ] Import/export configurations (JSON/CSV)
- [ ] User accounts and saved inventories
- [ ] Price history tracking and trends
- [ ] Crafting graph visualization (D3.js)
- [ ] Alternative strategies comparison
- [ ] Mobile responsive optimization
- [ ] Real-time market price updates
- [ ] Batch operations for items

## License

MIT
