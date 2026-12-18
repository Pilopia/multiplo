# Spec Delta

## ADDED Requirements

### Requirement: Inicio habilita controles solo con locale coherente
La superficie inicial SHALL resolver el locale guardado o efectivo antes de habilitar controles de entrada. Durante esa resolución, el estado visible SHALL usar una sola variante lingüística coherente y, al habilitarse, todos los textos de Inicio, preparación y bienvenida SHALL pertenecer al locale efectivo.

#### Scenario: Locale en-US guardado no mezcla textos al cargar
- **DADO** una preferencia guardada `en-US` y una demora controlada de inicialización
- **CUANDO** el niño observa Inicio antes y después de que la aplicación esté lista
- **ENTONCES** no ve una mezcla visible de idiomas y los controles se habilitan solo con textos `en-US` coherentes

#### Scenario: Cada locale guardado conserva la coherencia inicial
- **DADO** una preferencia guardada `es-419`, `pt-BR` o `en-US`
- **CUANDO** la aplicación termina de preparar Inicio y la bienvenida
- **ENTONCES** los nombres de entrada, espera, continuación y fallback textual se muestran en el locale efectivo
