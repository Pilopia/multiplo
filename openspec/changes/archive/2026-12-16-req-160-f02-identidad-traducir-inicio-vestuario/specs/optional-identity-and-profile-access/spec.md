# Spec Delta

## ADDED Requirements

### Requirement: El área adulta y sus mensajes operan en es-419, pt-BR y en-US
La entrada adulta, el área para adultos, sus formularios de acceso y recuperación infantil, la selección de perfiles autorizados, el panel de sincronización voluntaria y los mensajes de estado, error de identidad (401/403/423/429/red), cierre de sesión y recuperación SHALL resolverse mediante el catálogo i18n en `es-419`, `pt-BR` y `en-US`. Esta localización SHALL conservar intactos el acceso invitado gratuito, el enlace exacto `https://pilopia.com/familias/`, el retorno a Inicio con restauración del foco, el aislamiento de namespaces y la ausencia de secretos en almacenamiento o logs.

#### Scenario: Recorrido del área adulta en los tres locales
- **DADO** cada locale operativo (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se abre el área adulta desde Inicio, se consultan sus opciones, formularios, perfiles y mensajes de estado o error
- **ENTONCES** todos los textos visibles y accesibles se muestran en el locale activo sin cadenas de otro idioma, sin menciones visibles o accesibles de «Fola», conservando `https://pilopia.com/familias/` y devolviendo el foco a la entrada adulta al cerrar
