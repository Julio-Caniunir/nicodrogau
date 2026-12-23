# nicodograu.cl — Plataforma de Rifas Multi-Sorteo por Transferencia

Aplicación web de rifas y sorteos en línea construida con **Next.js (App Router, `output: 'standalone'`)**, **TypeScript**, **Tailwind CSS** y conector **MySQL (`mysql2/promise` Singleton)** sin Prisma.

## Funcionalidades principales

- **Multi-Rifa Independiente (`/`, `/rifa/[slug]`):** El administrador puede crear y operar múltiples rifas en paralelo, cada una con sus propios números, packs promocionales, fechas, cuenta bancaria y modo de selección (packs aleatorios y/o grilla manual).
- **Motor Anti-Colisión de Números:** Reserva temporal con cuenta regresiva y bloqueo SQL (`UNIQUE(raffle_id, number)`) para evitar ventas duplicadas.
- **Flujo de Transferencia Bancaria (`/pedido/[orderCode]`):** Copia en 1 clic de datos bancarios y subida segura de comprobante + número de operación (`Esperando Comprobante` → `Por Confirmar` → `Confirmado`).
- **Capa de Administración (`/admin`):**
  - Bandeja de validación de transferencias con visor de comprobantes y acciones de **Confirmar** o **Rechazar y Liberar Números** en un clic.
  - Asignación manual directa de números.
  - Gestor multi-rifa, auditoría de números por rifa, base de datos de usuarios y cuentas bancarias.
- **Sorteador Verificable (`/sorteo/[slug]`):** Padrón público anonimizado con huella digital SHA-256, Sobre Sellado (`Provably Fair` con pulso drand / Lotería Oficial / Tómbola única irreversible) y verificación matemática directo en el navegador del usuario.

## Desarrollo Local

```bash
npm install
npm run dev
```

Si `DB_NAME` y `DB_USER` están vacíos en `.env`, el proyecto funciona inmediatamente con persistencia local en `data/local-db.json`.

Credenciales de prueba sembradas por defecto (definidas en `.env`):
- **Admin:** `admin@nicodograu.cl` / `NicoAdmin2026!`
- **Cliente demo:** `cliente@nicodograu.cl` / `Cliente2026!`

## Despliegue en cPanel (MySQL + Standalone)

1. Crea una base de datos MySQL en cPanel e importa `database-mysql.sql` desde **phpMyAdmin**.
2. Configura `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `AUTH_SECRET` en `.env`.
3. Ejecuta:
   ```bash
   npm run build
   npm run prepare-deploy
   ```
4. Sube el contenido de `deploy_package/` a tu aplicación Node.js en cPanel apuntando al archivo de arranque `server.js` (o `standalone/server.js`).
