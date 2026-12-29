# Mundo Ruedas: tabla del dos

## Recorrido aprobado

Mundo Ruedas amplía los escenarios más allá del transporte y reutiliza el marco común de Múltiplo. Cada ronda conserva la cadencia de Mundo Manzana: jugar la multiplicación, invertir los grupos si la orientación es distinta, practicar un poco de lo ya aprendido y hacer una serie cuando corresponde. El primer caso se cuenta de uno en uno solo al representar dos grupos de uno. Los demás cuentan dos, cuatro, seis… hasta su total, iluminando cada pareja al ritmo de la voz. El gesto y la explicación van antes que la pregunta.

- **2 × 1:** Un grupo de dos ruedas: armar una bicicleta. En la inversa, dos personas con un monociclo cada una: dos grupos de una rueda.
- **2 × 2:** Dos bicicletas, cada una con dos ruedas. Ronda breve. No se repite la operación inversa, es la misma.
- **2 × 3:** Gimnasio/levantador: poner tres discos en cada lado de la barra (dos grupos de tres); después guardar los mismos seis discos como tres pares del mismo color.
- **2 × 4:** Cafetería: completar dos bandejas de cuatro panes y empacar los mismos ocho en cuatro cajas de dos panes.
- **2 × 5:** Granja/vivero: plantar cinco semillas en cada una de dos jardineras, luego redistribuir diez plantas en cinco macetas de dos.
- **2 × 6:** Estación: montar seis ruedas visibles en cada uno de dos vagones, luego formar seis pares de ruedas en carros de taller.
- **2 × 7:** Colegio: dos estuches de siete lápices y luego siete portalápices de dos.
- **2 × 8:** Teatro: dos paneles de ocho focos y luego ocho camerinos con un par de luces por espejo.
- **2 × 9:** Tractomula de 18 ruedas: mostrar las nueve ruedas por lado, incluidas las dobles en una vista clara. Luego organizar 18 ruedas en nueve pares; no afirmar que son nueve ejes reales.
- **2 × 10:** Museo: representar únicamente los diez pares de huesos seleccionados de un esqueleto estilizado, dos conjuntos simétricos de diez. Después del repaso breve, el dinosaurio está desarmado y el reto final lo reconstruye con dos huesos por cada acierto.

## Series y cierre

Empiezan al terminar la tercera ronda. La primera de dos en dos. Después variar salto, dirección, inicio y hueco sin orden por factor ni repetir patrón dentro del recorrido. Locución guía sin leer los números ni anunciar el salto o el valor que falta. Las rondas 1 y 2 son breves. 2 × 2 no tiene una inversa separada. En las rondas 3–9, la serie es un reto de descubrir el salto, no el conteo guiado de la escena. La ronda 10 pasa al reto final después del repaso breve y no tiene serie posterior.

La estrella dice «Final del nivel. Último reto: arma el dinosaurio». Preguntas 2×1 a 2×10, una vez cada una, en orden mezclado. Cada acierto coloca exactamente un par de huesos. Sin cronómetro ni pérdida de huesos por error. No hay otra serie.

## Comprobación antes de entregar

- Verificar las diez rondas, las dos orientaciones donde cambian los grupos, el repaso breve y los siete retos de series en móvil.
- Probar errores sin perder avances, reanudación local y restauración del idioma; cambiar de actividad no debe recrear el encabezado, el pie ni la tarjeta común.
- Verificar reproducción real de explicaciones y conteos en es-419, en-US y pt-BR. No sustituir locuciones aprobadas que ya funcionen ni traer Fola como respaldo.
- No cambiar la rama ni el ambiente de Mundo Manzana durante el desarrollo de Mundo Ruedas. No publicar en producción.

## Mapa abierto y audio de las escenas

- Un invitado nuevo ve Manzana y Ruedas al abrir el mapa, y puede jugar cualquiera. La medalla es progreso, no una llave. Se conserva tras volver a jugar y se muestra dorada sobre la ficha en gris del tablero de premios. Los tamaños y el movimiento respetan la preferencia de movimiento reducido.
- Las instrucciones y las comparaciones se reproducen con locuciones de Valentina, Bella o Keren para el idioma activo. Preguntas, números, consignas de series y retroalimentación reutilizan los recursos aprobados. Las instrucciones visibles permiten jugar con el dispositivo en silencio.
- Campana al completar cada bicicleta de la ronda 2; pito al partir los vagones en la 6; aplauso al encender el teatro en la 8; pito de la tractomula al salir en la 9. La ronda 10 no tiene efecto especial. El rugido se dispara solo tras el décimo acierto del reto final y no se repite al recargar ni al volver al mapa.
- Verificación: `node --test tests/mundo-ruedas-plan.test.js tests/world-map.test.js` y `node --test tests/mundo-ruedas-e2e.test.js` (Chromium). La segunda inicia sin progreso de Manzana, prueba reanudar y verifica reproducción efectiva de cada consigna, comparación y efecto.

## Revisión comparativa con Mundo Manzana

- Ruedas usa el mismo marco y la misma jerarquía: estrella, una consigna y la escena. «Mundo Ruedas» queda en el mapa; no hay nombres de escenario, badges ni contadores de ronda durante las actividades.
- El niño toca los objetos ilustrados para colocar cada pieza. Puede deshacer con un símbolo si ya colocó una. «Continuar» verifica el reparto, no sirve como un botón de sumar ni de contar. La serie sigue siendo el único ejercicio con teclado numérico.
- Los dos repartos son manipulables, salvo el cuadrado, que no se repite. Al confirmar el reparto correcto suenan los números automáticamente. Cada número resalta las piezas correspondientes en el dibujo real. La ecuación aparece al terminar el conteo.
- Las consignas, comparaciones, efectos y premios acordados no cambian. No se difunde otra entrega hasta completar una revisión de uso real.

### Criterios de aceptación

- **Given** un invitado que elige Ruedas desde el mapa, **When** abre cualquiera de las diez rondas, **Then** ve un objetivo ilustrado y una sola consigna, sin rótulos de ronda, de escenario ni botones de texto para colocar piezas.
- **Given** que ha repartido dos grupos iguales, **When** continúa, **Then** los números se reproducen sin otra acción y los objetos se iluminan en la misma escena a medida que suena cada número.
- **Given** el reto de una serie, **When** introduce una respuesta equivocada, **Then** el hueco vuelve a quedar limpio sin dar la respuesta, con una casilla por cada dígito esperado.
- **Given** el último reto, **When** acierta las diez preguntas mezcladas, **Then** completa el dinosaurio, se oye un solo rugido y al regresar al mapa ve su medalla; Manzana mantiene su propio progreso.
