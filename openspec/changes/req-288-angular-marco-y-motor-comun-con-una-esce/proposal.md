# Proposal

## Why

Múltiplo tiene una experiencia de Manzana funcional en la línea base, pero no dispone todavía de un marco Angular con un motor de ronda único que pueda recibir futuras actividades sin duplicar navegación, estados, audio ni evaluación. Este Change prepara una primera entrega local y verificable: una migración piloto completa de 1 × 4 (el cerdo), antes de decidir la continuación hacia las demás escenas.

## What Changes

- Crear la base Angular local de Múltiplo y un único motor de ronda para consigna, interacción/conteo, pregunta, corrección, avance, audio opcional y estados compartidos.
- Mantener la evaluación separada del marco visual y hacer que cada operación aporte únicamente datos, arte, instrucciones y evaluación/interacción específica mediante señales.
- Definir un marco azul adaptable con encabezado, firma «Pilopia», «Volver después» y una fila propia reservada para «Continuar», estable entre fases y accesible en pantallas cortas y con texto ampliado.
- Exponer `scrollMode: 'none' | 'content'`, con desplazamiento limitado a la región central cuando sea necesario y respaldo accesible sin recortar contenido ni interferir con el arrastre.
- Migrar solamente la escena completa de Manzana 1 × 4 (el cerdo): consigna/repetición, colocación y corrección, sonido, explicación y conteo sincronizado, pregunta con error corregible y acierto, y «Continuar».
- Reutilizar las escenas, SVG y clips existentes sin regrabarlos ni rediseñarlos; documentar como referencia el SHA `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7` de la implementación actual de Manzana.
- Preparar checkout, acceso directo al único piloto, README con instalación/arranque/URL/recorrido y resultados automatizados para prueba local; usar solo datos sintéticos y dejar explícita la pausa antes de portar más escenas o solicitar Staging LAN.
- Añadir cobertura local acotada para fases del piloto, ES/EN/PT, audio activo/apagado, viewport estrecho/escritorio, texto ampliado y ambos modos de scroll mediante un ejecutor de navegador configurado.
- No implementar 4 × 1, otras escenas, división, álgebra, logaritmos, backend, sesión, persistencia, Pages, Staging LAN, producción ni cambios de infraestructura.

## Capabilities

### New Capabilities

- `angular-pilot-round-experience`: marco Angular, motor de ronda común, contrato de operaciones, scroll accesible, acceso local y escena piloto completa de Manzana 1 × 4.

### Modified Capabilities

- Ninguna. Las capacidades existentes `apple-world-early`, `question-round-engine`, `web-base-responsive-pwa`, `internationalization-contract`, `star-guide-voice-text` y `qa-accessibility-experience-regressions` se consultan como contratos de compatibilidad; sus specs canónicas no se reescriben en este Change para preservar íntegramente sus escenarios. La nueva capacidad especifica el delta Angular y el límite del piloto.

## Impact

- Afecta al nuevo esqueleto Angular, al adaptador de la escena Manzana 1 × 4, al contrato de operaciones, al marco responsive, al README y a pruebas unitarias/E2E locales.
- Reutiliza `assets/objects/manzana.svg`, `assets/objects/pig.svg`, los clips/efectos versionados y la lógica de Manzana referenciada por el SHA indicado; no crea audio nuevo ni modifica los recursos existentes.
- No cambia APIs, backend, almacenamiento durable, sesión, publicación, Pages, workflows, DNS, proxy, base path ni sitios históricos.
- La entrega queda en una rama/PR local sin fusión. El visto bueno local de Silverio precede cualquier migración adicional, solicitud de Staging LAN o integración.
