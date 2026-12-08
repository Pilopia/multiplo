# Spec Delta

## MODIFIED Requirements

### Requirement: Persiste el progreso y el sonido solo en el navegador actual

En la primera carga, el sistema SHALL migrar idempotentemente `multiplo_progression_v1` por identidad: legacy 1→tablas 1–2, 2→1–3, 3→1–4 y 4→1–5. Sin legacy válido, solo tabla 1. SHALL preservar `multiplo_sound_enabled`, silencio y entradas válidas de `multiplo_failed_operations`, sin convertir respuestas antiguas en evidencia de dominio. El nuevo estado SHALL tener versión explícita y métricas de rondas/factores; repetir migración no duplicará métricas. Un plan generado para una sesión nueva SHALL conservar su semilla y versión junto con el plan y sus actividades; releerlo SHALL ser estable. Ante JSON corrupto, acceso restringido o cuota excedida SHALL usar memoria de sesión y avisar al adulto sin bloquear. Al recargar o volver a abrir la aplicación, un desbloqueo ya conseguido SHALL seguir disponible cuando se conserven los datos locales.

#### Scenario: Migra legacy 4
- **GIVEN** existe `multiplo_progression_v1.highestUnlockedLevel=4`
- **WHEN** se abre la versión v1.2 por primera vez
- **THEN** quedan disponibles las tablas 1–5, se conservan sonido e historial válido y una recarga mantiene la misma disponibilidad

#### Scenario: Migración idempotente
- **GIVEN** el estado v1.2 ya fue migrado
- **WHEN** se reabre la aplicación
- **THEN** no se duplican rondas/factores ni se cambia la disponibilidad

#### Scenario: Guarda progreso local y preferencia de sonido
- **GIVEN** existen niveles accesibles, un avance mínimo y una preferencia de sonido
- **WHEN** se guardan los datos del progreso
- **THEN** se almacenan en `localStorage` y no se sincronizan entre navegadores

#### Scenario: Conserva un nivel tras reabrir
- **GIVEN** el Nivel 2 fue desbloqueado
- **WHEN** se cierra y se abre la aplicación en el mismo navegador manteniendo sus datos
- **THEN** el Nivel 2 sigue disponible

#### Scenario: Continúa si la persistencia falla
- **GIVEN** `localStorage` está bloqueado, ausente o contiene datos inválidos
- **WHEN** se carga o guarda el progreso
- **THEN** la aplicación usa un estado de sesión seguro, permite jugar y no envía los datos a un servicio remoto

#### Scenario: Migra cada nivel legacy por identidad
- **GIVEN** existe `multiplo_progression_v1.highestUnlockedLevel` válido con valor 1, 2 o 3
- **WHEN** se abre la versión v1.2 por primera vez
- **THEN** quedan disponibles respectivamente las tablas 1–2, 1–3 o 1–4, sin reinterpretar respuestas antiguas como evidencia de dominio

#### Scenario: Conserva sonido y fallos legacy sin crear dominio
- **GIVEN** existen `multiplo_sound_enabled` y entradas válidas en `multiplo_failed_operations`, junto con respuestas o avance legacy
- **WHEN** se migra el progreso local
- **THEN** se conservan la preferencia de sonido, el silencio y las entradas válidas de fallos, pero ninguna respuesta antigua se convierte en ronda válida ni factor cubierto

#### Scenario: Guarda y restaura un desbloqueo completo
- **GIVEN** se han cumplido todos los requisitos mostrados y se desbloquea la tabla siguiente
- **WHEN** se recarga o se vuelve a abrir la aplicación en el mismo navegador sin borrar datos
- **THEN** la tabla desbloqueada continúa disponible y sus requisitos no reaparecen como pendientes

#### Scenario: Conserva un nivel tras reabrir
- **GIVEN** el Nivel 2 fue desbloqueado
- **WHEN** se cierra y se abre la aplicación en el mismo navegador manteniendo sus datos
- **THEN** el Nivel 2 sigue disponible

#### Scenario: Relee un plan con la misma identidad
- **GIVEN** una sesión nueva tiene un plan persistido con semilla y versión
- **WHEN** se vuelve a leer el plan con la misma configuración e historial
- **THEN** sus actividades, opciones y orden coinciden y no se modifica el progreso
