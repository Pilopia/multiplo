# Proposal

## Why

El catálogo ya declara tres grados, pero en agrupaciones, sumas repetidas y multiplicación algunas variantes todavía pueden compartir la misma dificultad efectiva y diferenciarse principalmente por el nombre. B10 corrige esa brecha pedagógica manteniendo el objetivo matemático, la solución única y la experiencia sin penalización, con rangos reproducibles por semilla.

## What Changes

- Definir para Agrupaciones, Sumas repetidas y Multiplicación una progresión observable entre exploración, apoyo y autonomía.
- En exploración, conservar representación visible y dos distractores simples; en apoyo, usar representación incompleta y/o pista voluntaria; en autónoma, iniciar sin representación ni pista visible.
- Aplicar rangos de segundo factor dentro del objetivo: 1–3 para exploración, 2–6 para apoyo y 4–10 para autónoma.
- Mantener `a×b = a grupos de b`, la solución única, la validación de la acción del niño, los reintentos sin penalización y el objetivo sin cambios.
- Hacer que la selección de grado, representación, ayudas, distractores y operandos sea determinista con la misma tabla y semilla por familia.
- Agregar una prueba negativa que reproduzca la indistinción previa y pruebas positivas unitarias y de navegador para los tres grados desde la entrada normal, con red externa bloqueada y evidencia de recorrido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `accessible-activity-catalog`: concreta la diferencia observable entre los tres grados para Agrupaciones, Sumas repetidas y Multiplicación sin cambiar el objetivo matemático.
- `deterministic-activity-generation`: limita de forma reproducible los operandos y las ayudas por grado, conservando solución única y payload estable por semilla.

## Impact

- Afecta el contrato local del catálogo, los generadores/validadores de las tres familias y la integración de sus tarjetas en Aventura.
- Añade o ajusta pruebas unitarias y E2E Chromium local; el E2E debe entrar por `Jugar`/`Continuar`, observar la UI real y bloquear solicitudes externas.
- No cambia API, almacenamiento durable, publicación, infraestructura, Pages, dominios, audio ni el objetivo de las actividades; no requiere despliegue ni tráfico público.
- Dependencias de implementación: Requests #139, #140, #143 y #144. Trazabilidad prevista para Request #146/H-PED-03.
