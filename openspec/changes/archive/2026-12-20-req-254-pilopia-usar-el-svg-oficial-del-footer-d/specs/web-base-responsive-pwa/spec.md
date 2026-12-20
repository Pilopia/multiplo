# Spec Delta

## MODIFIED Requirements

### Requirement: Reutilizar el logo Pilopia local canónico

El footer SHALL reutilizar exactamente el SVG oficial del footer de Pilopia como `assets/icons/pilopia-logo-dark.svg`, servido desde el paquete local y con texto alternativo accesible `Pilopia`. Los bytes servidos SHALL coincidir exactamente, sin modificación, con el SVG oficial de `public/assets/brand/pilopia-logo-dark.svg` fijado a la revisión del portal `ddaa7e73e893e65a28759b380166adc68dd5b796` (blob Git `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`, `viewBox="0 0 204 56"`). No SHALL solicitar el logo al portal ni a ningún host remoto en tiempo de juego, generar una marca alternativa, sustituirlo por el favicon, el logo de la cabecera, una captura o una edición de colores, cambiar el logo propio de Múltiplo o introducir recursos externos.

#### Scenario: Verificar el recurso local canónico
- **GIVEN** el footer corporativo se renderiza
- **WHEN** se inspecciona la marca
- **THEN** el recurso usado es `assets/icons/pilopia-logo-dark.svg`, su contenido coincide exactamente con el SVG aprobado y no hay solicitud de red para obtenerlo

#### Scenario: Conservar la identidad del juego
- **GIVEN** se muestra el logo corporativo en una superficie autorizada
- **WHEN** el jugador recorre el resto de la aplicación
- **THEN** se conserva el logo propio de Múltiplo y Fola, junto con sus colores, audio, reglas y rutas existentes

#### Scenario: La copia local es byte a byte el SVG oficial del footer
- **GIVEN** el footer corporativo se renderiza en Inicio con el recurso de marca local
- **WHEN** se comparan los bytes servidos de `assets/icons/pilopia-logo-dark.svg` con el SVG oficial del footer de Pilopia fijado a la revisión `ddaa7e73e893e65a28759b380166adc68dd5b796`
- **THEN** coinciden exactamente con el blob Git `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`, el archivo declara `viewBox="0 0 204 56"` y no fue modificado, minificado, recoloreado ni regenerado

#### Scenario: El logo se sirve desde el propio juego
- **GIVEN** Inicio se abre en un navegador con la red externa bloqueada
- **WHEN** se muestra el footer y se inspeccionan las solicitudes de red
- **THEN** la imagen se sirve desde el propio juego, no se solicita el logo a `pilopia.com` ni a ningún otro host remoto en tiempo de juego y el footer se renderiza igual sin conectividad externa

#### Scenario: Nombre accesible y rechazo de fuentes no autorizadas
- **GIVEN** el footer corporativo se renderiza
- **WHEN** se inspecciona la imagen de marca
- **THEN** su nombre accesible es `Pilopia` y la marca no proviene del favicon, del logo de la cabecera, de una captura, de un SVG generado, de una edición de colores ni de un enlace remoto en tiempo de juego

## ADDED Requirements

### Requirement: Conservar la proporción oficial del logo sin alterar el resto del footer

El footer SHALL renderizar el SVG oficial del footer de Pilopia con su proporción intrínseca `204:56`, sin recorte ni deformación, conservando `height: auto`. Cuando la proporción oficial difiera de las dimensiones intrínsecas declaradas de esa imagen, SHALL ajustarse únicamente esas dimensiones intrínsecas de la imagen del footer. Logo y texto SHALL leerse sin recorte, deformación ni desplazamiento horizontal a 360 px y 1280 px, y los enlaces, textos y orden del resto del footer SHALL permanecer sin cambios.

#### Scenario: Proporción oficial sin deformación
- **GIVEN** el footer se renderiza con el SVG oficial servido localmente
- **WHEN** se inspecciona la caja renderizada de la imagen frente a su proporción intrínseca `204:56`
- **THEN** la imagen conserva esa proporción, no se recorta ni se deforma y `height: auto` permanece vigente

#### Scenario: Footer legible a 360 px
- **GIVEN** un navegador con viewport de 360 px de ancho
- **WHEN** se inspecciona el footer de Inicio
- **THEN** logo y texto se leen sin recorte, deformación ni desplazamiento horizontal y ninguna acción principal queda cortada

#### Scenario: Footer legible a 1280 px
- **GIVEN** un navegador con viewport de 1280 px de ancho
- **WHEN** se inspecciona el footer de Inicio
- **THEN** logo y texto se leen sin recorte, deformación ni desplazamiento horizontal y el footer conserva su layout compacto

#### Scenario: El resto del footer no cambia
- **GIVEN** el footer corporativo existente con su firma, atribución, propiedad, crédito y navegación
- **WHEN** se sustituye el recurso de marca por el SVG oficial del footer de Pilopia
- **THEN** los enlaces, textos y orden del resto del footer permanecen idénticos y solo cambia la imagen de marca y, si procede, sus dimensiones intrínsecas
