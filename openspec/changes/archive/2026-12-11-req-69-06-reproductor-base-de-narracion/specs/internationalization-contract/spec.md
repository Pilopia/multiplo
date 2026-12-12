# Spec Delta

## MODIFIED Requirements

### Requirement: Expone un selector accesible y emite el cambio de idioma
El selector SHALL aparecer en el encabezado y en ajustes con los endónimos
`Español`, `Português (Brasil)` y `English`. SHALL activar únicamente locales
completos, ser operable por teclado, toque y lector de pantalla, y emitir un
evento de cambio al aplicar una selección manual. El evento SHALL permitir que
la capa local de narración cancele cualquier audio activo antes de continuar la
transición, sin exigir audio real para validar el contrato.

#### Scenario: Muestra endónimos en superficies autorizadas
- **Dado** que el selector aparece en el encabezado y en ajustes
- **Cuando** se muestran sus opciones
- **Entonces** usa exactamente `Español`, `Português (Brasil)` y `English`

#### Scenario: No activa locales incompletos
- **Dado** que hay locales asignados, ya completos y otros incompletos
- **Cuando** se presenta o se cambia el idioma
- **Entonces** solo se activan los locales completos, los incompletos se validan con fixtures y no se declaran listos prematuramente

#### Scenario: Mantiene accesibilidad
- **Dado** un usuario que utiliza teclado, toque o lector de pantalla
- **Cuando** usa el selector de idioma
- **Entonces** el selector es accesible y cada opción comunica su nombre y estado

#### Scenario: Emite el evento manual
- **Dado** que el usuario cambia manualmente el idioma
- **Cuando** el cambio se aplica
- **Entonces** se emite un evento de cambio de idioma sin exigir audio real ni cancelación de narración

#### Scenario: Emite el evento manual y cancela narración activa
- **Dado** que el usuario cambia manualmente el idioma mientras una narración está activa
- **Cuando** el cambio se aplica
- **Entonces** se emite un evento de cambio de idioma que permite cancelar la narración anterior antes de continuar, sin exigir audio real para validar el selector

#### Scenario: El cambio inglés actualiza lang
- **Dado** que el usuario selecciona `English`
- **Cuando** la selección se aplica
- **Entonces** el texto se resuelve en `en-US` y el documento expone `lang="en-US"`
