# Plan de pruebas — EcoPunto

## 1. Alcance

Se prueban el registro de entregas, las reglas de validación, la aprobación y rechazo por operador, el cálculo de eco-puntos, los canjes de recompensas, la separación de roles y la persistencia local.

Fuera de alcance en esta versión: autenticación real, base de datos remota, despliegue productivo, pagos reales y pruebas externas con personas.

## 2. Tipos y objetivos

| Tipo | Objetivo | Herramienta |
|---|---|---|
| Funcional | Verificar acciones de ciudadano, operador y administrador | Node.js y demostración manual |
| Seguridad | Validar rangos, decisiones y controles básicos del servidor | Pruebas unitarias y revisión de encabezados |
| Rendimiento | Comprobar respuesta y carga local básica | Servidor Node, navegador y medición manual |
| Usabilidad | Verificar navegación, mensajes y lectura responsive | Navegador y lista de comprobación |

## 3. Casos principales

| ID | Caso | Datos de entrada | Resultado esperado | Criterio |
|---|---|---|---|---|
| PF-01 | Registro válido | Centro, plástico, 2.5 kg | Entrega PENDIENTE con ID único | Aprobado |
| PF-02 | Peso vacío o cero | 0 kg | Se muestra error y no se registra | Aprobado |
| PF-03 | Peso fuera de rango | 101 kg | Se rechaza la entrada | Aprobado |
| PF-04 | Aprobar entrega | Vidrio, 3 kg | Estado APROBADA y +24 puntos | Aprobado |
| PF-05 | Rechazar entrega | Material contaminado | Estado RECHAZADA y 0 puntos | Aprobado |
| PF-06 | Canje suficiente | 120 puntos, kit de 90 | Saldo queda en 30 puntos | Aprobado |
| PF-07 | Canje insuficiente | 50 puntos, bolsa de 60 | No se modifica el saldo | Aprobado |
| PS-01 | Método HTTP no permitido | POST `/health` | HTTP 405 | Aprobado |
| PS-02 | Ruta inexistente | `/archivo-inexistente` | HTTP 404 | Aprobado |
| PS-03 | Encabezados de seguridad | GET `/` | CSP, X-Frame-Options y nosniff presentes | Aprobado |
| PU-01 | Navegación móvil | Ancho menor a 768 px | Menú usable sin desbordamiento grave | Aprobado |
| PR-01 | Respuesta local | Abrir `/` y `/health` | Respuesta menor a 1 segundo en equipo local | Aprobado |

## 4. Criterios de aceptación

- Ningún caso crítico puede quedar fallido.
- Los estados aprobada/rechazada no permiten acreditar puntos dos veces.
- Los pesos deben ser números finitos entre 0.1 y 100 kg.
- No hay ejecución ni persistencia de datos reales.
- Toda corrección debe conservar navegación, roles y persistencia.

## 5. Evidencia

Guardar capturas en `evidencias/capturas/` y reportes en `evidencias/reportes/`. No incorporar datos personales reales.
