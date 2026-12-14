# Spec Delta

## ADDED Requirements

### Requirement: Encontrar una operación evalúa el objetivo y no el producto pedido

`multiplicacion-template-2` SHALL presentar un objetivo declarado y opciones de operaciones. SHALL aceptar únicamente la operación cuyo producto corresponde al objetivo y SHALL rechazar una operación incompatible; la actividad no SHALL pedir que el niño calcule o escriba el producto.

#### Scenario: Una sola operación alcanza el objetivo
- **DADO** un objetivo declarado y tres operaciones candidatas
- **CUANDO** el niño elige la operación cuyo producto coincide con el objetivo
- **ENTONCES** la elección es válida, las otras opciones son incorrectas y no se solicita resolver el producto

#### Scenario: Una operación incompatible no habilita avance
- **DADO** un objetivo declarado y una operación candidata incompatible
- **CUANDO** el niño elige la opción incompatible
- **ENTONCES** la opción es rechazada, la actividad permanece pendiente y no se habilita `Continuar`

### Requirement: Relacionar grupos conserva la representación dirigida

`multiplicacion-template-3` SHALL presentar un arreglo inequívoco de grupos y opciones de expresión. Para un arreglo de 3 grupos de 2, SHALL aceptar `3×2` cuando esa sea la orientación indicada, rechazar una expresión incompatible y no SHALL pedir resolver el producto.

#### Scenario: Tres grupos de dos corresponden a tres por dos
- **DADO** un arreglo inequívoco de 3 grupos de 2 y opciones de expresión
- **CUANDO** el niño elige `3×2`
- **ENTONCES** la relación es válida y la actividad confirma la representación sin pedir el resultado numérico

#### Scenario: La orientación incompatible se rechaza
- **DADO** el mismo arreglo con una opción incompatible con la orientación indicada
- **CUANDO** el niño elige la opción incompatible
- **ENTONCES** la respuesta se rechaza, se conserva el arreglo y no se habilita el avance
