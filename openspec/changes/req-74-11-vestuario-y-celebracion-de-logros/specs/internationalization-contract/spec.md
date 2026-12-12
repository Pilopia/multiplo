# Spec Delta

## ADDED Requirements

### Requirement: Localiza el vestuario y la celebración en los tres locales
Toda clave nueva de equipar, quitar, accesorio desbloqueado, celebración, continuar, mute, audio faltante y diagnóstico SHALL existir en `es-419`, `pt-BR` y `en-US` dentro del mismo Change. El locale lógico y el operativo SHALL conservar las reglas vigentes de completitud.

#### Scenario: Celebración localizada
- **DADO** una celebración de logro con un perfil sintético
- **CUANDO** se muestra en cada locale completo
- **ENTONCES** el texto, los nombres accesibles y los valores interpolados corresponden al locale activo sin exponer claves internas

#### Scenario: Cambio de idioma durante la celebración
- **DADO** una celebración visible y progreso local persistido
- **CUANDO** se cambia entre los locales autorizados
- **ENTONCES** solo cambia el texto y el atributo de idioma; no cambian logro, accesorio equipado, perfil, progreso ni sesión

### Requirement: Mute y fallback no bloquean la celebración
La celebración SHALL respetar `multiplo_sound_enabled`; con mute, audio ausente o error SHALL mostrar texto equivalente y permitir continuar sin reintentos agresivos ni llamada externa.

#### Scenario: Celebración silenciada
- **DADO** la preferencia de mute activa
- **CUANDO** se obtiene un logro nuevo
- **ENTONCES** no se reproduce voz ni efecto, se muestra el texto localizado y el usuario puede continuar

