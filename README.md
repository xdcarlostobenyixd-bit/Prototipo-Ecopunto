# EcoPunto — Prototipo funcional

## Ejecución local

Requiere Node.js 18 o superior. No utiliza dependencias externas ni base de datos.

```bash
node server.mjs
```

Luego abrir `http://localhost:3000`.

## Pruebas y entregables

```bash
npm test
npm run check
```

La carpeta `entregables/` contiene el plan de pruebas, el informe técnico, la bitácora SCRUM y los diagramas UML actualizados. Las capturas reales deben añadirse dentro de `entregables/evidencias/`.

## Flujo recomendado para la demostración

1. Entrar como **Ciudadano — Carlos Yañez**.
2. Ir a **Registrar entrega**, elegir Centro Renca, plástico y un peso preliminar.
3. Enviar la entrega y mostrar que queda en estado **PENDIENTE**.
4. Usar «Cambiar rol de demostración» en el menú lateral; los datos del flujo se mantienen en localStorage.
5. Entrar como **Operador — Felipe Humar** y abrir la bandeja de validación.
6. Revisar el registro EP-0002, cambiar el peso validado si corresponde y aprobarlo.
7. Mostrar que se calculan los puntos y que el saldo del ciudadano cambia.
8. Volver a «Cambiar rol de demostración» y entrar como **Administrador — Ana Torres** para mostrar indicadores y trazabilidad.
9. Abrir **Ayuda y arquitectura** para explicar SaaS, IaaS, nube, seguridad, ética y los límites de la simulación.
10. Si se quiere comenzar desde cero, usar «Restablecer datos demo».
