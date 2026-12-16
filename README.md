# Habitizer

Un hábito nuevo cada vez, tan pequeño que no puedas fallar.

PWA de hábitos guiados basada en microhábitos progresivos (habit stacking). Cada **viaje** encadena
pequeños pasos: el siguiente solo se desbloquea cuando el anterior ya está asentado, y fallar un día
no reinicia nada.

- Gratis, sin anuncios ni suscripciones.
- Sin cuenta: tus datos se guardan solo en tu dispositivo y puedes exportarlos.
- Funciona sin conexión y se puede instalar en el móvil.
- En castellano.

## Estado

Esqueleto inicial (v0.1):

- Motor de fases: avance por criterio flexible, versión mínima, diagnóstico de fallo (con cambio de ancla), pausa y retroceso tras ausencia larga (con tests).
- Dos viajes de 4 pasos cada uno: «Energía por la mañana» y «Cerrar el día». Uno activo a la vez; al completar uno se ofrece elegir otro.
- Revisión semanal cada 7 días: resumen sin culpa y una pregunta (todo bien / acordarme → cambiar ancla / era demasiado → versión mínima).
- Recordatorio diario: se añade a tu calendario (archivo `.ics`) a la hora que elijas y suena con la app cerrada. Sin servidor.
- Vista de progreso: tu cadena, un calendario de las últimas 4 semanas y los días cumplidos esta semana y en total. Sin rachas de días consecutivos.
- Pantallas: onboarding, «Hoy», diagnóstico, revisión semanal, pausa, viaje completado, ajustes (recordatorio, exportar/importar/borrar datos).

Siguiente fase: ver [`docs/fase-2.md`](./docs/fase-2.md).

## Desarrollo

Requiere Node 22+.

```bash
npm install
npm run dev        # desarrollo
npm test           # tests del motor
npm run build      # typecheck + build de producción
```

Ver [`CLAUDE.md`](./CLAUDE.md) para la arquitectura y los principios de producto.

## Despliegue

Un push a `main` despliega en GitHub Pages mediante `.github/workflows/deploy.yml`.
Hay que activarlo una vez en el repositorio: **Settings → Pages → Source: GitHub Actions**.
