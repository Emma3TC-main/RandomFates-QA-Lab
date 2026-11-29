---

# Documentación del Manifiesto: `package.json`

Este documento detalla la infraestructura de dependencias y scripts para el backend de **RandomFates**, diseñado bajo una arquitectura de **Monolito Modular**.

## 🛠 Scripts de Ciclo de Vida

| Script | Comando | Propósito Técnico |
| --- | --- | --- |
| **`dev`** | `ts-node-dev --respawn --transpile-only src/server.ts` | Inicia el listener de desarrollo con recarga. |
| **`build`** | `prisma generate && tsc` | Genera el cliente Prisma y compila TypeScript en `/dist`. |
| **`start`** | `node dist/server.js` | Ejecuta el servidor compilado. |
| **`test:unit`** | `jest --config jest.unit.config.cjs` | Ejecuta el universo unitario I1-A. |
| **`test:integration:i2`** | `../../qa/api/i2/run-i2.sh` | Invoca el wrapper externo al repositorio; este ejecuta mediante `bash` el runner protegido y aplica aislamiento, guardas, JUnit, cobertura e integridad I2. |

---

## Dependencias de Producción (`dependencies`)

### **Persistencia y Datos**

- **`prisma` & `@prisma/client` (`^7.8.0`)**
- **Por qué:** Es el núcleo de la integridad de datos del proyecto. Al estar alineado con el DER (Diagrama Entidad-Relación), Prisma garantiza que las transacciones de los sorteos sean **ACID** (Atómicas, Consistentes, Aisladas y Duraderas). La versión 7+ ofrece un rendimiento optimizado para consultas complejas y relaciones profundas.

### **Servidor Core**

- **`express` (`^5.2.1`)**
- **Por qué:** Se utiliza la versión 5.x por su soporte nativo superior para **Promesas y Async/Await**, eliminando la necesidad de _wrappers_ adicionales en los controladores. Es el estándar para manejar el enrutamiento de los módulos de `auth`, `raffles` y `billing`.

---

## Dependencias de Desarrollo (`devDependencies`)

### **Tipado Estático**

- **`typescript` (`^6.0.3`)**
- **Por qué:** Proporciona la seguridad de tipos necesaria para un sistema de sorteos. Evita errores humanos en el manejo de estados de pagos y resultados.

- **`@types/node` & `@types/express**`
- **Por qué:** Habilitan el autocompletado y la validación de contratos entre el servidor y las librerías nativas de Node (como el módulo `crypto` para la generación de números aleatorios seguros).

### **Tooling**

- **`ts-node-dev`**
- **Por qué:** Combina la capacidad de ejecutar TypeScript directamente con un observador de archivos, siendo la herramienta más eficiente para el flujo de trabajo modular propuesto.

---

## ⚠️ Notas de Configuración

1. **Módulos:** El proyecto está configurado como `commonjs` para maximizar la compatibilidad con el ecosistema actual de Prisma y Express 5.
2. **Punto de entrada:** desarrollo usa `src/server.ts`; el artefacto compilado es `dist/server.js`.
3. **Tiempo real:** el módulo actual persiste eventos; no existe transporte WebSocket ejecutable.

> **Recomendación de Seguridad:** No mover `prisma` a `devDependencies`. Aunque es una herramienta de generación, el CLI de Prisma se requiere en el entorno de producción para ejecutar las migraciones de base de datos (`prisma migrate deploy`) al actualizar el sistema.
