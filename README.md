# PlusMotor Control

Sistema interno de gestión e inteligencia comercial de PlusMotor. Proyecto independiente de Plus Gráfica y Personal Kaizen.

## Objetivo
Comprar bien, controlar el capital y convertir cada operación en aprendizaje reutilizable.

Flujo: radar → evaluación → simulación → decisión humana → compra/consignación → preparación → publicación → venta → aprendizaje.

## Arquitectura acordada
- Aplicación interna: React, TypeScript y Vite; interfaz adaptativa inspirada en Plus Control.
- Catálogo público: superficie independiente, solo datos comerciales autorizados.
- Base de datos: proyecto Supabase exclusivo de PlusMotor, con autenticación y RLS. No compartir credenciales ni tablas con Personal Kaizen.
- GitHub: código y versiones. Vercel: publicación futura.
- Kaizen Autos: fuente candidata de componentes y observaciones históricas. Revisar código, reglas, licencias y procedencia antes de importar. No modificar Personal Kaizen.

## Primera entrega
Núcleo de cálculo de compra propia en CLP, separado de la interfaz y de la persistencia. El cálculo no representa una tasación ni autoriza compras. Los precios de publicación y los precios de cierre comprobados se distinguirán en el radar.

## Secuencia
1. Revisar Kaizen Autos (pendiente: acceso de lectura).
2. Núcleo de simulación y pruebas; contrastar reglas con Kaizen.
3. App interna: autenticación, escritorio, radar, simulador, inventario.
4. Compras, preparación, ventas y caja; consignación como flujo separado.
5. Catálogo público y aprendizaje con ventas verificadas.

## Límites
No publicar datos de clientes, márgenes, precios máximos de compra o documentos. No introducir valores simulados en registros reales. No almacenar claves privadas en GitHub o frontend. No aplicar migraciones ni desplegar producción hasta verificar proyecto y controles de acceso.

## Pruebas locales
Una vez incorporado el núcleo: `node --test` (Node 22+). Sin dependencias externas para el cálculo inicial.
