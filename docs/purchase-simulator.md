# Simulador de compra propia v0.1 — provisional

## Decisión
Evaluar una adquisición con costos explícitos, antes de negociar o comprometer capital. Usuario: responsable de compra. No ejecuta transacciones ni registra operaciones reales.

## Entradas
CLP enteros no negativos: compra, venta esperada (positiva), preparación, transferencia, logística, venta, impuestos ingresados manualmente y contingencia. Margen objetivo en puntos base (1500 = 15%, referencia editable provisional, no política aprobada). Los costos opcionales omitidos valen cero en el motor; la futura interfaz deberá pedir confirmación de que todos fueron considerados.

## Cálculo
- Costo total = compra + suma de costos adicionales.
- Utilidad estimada = venta esperada - costo total.
- Margen = utilidad / venta esperada × 100.
- Retorno sobre costo = utilidad / costo total × 100; nulo si costo total es cero.
- Utilidad objetivo = redondeo hacia arriba de venta esperada × margen objetivo.
- Compra máxima = venta esperada - utilidad objetivo - costos adicionales (límite mostrado no negativo; indicador separado cuando ni compra gratuita es viable).
- Holgura = límite matemático - compra propuesta.

La utilidad incluye solo los costos ingresados, no constituye utilidad contable definitiva. No calcula impuestos automáticamente ni financiación ni costo temporal de capital. No interpreta precios publicados como precios de cierre. No aplica a consignación. La aprobación final es humana.

## Validación y evolución
Probar margen y retorno diferenciados, pérdidas, límites exactos, redondeo, errores y desbordamiento. Contrastar con fórmulas reales de Kaizen Autos antes de adopción. La futura interfaz guardará procedencia de comparables y distinguirá observaciones verificadas de estimaciones. No se importaron datos ni código de Kaizen.
