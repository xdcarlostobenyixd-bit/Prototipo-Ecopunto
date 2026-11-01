# EcoPunto — Prototipo funcional

## Ejecución local

Requiere Node.js 18 o superior. No utiliza dependencias externas ni base de datos.

```bash
node server.mjs
```

Luego abrir `http://localhost:3000`.

## Flujo recomendado para la demostración

1. Entrar como **Ciudadano — Camila Rojas**.
2. Ir a **Registrar entrega**, elegir Centro Renca, plástico y un peso preliminar.
3. Enviar la entrega y mostrar que queda en estado **PENDIENTE**.
4. Usar «Cambiar rol de demostración» en el menú lateral; los datos del flujo se mantienen en localStorage.
5. Entrar como **Operador — Diego Valdés** y abrir la bandeja de validación.
6. Revisar el registro EP-0002, cambiar el peso validado si corresponde y aprobarlo.
7. Mostrar que se calculan los puntos y que el saldo del ciudadano cambia.
8. Volver a «Cambiar rol de demostración» y entrar como **Administrador — Ana Torres** para mostrar indicadores y trazabilidad.
9. Abrir **Ayuda y arquitectura** para explicar SaaS, IaaS, nube, seguridad, ética y los límites de la simulación.
10. Si se quiere comenzar desde cero, usar «Restablecer datos demo».
