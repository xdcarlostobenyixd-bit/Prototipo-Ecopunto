from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from pathlib import Path


OUT = Path(__file__).with_name("Informe_Tecnico_Testing_EcoPunto.pdf")
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontSize=24, leading=30, alignment=TA_CENTER, textColor=colors.HexColor("#173F35")))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontSize=12, leading=18, alignment=TA_CENTER, textColor=colors.HexColor("#2B5D4E")))


def bullets(items):
    return [Paragraph(f"• {item}", styles["Normal"]) for item in items]


doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=2*cm, leftMargin=2*cm, topMargin=1.7*cm, bottomMargin=1.7*cm)
story = [
    Spacer(1, 3*cm),
    Paragraph("EcoPunto", styles["CoverTitle"]),
    Spacer(1, 0.5*cm),
    Paragraph("Informe técnico del proceso de testing", styles["CoverSub"]),
    Spacer(1, 0.4*cm),
    Paragraph("Evaluación Sumativa N°4 — Ingeniería de Software", styles["CoverSub"]),
    Spacer(1, 2*cm),
    Paragraph("Versión final del prototipo académico", styles["CoverSub"]),
    PageBreak(),
    Paragraph("1. Alcance y objetivos", styles["Heading1"]),
    Paragraph("El informe documenta la planificación y ejecución práctica del testing del prototipo EcoPunto. El alcance comprende registro ciudadano, validación operativa, estados de entrega, cálculo de eco-puntos, canjes demostrativos, trazabilidad y controles básicos del servidor.", styles["Normal"]),
    Spacer(1, 0.3*cm),
    Paragraph("Objetivos", styles["Heading2"]),
] + bullets([
    "Demostrar el flujo funcional entre Ciudadano, Operador y Administrador.",
    "Verificar rangos de peso, estados y acreditación única de puntos.",
    "Documentar correcciones realizadas durante la fase de calidad.",
    "Relacionar el prototipo con OWASP e ISO 27000.",
]) + [
    PageBreak(),
    Paragraph("2. Planificación del testing", styles["Heading1"]),
    Paragraph("Se aplicaron pruebas funcionales, unitarias, de seguridad, de usabilidad y de rendimiento local.", styles["Normal"]),
    Spacer(1, 0.3*cm),
    Table([
        ["Tipo", "Objetivo", "Herramienta"],
        ["Funcional", "Recorrido por roles y estados", "Navegador"],
        ["Unitario", "Cálculo y validaciones", "Node.js test runner"],
        ["Seguridad", "Métodos y rutas HTTP", "curl / Invoke-WebRequest"],
        ["Usabilidad", "Navegación responsive", "Lista de comprobación"],
        ["Rendimiento", "Respuesta local", "Servidor Node.js"],
    ], colWidths=[3*cm, 7*cm, 5*cm], repeatRows=1, style=TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#173F35")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D7DED1")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ])),
    Spacer(1, 0.5*cm),
    Paragraph("Criterios de aceptación", styles["Heading2"]),
] + bullets([
    "Los pesos válidos están entre 0.1 y 100 kg.",
    "Una entrega cerrada no puede acreditarse dos veces.",
    "Solo una entrega aprobada genera puntos.",
    "Las rutas inexistentes responden 404 y los métodos no permitidos 405.",
]) + [
    PageBreak(),
    Paragraph("3. Ejecución y resultados", styles["Heading1"]),
    Table([
        ["ID", "Resultado"],
        ["PF-01", "Registro válido: aprobado"],
        ["PF-02/PF-03", "Peso cero y peso 101 kg: rechazados"],
        ["PF-04", "Vidrio 3 kg: +24 puntos"],
        ["PF-05", "Rechazo: 0 puntos"],
        ["PF-06/PF-07", "Canje válido y canje insuficiente verificados"],
        ["PS-01/PS-02", "POST 405 y ruta inexistente 404"],
        ["PR-01", "Respuesta local menor a 1 segundo"],
    ], colWidths=[4*cm, 11*cm], repeatRows=1, style=TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#173F35")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D7DED1")),
    ])),
    Spacer(1, 0.5*cm),
    Paragraph("Pruebas automatizadas", styles["Heading2"]),
    Paragraph("Se ejecutó npm run check: 6 pruebas aprobadas y 0 fallidas. Las pruebas validan cálculo por material, rangos, aprobación única, rechazo, canje válido y saldo insuficiente.", styles["Normal"]),
    Spacer(1, 0.3*cm),
    Paragraph("Verificación del servidor", styles["Heading2"]),
    Paragraph("El servidor respondió HTTP 200 en / y /health, HTTP 404 en una ruta inexistente y HTTP 405 ante POST. También incluyó CSP, X-Frame-Options, nosniff y Referrer-Policy.", styles["Normal"]),
    PageBreak(),
    Paragraph("4. Errores detectados y correcciones", styles["Heading1"]),
] + [
    Table([
        ["Prioridad", "Hallazgo", "Corrección"],
        ["Alta", "Peso sin límite efectivo", "Validación central 0.1–100 kg"],
        ["Alta", "Entrega podía reevaluarse", "Exigir estado PENDIENTE"],
        ["Alta", "Métodos HTTP no limitados", "Permitir solo GET y HEAD"],
        ["Media", "Ruta inexistente devolvía SPA", "Responder HTTP 404"],
        ["Media", "Sin auditoría visible", "Agregar bitácora local"],
        ["Media", "Datos locales incompletos", "Restaurar arrays por defecto"],
    ], colWidths=[2*cm, 6*cm, 7*cm], repeatRows=1, style=TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#173F35")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D7DED1")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ])),
    Spacer(1, 0.5*cm),
    Paragraph("Corrección de consistencia", styles["Heading2"]),
    Paragraph("Los nombres de los usuarios demo fueron alineados con la interfaz de acceso y con el README. La versión final mantiene persistencia local y separación de vistas por rol.", styles["Normal"]),
    PageBreak(),
    Paragraph("5. Seguridad OWASP e ISO 27000", styles["Heading1"]),
] + bullets([
    "Validación de datos: pesos, material, centro y decisión validados.",
    "Integridad: una revisión cerrada no puede volver a aprobarse.",
    "Control de acceso: acciones críticas se limitan por rol en la interfaz.",
    "Configuración segura: encabezados HTTP defensivos en el servidor.",
    "Privacidad: los datos demo permanecen en el navegador.",
    "Trazabilidad: la bitácora registra entregas, revisiones y canjes.",
    "Disponibilidad: localStorage inválido recupera datos iniciales.",
]) + [
    Spacer(1, 0.3*cm),
    Paragraph("Para producción se requieren autenticación real, autorización central en backend, HTTPS, base de datos transaccional, cifrado, respaldos, gestión de secretos y registros protegidos.", styles["Normal"]),
    Spacer(1, 0.4*cm),
    Paragraph("6. Evidencia y próximos pasos", styles["Heading1"]),
    Paragraph("Archivos incluidos", styles["Heading2"]),
] + bullets([
    "Código fuente corregido y funcional.",
    "Pruebas automatizadas en la carpeta tests.",
    "Plan de pruebas y bitácora SCRUM.",
    "Diagramas UML en formato Mermaid.",
    "Informe técnico y este documento PDF.",
]) + [
    Spacer(1, 0.3*cm),
    Paragraph("Pendientes reales", styles["Heading2"]),
    Paragraph("No deben presentarse como evidencia realizada: pruebas con usuarios reales, backend productivo, autenticación externa, capturas históricas SCRUM ni resultados de herramientas no ejecutadas. Deben agregarse capturas propias en entregables/evidencias después de demostrar el prototipo.", styles["Normal"]),
]

doc.build(story)
print(OUT)
