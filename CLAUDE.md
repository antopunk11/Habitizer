# Habitizer

PWA de hábitos guiados: microhábitos progresivos (habit stacking) agrupados en "viajes".
Gratis, sin cuentas, datos solo en el dispositivo. Idioma: castellano.

Plan vigente: [`docs/fase-2.md`](./docs/fase-2.md). Léelo antes de proponer trabajo nuevo.

## Comandos

- `npm run dev` — servidor de desarrollo
- `npm test` — tests del motor (Vitest)
- `npm run build` — typecheck + build de producción (genera el service worker)
- `node scripts/make-icons.cjs` — regenera los iconos PNG desde `public/icon.svg` (necesita Playwright)

Antes de dar un cambio por bueno: `npm run typecheck && npm test && npm run build`.

## Arquitectura

- `src/domain/` — lógica de producto pura, sin DOM ni almacenamiento. Aquí vive el motor (`engine.ts`).
  Todas las funciones son puras: reciben el estado y el día (`today`) y devuelven un estado nuevo.
  No llames a `new Date()` dentro del motor: el día se inyecta (así es testeable).
- `src/domain/journeys/` — el **contenido** de los viajes, como datos. Añadir un viaje = añadir un archivo
  aquí y registrarlo en `index.ts`. El motor no debe saber nada de un viaje concreto.
  `journeys.test.ts` valida automáticamente todo viaje registrado (datos obligatorios, fases coherentes y
  que se puede completar con uso perfecto y solo con versión mínima): al añadir uno, esos tests ya lo cubren.
  Los textos «por qué funciona» deben ser honestos y sin cifras que no se puedan respaldar.
- `src/storage/` — persistencia (hoy `localStorage`) detrás de `loadState/saveState`. Para pasar a
  IndexedDB o sincronización solo debería cambiar este módulo.
- `src/ui/` — componentes Preact. Sin lógica de negocio.
- `src/i18n/es.ts` — todos los textos de interfaz. No pongas cadenas visibles dentro de los componentes.

Guardar el estado **de forma síncrona** al cambiarlo (ver `commit` en `App.tsx`), nunca en un `useEffect`:
si el usuario cierra la app justo tras pulsar «Hecho» no debe perderse el registro.

## Recordatorios (decisión de diseño)

Una web no puede programar notificaciones locales de forma fiable (la API de *notification triggers*
se abandonó) y las push reales exigen un servidor. Por eso el MVP **no usa la API de notificaciones**:
genera un evento de calendario diario repetido (`.ics`, `src/reminders/`) que suena con la app cerrada,
sin backend y sin coste. Se ofrece tras la primera victoria y está siempre disponible en Ajustes.
Limitaciones conocidas: el texto es genérico y no sabe si ya hiciste el hábito hoy.
Si algún día se quieren push reales, será una fase aparte (Web Push + un worker gratuito) y requiere
guardar suscripciones en un servidor: hay que decidirlo explícitamente por el principio «sin cuenta».

## Principios de producto (no negociables en el MVP)

1. **Una sola cosa a la vez.** Una acción visible por pantalla; un hábito nuevo como mucho cada 3 días.
2. **Fallar no cuesta nada.** Nunca reiniciar progreso por un día perdido. La versión mínima cuenta igual
   que la completa. Tras ausencia larga se retrocede una fase, no al principio.
3. **El fallo es información.** Tras 2 días sin registro se pregunta qué pasó (olvido / costó / sin ganas)
   y el viaje se ajusta en consecuencia.
4. **Tono sobrio y racional.** Sin misticismo, sin promesas exageradas, sin culpa. Explicar el porqué
   en una o dos frases honestas. No afirmar cifras ni estudios que no se puedan respaldar.
5. **Pedir cosas tras la primera victoria**, no antes (p. ej. el recordatorio diario).
6. **Gratis y sin cuenta.** Los datos son del usuario: siempre exportables/importables.

## Fuera de alcance por ahora (no implementar sin pedirlo)

Audios largos, red social/retos/rankings, gamificación compleja (XP, niveles, monedas), IA conversacional,
suscripciones o paywalls, wearables, cuentas y sincronización.

## Convenciones

- TypeScript estricto. Preact con hooks. CSS plano en `src/ui/styles.css` (respeta modo oscuro y
  `prefers-reduced-motion`; objetivos táctiles ≥ 44 px).
- Fechas como `AAAA-MM-DD` en hora local (`src/domain/dates.ts`), nunca UTC.
- Todo cambio en reglas del motor lleva su test en `src/domain/engine.test.ts`.
