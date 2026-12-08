# Múltiplo — Experiencia de usuario y diseño de interacción

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. AI-01/02/03/04/05 definen Jugar/Continuar, actividades emergentes, voz y vestuario. No menú infantil de catálogo como flujo principal tras A03; cuenta separada y no botón de guardado.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Contexto normativo vigente — Pilopia (2026-12-07)
Las decisiones D-PIL-01–07 de DECISIONS.md y la secuencia vigente de ROADMAP.md autorizan los incrementos del backlog Pilopia/multiplo. #1 y #2 cerrados, #3 identidad opcional, #4 progreso voluntario, #5 métricas anónimas, #10 Mundo 1, #12–19 evolución pedagógica, #20 footer. #11 disabled. Las restricciones históricas incompatibles quedan sustituidas únicamente en el incremento autorizado; no requieren nueva aprobación humana. Las specs canónicas describen comportamiento incorporado, no el backlog futuro; actualizar mediante OpenSpec nativo. Un Change por issue. No inventar capacidades inexistentes de API.
Frontend autónomo, URL pública https://pilopia.com/multiplo/ resuelta externamente; no implica carpeta física ni cambiar Pages, DNS, proxy, base path o workflows. API objetivo https://api.pilopia.com; preservar endpoint legado hasta #5, sin intervenir sitios históricos silverman.pro. QA local sintético, mocks, sin navegación pública, sin despliegue; activación real de datos infantiles y resolución jurídica posteriores, no gates técnicos. Invitado libre, Fola pregrabada y texto, sin backend propio ni IA. Mantener una demostración y cuatro preguntas, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente acertados, repaso excluido, estrellas 0–4, sin retroceso ni tabla 11.
## Práctica opcional de agrupaciones (Request #12)

Desde Mundo 1, `Practicar agrupaciones` abre una exploración efímera: el niño selecciona un grupo, añade o quita manzanas con controles de toque, ratón o teclado y puede cambiar explícitamente entre filas y columnas. La pantalla muestra cantidades reales, suma repetida y total. `Comprobar` acepta únicamente grupos iguales; un total correcto con grupos desiguales pide igualarlos. Reiniciar y volver a niveles no penalizan ni crean una pregunta evaluable.

### Evolución de UX aprobada
#3 Inicio ofrece juego invitado y acceso opcional, Google adulto y perfil autorizado, acceso infantil a su propio perfil, recuperación, errores y salida a juego local; no portal familiar/escolar. #4 importación voluntaria y conflicto sin pérdida; #5 sin nuevas pantallas infantiles. #10 Mundo 1, #12–13 prácticas accesibles por toque/clic/teclado, #14 pistas escalonadas, #15 Otra forma y retorno, #16 planes reproducibles, #17 Continuar o salir explícitamente, #18 retos opcionales, #19 apoyo adaptado sin etiquetas de capacidad. #20 footer en inicio/niveles y fin, nunca en Aprende/Juego activo. Fola local pregrabada y respaldo escrito, sin nuevos clips obligatorios.

## Registro de línea base e historial
Las secciones siguientes conservan contexto anterior. Las restricciones de alcance explícitamente sustituidas no son gates adicionales; las invariantes no sustituidas siguen vigentes.
**Versión:** MVP v1.2 · **Audiencia:** niño de 6 años · **Dispositivos:** celular, tablet, computador.

## Evolución v1.2 — Request #21

La pantalla muestra tablas 1–10 en secuencia. Cada ronda conserva una demostración Aprende y cuatro preguntas; en tablas 2–10 tres son actuales y una es repaso intercalado. El cierre mantiene hasta cuatro estrellas, permite repetir/practicar y nunca presenta tabla 11. Texto, pista y controles siguen disponibles si Fola no puede reproducirse.

En M01, la lista visible procede del catálogo habilitado de Mundo 1 y sus nombres visuales pueden cambiar sin cambiar la identidad del nivel. Un mundo futuro no habilitado no aparece como tarjeta, selector ni ruta.

## 1. Promesa de experiencia
En pocos segundos el niño debe entender qué hacer: ver la estrella, pulsar **Jugar**, escuchar/leer una consigna, tocar una de tres respuestas y recibir una reacción cálida. La interfaz no debe sentirse como un examen.

### Principios
1. **Un objetivo visible por pantalla.** Números grandes; instrucciones de una frase cuando sea posible.
2. **Toque o clic, nunca precisión fina.** Sin arrastrar, escribir resultados, gestos o navegación escondida.
3. **Feedback inmediato y claro.** Acierto, error y progreso no dependen únicamente del color.
4. **Ritmo autónomo.** No hay tiempo límite ni cambios de pantalla antes de permitir comprender lo ocurrido.
5. **Voz + texto equivalentes.** El niño puede continuar aunque el dispositivo no reproduzca audio.
6. **Seguridad emocional.** Mensajes positivos incluso si no alcanzó el umbral de desbloqueo.
7. **Una única experiencia adaptable.** Sin flujos separados ni productos distintos por dispositivo.

