# Informe técnico de resultados y correcciones

## Resumen

EcoPunto fue probado como prototipo web local con tres roles simulados. Se verificaron sus funciones críticas: registro, validación operativa, cálculo de puntos, canje y trazabilidad.

## Resultados esperados

| Área | Resultado |
|---|---|
| Funcionalidad | Flujo ciudadano-operador-administrador disponible |
| Seguridad | Validación de entrada y encabezados HTTP básicos incorporados |
| Trazabilidad | Bitácora local de registros, revisiones y canjes |
| Rendimiento | Uso local sin dependencias externas ni base de datos |
| Usabilidad | Navegación responsive y acciones confirmadas |

## Hallazgos detectados y correcciones

| Prioridad | Hallazgo | Corrección aplicada |
|---|---|---|
| Alta | El peso podía superar el máximo indicado por la interfaz | Validación central entre 0.1 y 100 kg |
| Alta | Una entrega cerrada podía reevaluarse desde la lógica | La revisión exige estado PENDIENTE |
| Alta | El servidor aceptaba métodos no previstos | GET y HEAD únicamente; POST retorna 405 |
| Media | El servidor podía devolver SPA ante rutas inexistentes | Ruta inexistente responde 404 |
| Media | No había registro visible de decisiones locales | Se agregó `auditLog` con 200 eventos |
| Media | La carga podía mezclar datos incompletos desde localStorage | Se agregaron arrays por defecto y reseteo seguro |
| Media | Los nombres demo podían ser inconsistentes | Se alineó el administrador Ana Torres |

## Seguridad ISO 27000 / OWASP

Controles aplicados o preparados:

- Principio de mínimo privilegio en separación visual de roles.
- Integridad: revisión única y cálculo central.
- Disponibilidad: recuperación ante datos locales inválidos.
- Confidencialidad: datos académicos sin credenciales reales.
- Protección de privacidad: persistencia solo en el navegador.
- OWASP: validación de entrada, control de métodos, encabezados defensivos y escape de contenido mostrado.

## Limitaciones

La autorización y la persistencia todavía son simuladas. En producción se requieren autenticación central, autorización por servidor, base de datos transacional, TLS, logs protegidos, respaldos y pruebas externas.
