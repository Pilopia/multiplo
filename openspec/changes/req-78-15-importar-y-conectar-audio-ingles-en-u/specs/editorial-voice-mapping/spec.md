# Spec Delta

## ADDED Requirements

### Requirement: Mapea eventos ingleses a su audio aprobado sin sustituir idioma

La matriz de voz SHALL mapear cada evento real cubierto por el lote `en-US` a su ID, texto, contexto, locale y ruta aprobados. Una resolución inglesa SHALL devolver únicamente el recurso cuyo ID y locale fueron solicitados y SHALL conservar el texto equivalente cuando el recurso no esté disponible.

#### Scenario: Evento inglés resoluble

- **DADO** un evento real con `audio_id` y locale `en-US` presentes en el manifiesto validado
- **CUANDO** se solicita su mapeo
- **ENTONCES** se devuelve únicamente la ruta del clip inglés correspondiente, con su texto y contexto, sin consultar ni mapear `es-419`, `pt-BR` u otro ID

#### Scenario: Evento inglés no resoluble

- **DADO** un evento `en-US` sin ruta válida o con un registro inválido
- **CUANDO** se solicita su mapeo
- **ENTONCES** se devuelve ausencia controlada, el texto equivalente en inglés permanece disponible y el diagnóstico identifica URL, ID, locale y error
