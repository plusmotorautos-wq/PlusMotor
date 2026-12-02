# Acta de importación de mercado — 2026-12-02

- Migración aplicada a Supabase de PlusMotor: 20261202045917_create_market_observations_locked.
- Origen: personal_auto_market_observations de Kaizen. Destino: public.market_observations.
- 170 filas origen y destino, 6 verificadas con fecha, 4 sin precio positivo. Identificadores originales únicos con legacy_kaizen_id; ON CONFLICT DO NOTHING.
- Huella MD5 de JSONB ordenado por identificador: 152ed634ba5d1bf63c23d0a7095cd9f1, idéntica en ambos proyectos para los campos importados; excluye IDs nuevos y fecha de importación. No se transfirieron user_id ni notes.
- RLS habilitada; anon y authenticated sin SELECT ni INSERT, sin políticas de acceso. No hay usuarios Auth en destino al momento de la importación. No exponer la tabla hasta implementar autorización empresarial.
- Sin cambios en Kaizen; sin datos en GitHub. No significa que un aviso siga vigente ni que seis observaciones sean comparables entre sí. Precios no positivos conservados para auditoría, excluidos de tasación.
- Pendiente: clasificar 75 registros de vehículos para separar compras personales; 64 registros históricos y 64 precios de oferta pueden solaparse; 49 evaluaciones, 16 investigaciones y tarifa deben revisarse antes de traspaso. Integración del radar e IOK y pruebas del cliente pendientes.
