# Diagramas UML actualizados

## Diagrama de clases

```mermaid
classDiagram
  class Usuario {
    id
    nombre
    rol
    saldo
  }
  class Ciudadano
  class Operador
  class Administrador
  class Entrega {
    id
    pesoPreliminar
    pesoValidado
    estado
    puntos
  }
  class Centro
  class Material
  class Recompensa {
    id
    costo
  }
  class RegistroAuditoria {
    id
    accion
    actor
    fecha
  }
  Usuario <|-- Ciudadano
  Usuario <|-- Operador
  Usuario <|-- Administrador
  Ciudadano "1" --> "*" Entrega
  Entrega "*" --> "1" Centro
  Entrega "*" --> "1" Material
  Ciudadano "*" --> "*" Recompensa
  Entrega "*" --> "*" RegistroAuditoria
```

## Diagrama de casos de uso

```mermaid
flowchart LR
  C[Ciudadano] --> R[Registrar entrega]
  C --> H[Consultar historial]
  C --> K[Canjear recompensa]
  O[Operador] --> V[Validar entrega]
  O --> X[Revisar historial operativo]
  A[Administrador] --> I[Consultar indicadores]
  A --> T[Consultar trazabilidad]
  V --> P[Calcular eco-puntos]
```

## Diagrama de secuencia — aprobación

```mermaid
sequenceDiagram
  participant C as Ciudadano
  participant S as Sistema
  participant O as Operador
  C->>S: Registrar entrega
  S-->>C: PENDIENTE
  O->>S: Abrir entrega pendiente
  O->>S: Confirmar peso y aprobar
  S->>S: Validar rango y estado
  S->>S: Calcular puntos
  S->>C: Actualizar saldo y trazabilidad
```

## Diagrama de actividad

```mermaid
flowchart TD
  A[Inicio] --> B[Ciudadano registra entrega]
  B --> C{Datos válidos?}
  C -->|No| D[Mostrar error]
  C -->|Sí| E[Pendiente]
  E --> F[Operador revisa]
  F --> G{Aprobar?}
  G -->|Sí| H[Validar peso]
  H --> I[Calcular puntos]
  I --> J[Acreditar saldo]
  G -->|No| K[Rechazar sin puntos]
  J --> L[Registrar auditoría]
  K --> L
  L --> M[Fin]
```