## 2. Mapa de navegación
```mermaid
flowchart TD
  A[Inicio y niveles] -->|Jugar nivel disponible| B[Aprende: grupos, suma, multiplicación]
  B -->|Continuar| C[Pregunta 1 de 4]
  C --> D[Pregunta 2 de 4]
  D --> E[Pregunta 3 de 4]
  E --> F[Pregunta 4 de 4]
  F --> G[Fin de ronda]
  G -->|Repetir| B
  G -->|Siguiente nivel desbloqueado| B
  G -->|Volver a niveles| A
```
Los cuatro estados de pregunta reutilizan **la misma pantalla Juego**; feedback de error/acierto se presenta sin crear nuevas pantallas.

## 3. Especificación por pantalla
### 3.1 Inicio y niveles
**Elementos:** logo Múltiplo, estrella normal, saludo hablado/escrito, botón Jugar (tabla disponible), diez tarjetas para tablas 1–10 con estado disponible/bloqueado, botón de sonido. Al primer acceso, la tabla 1 es el punto de entrada.

**Flujo:** tocar Jugar abre Aprender del nivel seleccionado. Los niveles cerrados se muestran, pero no permiten entrar. Al volver desde fin de ronda, conservar los desbloqueos.

**Copia orientativa:** «¡Hola! Soy Múltiplo. ¡Vamos a aprender jugando!».

### 3.2 Aprende
**Elementos:** estrella hablando, cantidad de grupos visiblemente separados, objetos por grupo, suma repetida y multiplicación equivalente; botón Continuar y botón repetir voz.

**Secuencia:** mostrar primero grupos, después relacionar suma y multiplicación; el niño controla cuándo avanzar. Un ejemplo no debe durar más que la paciencia del usuario: evitar exposiciones largas o bloqueos temporizados.

**Copia:** «Tres grupos de dos manzanas. Dos más dos más dos son seis. Tres por dos son seis».

### 3.3 Juego
**Elementos constantes:** progreso visible «Pregunta 1 de 4», estrella, consigna simple, tres botones/opciones grandes, botón Pista si aporta información nueva, botón repetir voz y silenciar.

- **Contar grupos:** grupos de objetos visibles más alternativas numéricas.
- **Resolver multiplicación:** operación y tres resultados; la pista presenta grupos.
- **Encontrar multiplicación:** resultado y tres operaciones; la pista presenta grupos de la operación objetivo sin introducir falsedades.
- **Acierto:** estrella celebrando, breve audio, texto como «¡Muy bien!», y acción para siguiente pregunta.
- **Error:** estrella pensando, texto «Cuenta otra vez», pista visual y posibilidad de seleccionar de nuevo. No restar estrellas ya ganadas.
- **Evitar respuestas accidentales:** mantener una transición comprensible después del acierto; no forzar cronómetros.

**Nota:** «cinco actividades por ronda» se muestra al niño como una explicación inicial y cuatro preguntas. El marcador de preguntas del juego es «1 de 4» a «4 de 4», no «1 de 5» para la evaluación.

### 3.4 Fin de ronda
**Elementos:** estrella celebrando, estrellas obtenidas entre 0 y 4, frase positiva, botón Repetir, acción Volver a niveles y botón Siguiente nivel **solo si existe y está desbloqueado**.

**Copia:** «¡Fantástico! Ganaste tres estrellas». Con pocos aciertos: «¡Buen esfuerzo! ¿Jugamos otra vez?» (evitar «Perdiste» o «Fallaste»).

## 4. Estados y eventos
| Evento | Reacción visual | Voz/sonido | Estado del juego |
|---|---|---|---|
| Iniciar | Estrella normal → hablando | Saludo / instrucción tras gesto | Entra nivel disponible |
| Iniciar explicación | Aparecen agrupaciones | Narración corta | No puntúa |
| Seleccionar correcta al primer intento | Estrella celebrando, indicador ganado | Efecto de acierto + felicitación | Marca primera respuesta correcta |
| Seleccionar incorrecta | Estrella pensando y pista | Sonido suave y frase amable | Primera respuesta marcada como error; admite más intentos |
| Solicitar pista | Aparecen grupos | Explicación breve, si habilitado | Sin alterar respuesta o puntaje |
| Completar cuarta pregunta | Pantalla final | Efecto de celebración | Calcula estrellas y avance |
| Silenciar | Icono de sonido apagado | Detiene o evita nueva voz/efectos | Conserva preferencia local |
| Repetir voz | Resalta/repite instrucción vigente | Se reproduce una sola vez | No altera pregunta |

