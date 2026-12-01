# Separación Kaizen / PlusMotor
Origen: luissaezcandia-hash/personal-kaizen, commit 20f8f94985cf97d567b7e3ea8df5e3813ac7eb35, src/components/detailing/AutomotiveWorkspace.tsx.
Kaizen conserva academia, progreso y vehículos personales. PlusMotor recibe inteligencia de mercado, radar, evaluación, negociación y operaciones.
Primera extracción: pesos y niveles IOK, factores manuales y veto independiente. No reproduce todavía sugerencias automáticas ni anulaciones justificadas.
Pendiente: comparables con tres referencias individuales equivalentes validadas, radar con presupuesto, preinspección, conciliación margen sobre venta/ROI y costos, autenticación y RLS, integración visual.
Tablas origen identificadas en código: personal_purchases (vehiculo), personal_purchase_prices, personal_vehicle_research, personal_auto_evaluations, personal_auto_market_observations, personal_auto_market_history. No encontradas en los proyectos activos consultados de Plus Gráfica y PlusMotor. Falta localizar proyecto real de Kaizen y verificar conteos. No importar datos personales, usuarios, credenciales, documentos o archivos privados. Mantener origen intacto; usar mapeo de IDs, importación idempotente, conciliación y verificación previa a producción.
Primer intento de validación del núcleo ampliado falló; se reduce alcance al IOK. Pruebas Node añadidas, pendientes de ejecución. No se toca producción.
