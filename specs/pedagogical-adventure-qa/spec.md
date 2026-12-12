# Spec Delta

## ADDED Requirements

### Requirement: La entrega de QA es reproducible y respeta sus límites
La QA del Request #81 SHALL requerir la integración del predecesor #80, usar mocks, perfiles y datos sintéticos con red externa bloqueada, reutilizar recursos locales y entregar comandos, semillas, resultados reales y bloqueos. No SHALL obtener TSV o MP3 durante las pruebas ni declarar completado lo no realizado.

#### Scenario: Entregar evidencia reproducible del alcance
- **DADO** que el QA del Request #81 está preparado y el PR del #80 está integrado
- **CUANDO** se ejecutan las comprobaciones locales y se prepara la entrega
- **ENTONCES** el PR conserva trazabilidad al issue, incluye pruebas y resultados reproducibles, registra bloqueos concretos y distingue lo realizado de lo pendiente

#### Scenario: Mantener recursos editoriales fuera de las pruebas
- **DADO** que la red externa está bloqueada durante las pruebas
- **CUANDO** el QA usa audio o texto editorial
- **ENTONCES** utiliza recursos locales, no obtiene TSV ni MP3, conserva el texto equivalente si falta audio y no crea archivos ficticios ni sustituye idiomas