## 5. Identidad visual
Referencia canónica: [ASSETS.md](ASSETS.md), con SVG de los estados de la estrella, manzana y cuatro WAV. Dirección visual aprobada: fondos claros, colores alegres, esquinas redondeadas y pocos elementos por pantalla.

- Tipografía recomendada: **Nunito** para texto y cifras; **Baloo 2** para títulos, con fallback legible. No es necesario incorporar binarios de fuentes.
- En celular: jerarquía vertical y zonas táctiles generosas; no superar ancho útil.
- En tablet: aprovechar espacio para grupos sin llenar la pantalla.
- En computador: misma mecánica, centrada visualmente; mouse funcional.
- No depender solo de amarillo/verde/rojo para explicar un resultado. Texto e iconografía lo refuerzan.
- Animaciones pequeñas y cortas, y respetar la preferencia del sistema por reducir movimiento cuando sea posible.

## 6. Voz y ausencia de voz
- La voz explica solo información que el niño también puede ver.
- En español, ritmo sereno, frases cortas y un solo mensaje audible a la vez.
- El primer intento de hablar debe ocurrir después de que el usuario pulse Jugar; la reproducción automática puede estar limitada en navegadores.
- Un botón permite repetir la instrucción vigente; otro activa/desactiva sonido (incluye efectos).
- Si la voz del navegador no está disponible, carga tarde o no es española, el texto permanece y el juego sigue operando. No bloquear la ronda.
- Los WAV versionados son efectos; las locuciones Fola pregrabadas se preparan desde el ZIP canónico.

## 7. Comportamiento en situaciones menos felices
- Si el niño falla muchas veces: conservar la pregunta y la pista, no castigar ni incrementar dificultad.
- Si se cierra la pestaña durante una ronda: persistir como mínimo los **niveles ya desbloqueados**; la línea base no exigía reanudar; #17 autoriza recuperación exacta mediante checkpoint.
- Si se borran datos locales: puede volver a tabla 1. No prometer recuperación íntegra remota; #4 sincroniza únicamente capacidades disponibles.
- Si la PWA no es instalable en un navegador: el juego continúa funcionando como página web.
- Si faltan efectos sonoros: no bloquear interacción o lectura de instrucciones.

## 8. Estados de pantalla a validar
Inicio primer acceso; tabla bloqueada; tabla disponible; aprende; pregunta visual; pregunta sin objetos; pista; error y reintento; acierto; final con 0–2 aciertos; final con 3–4 aciertos; tabla 10 terminada; voz deshabilitada.

## 9. Fuera de experiencia MVP
Gestos obligatorios, avatar personalizable, mundos adicionales, tienda, anuncios, chat, competición abierta, panel del adulto y tratamiento infantil real sin autorización. Identidad opcional y Mundo 1 están aprobados por sus issues.

**Vínculos:** [LEARNING_MODEL.md](LEARNING_MODEL.md), [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md), issues #1, #2, #3, #4 y #6.

## 10. Reto opcional de transición (#18)
Al cerrar una ronda de las tablas 1–9 puede aparecer una invitación voluntaria para conectar la tabla actual con el siguiente objetivo. Probarlo abre cuatro actividades breves; omitirlo, abandonarlo, pedir ayuda o reintentarlo devuelve al resumen sin castigo. Tabla 10 no presenta tabla 11.

El reto muestra texto visible y la demostración contextual del siguiente objetivo cuando existe. Fola/sonido son auxiliares: si faltan o el almacenamiento está bloqueado, los controles, el texto y el modo invitado siguen operativos. Su checkpoint usa una clave local separada y su resultado no modifica estrellas, rondas, primer intento, factores, repaso, dominio ni desbloqueos.
## Issue #17 — reanudar una sesión local

Una ronda iniciada conserva su plan y punto actual en el único checkpoint del namespace activo. Una recarga, cierre inesperado o pestaña oculta mantiene la ronda recuperable y no la presenta como abandono; al volver, el niño puede continuar o salir explícitamente. Salir invalida primero el checkpoint y registra el abandono una sola vez. Si el almacenamiento está bloqueado o corrupto, se muestra un aviso comprensible y el juego continúa en memoria o permite iniciar una ronda nueva.

Las fases visibles son calentamiento, práctica, refuerzo opcional y cierre. El refuerzo usa la oferta contextual existente después de dos errores, no añade una quinta pregunta ni estrellas. La orientación de 5–10 minutos es informativa, nunca un temporizador.
