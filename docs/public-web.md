# Web pública v2.0

Identidad gráfica reutilizada de PlusMotor Control (vectores reconstruidos del manual aprobado), nueva página responsive, navegación móvil, buscador por marca/modelo/versión, categorías, filtros de precio/año/km/transmisión y ordenamiento, fichas con enlace compartible y galería, formularios de compra/venta/consignación que preparan correo (no envían automáticamente). SEO básico con título, descripción, Open Graph y robots. Sin dependencias externas ni imágenes de terceros; se usan iconos originales de categorías y el isotipo, no fotografías de inventario ficticio.

## Datos públicos
`web/vehicles.json` empieza vacío. No importar información de Kaizen Autos al catálogo ni simular existencias. El modelo esperado contiene id, published=true, status=available, brand, model, version, type, year, km, transmission, fuel, price (CLP entero), location, photos (URLs HTTPS o rutas locales), description y publishedAt (ISO). Incluir en el JSON exclusivamente campos autorizados. El filtro cliente NO es un control de seguridad: nunca incluir borradores, costos, margen, contactos, patentes ni documentos en el archivo público. La futura API de Supabase debe entregar únicamente campos y vehículos autorizados desde el servidor; definir RLS y verificar antes de conectar. No se modificó la base de datos ni Control.

## Pendientes de lanzamiento
Validar correo de contacto, número de WhatsApp Business, dominio y DNS, política de privacidad para una futura captura persistente, catálogo real, fotografías propias, eventos de analítica y SEO por ficha (renderizado/metadata específico, sitemap cuando existan fichas). Actualmente no se rastrean usuarios ni se guardan formularios. El vínculo del dominio se administra exclusivamente en el proyecto web. No tocar protección de Control.

Pruebas de lógica: node --test tests/public-catalog.test.mjs. Pruebas de navegador pendientes: navegación, móvil, detalle, galería, correo y dominio.
