# Fase 2: del MVP a una beta con personas reales

Estado de partida (diciembre 2026): el MVP de la fase 1 está completo. Hay dos viajes, motor de fases con
fallo y retorno, revisión semanal, recordatorio por calendario, vista de progreso y datos exportables.
Todo es gratis, sin cuenta y sin servidor.

**Objetivo de la fase 2:** comprobar si la app retiene a personas que no son su autor, y arreglar lo que
impida saberlo. Construir funciones nuevas no es el objetivo; solo entran si la beta las pide.

## Bloque 0: incorporar la prueba del autor

La primera entrada de esta fase son las notas de uso propio (unos días con un viaje real).

Cada observación se clasifica en una de cuatro cajas:

| Caja | Ejemplo | Qué se hace |
|---|---|---|
| **Fallo** | El recordatorio no suena, un botón no responde | Se arregla en el bloque 1 |
| **Fricción** | Un texto confuso, un paso que sobra | Se arregla si es pequeño; si no, se anota |
| **Hueco** | «Me faltaba poder…» | Se anota; solo se construye si la beta lo confirma |
| **Opinión** | «Me gustaría otro color» | Se anota y se espera |

Regla: un hueco detectado por una sola persona, aunque sea el autor, no justifica una función nueva.

## Bloque 1: robustez antes de dar la app a nadie

Problemas que ya se conocen, se hayan notado o no en la prueba. Todos son de tamaño pequeño o mediano.

| # | Problema | Por qué importa | Propuesta | Tamaño |
|---|---|---|---|---|
| 1.1 | **El día cambia a medianoche.** Quien hace «Cerrar el día» a las 00:30 lo registra en el día siguiente, y el día real queda vacío. | Rompe el viaje nocturno: genera fallos falsos y diagnósticos injustos. | El día de Habitizer termina a las 4:00 (desfase configurable en `todayKey`). Con tests. | S |
| 1.2 | **No se puede deshacer un registro.** Un toque por error en «Hoy no» o «Hecho» queda para siempre. | Un error sin arreglo genera desconfianza en los datos propios. | «Deshacer» durante el mismo día, en la pantalla «Hoy». | S |
| 1.3 | **Los datos pueden desaparecer.** Se guardan en `localStorage`. Safari puede borrar el almacenamiento de webs no instaladas tras unos días sin visitarlas; las añadidas a la pantalla de inicio deberían estar exentas. **Hay que verificarlo** en un iPhone real. | Perder el progreso es la peor experiencia posible en una app de hábitos. | Pedir almacenamiento persistente (`navigator.storage.persist()`), guiar la instalación (ver 1.4) y recordar exportar de vez en cuando. | M |
| 1.4 | **En iPhone la instalación no es evidente.** Safari no muestra aviso para instalar una PWA. | Sin instalar: datos en riesgo (1.3) y la app se pierde entre las pestañas. | Tras la primera victoria, una pantalla breve «Instálala en tu pantalla de inicio» con los pasos de iOS y Android. Una sola vez. | S |
| 1.5 | **El recordatorio no se ha probado en dispositivos reales.** | Es la pieza de retención más importante y la menos verificada. | Probar el `.ics` en iPhone (Calendario) y Android (Google Calendar) y documentar el resultado. | S |
| 1.6 | **Revisión de accesibilidad.** | Una beta trae gente con necesidades distintas. | Lector de pantalla (VoiceOver, TalkBack), contraste en modo oscuro y tamaños de letra grandes. | S |

Criterio de salida del bloque 1: un desconocido puede instalar la app, usarla 7 días y no perder nada.

## Bloque 2: beta cerrada

**Quién:** de 10 a 20 personas del público objetivo (profesionales con poco tiempo que han abandonado otras apps
de hábitos). Mejor conocidos de conocidos que amigos cercanos, porque los amigos son demasiado amables.

**Duración:** 3 semanas, el tiempo de completar un viaje con uso perfecto.

**Qué medir** (las métricas de la fase 1):

| Métrica | Objetivo orientativo |
|---|---|
| Activación: completan la primera acción en el onboarding | > 80 % |
| Siguen registrando el día 7 | > 40 % |
| Superan el paso 1 | > 60 % |
| Se recuperan tras un diagnóstico de fallo (vuelven a registrar en 3 días) | > 50 % |
| Completan un viaje en 4 semanas | Sin objetivo: es el dato a descubrir |

Los objetivos son puntos de partida para comparar, no cifras respaldadas por estudios.

**Cómo medir sin romper «sin cuenta»:** ver la decisión D1.

**Canal de opiniones:** un formulario breve al final de cada semana y una conversación de 15 minutos al acabar.
Pregunta clave de la conversación: «¿Cuándo dejaste de abrirla y qué estaba pasando?».

## Bloque 3: según lo que diga la beta

Solo se construye lo que la beta confirme. Candidatos ya identificados, con lo que tendría que pasar para hacerlos:

| Candidato | Se hace si… |
|---|---|
| Notificaciones push reales (ver D2) | El recordatorio de calendario resulta insuficiente: no se instala, molesta o se ignora |
| Conservar el historial de viajes anteriores | Varias personas completan un viaje y echan de menos su historial |
| Corregir días pasados desde el calendario | Aparecen registros olvidados que la gente quiere añadir después |
| Tercer viaje («Foco en el trabajo» o «Moverme más») | Una parte relevante completa los dos actuales y quiere más |
| Traducción | Aparecen personas interesadas que no hablan castellano |

## Decisiones pendientes del responsable del producto

**D1. Cómo medir la beta.** Opciones:

1. **Resumen anónimo manual (recomendada):** un botón en Ajustes, «Copiar resumen para la beta», genera
   un texto sin datos personales (días cumplidos, paso actual, diagnósticos, revisiones). La persona lo pega en el
   formulario semanal. No hay seguimiento, ni servidor, ni cambios en la política de datos. Coste: depende
   de que la persona lo envíe.
2. **Eventos anónimos a un servidor propio y gratuito** (por ejemplo, un worker de Cloudflare): automático y
   fiable, pero es el primer dato que sale del dispositivo. Exige aviso, consentimiento y un identificador
   anónimo, y choca con el principio «tus datos son tuyos».
3. **Solo entrevistas:** cero ingeniería, pero sin cifras comparables.

**D2. Notificaciones push reales.** Requieren un servidor que guarde suscripciones anónimas y envíe a la hora
elegida. Es gratis en la capa sin coste de Cloudflare, pero añade la primera pieza de infraestructura que
mantener. Propuesta: no decidir hasta ver la beta (bloque 3).

**D3. Reclutamiento de la beta.** ¿De dónde salen las 10-20 personas? Es lo único que no puede hacer el código.

**D4. Licencia del código.** El repositorio es público y no tiene licencia, así que legalmente nadie puede
reutilizarlo. Si se quieren contribuciones o traducciones externas, conviene elegir una (por ejemplo, MIT o GPL).

## Sigue fuera de alcance

Igual que en la fase 1: audios largos, red social, gamificación compleja, IA conversacional, suscripciones,
wearables, cuentas y sincronización.

## Orden propuesto

1. Bloque 0 en cuanto lleguen las notas de prueba.
2. Bloque 1 completo (todo es pequeño; aproximadamente una semana de trabajo a ritmo de proyecto personal).
3. Decidir D1, D3 y D4 mientras se hace el bloque 1.
4. Bloque 2: 3 semanas de beta.
5. Bloque 3 a la vista de los datos.
