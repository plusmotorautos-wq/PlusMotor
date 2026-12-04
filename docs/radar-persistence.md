# Radar persistente: activación
La migración 20261203150500 crea miembros explícitos y revisiones append-only por usuario. Conserva intacta market_observations y su acceso bloqueado. No hay inscripción pública en Control. La pertenencia se concede administrativamente por UUID de una cuenta Auth confirmada; no se autoriza por metadata editable. No conceder acceso a todo authenticated. No registrar credenciales ni datos reales en GitHub.

## Configuración
VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY exclusivamente con URL del proyecto PlusMotor y clave publicable activa. Nunca usar service_role o secret. Variables de preview configuradas en Vercel para esta rama. Producción requiere configuración separada tras validación. El cliente REST evita dependencias nuevas, usa sesión en memoria, no guarda credenciales ni fichas en localStorage. Al recargar se inicia sesión de nuevo; las fichas confirmadas se recuperan del servidor. No hay renovación automática de sesión en esta primera entrega.

## Alta del primer usuario
1. En Supabase Auth > Users, crear/invitar la cuenta empresarial autorizada. Definir contraseña en entorno oficial, no por chat. Confirmar correo.
2. Revisar la cuenta y, como administrador del proyecto, insertar su UUID en radar_members. No habilitar cuentas desconocidas. No publicar UUID/correos en issues.
3. Probar con usuario autorizado y otro sin pertenencia. El acceso a cada ficha es individual por ahora; colaboración multiusuario requiere diseño posterior.
4. No utilizar la app pública con datos reales hasta verificar protección de acceso, almacenamiento y restauración.

## Pruebas de aceptación antes del merge
- Ejecutar node --test y build Vite. Verificar login, logout y expiración.
- Crear ficha sintética autorizada, verificar respuesta servidor, recargar, iniciar sesión y recuperar; agregar cambio, comprobar ambas revisiones.
- Comprobar error de red y colisión: no mostrar guardado exitoso, conservar texto de entrada mientras siga abierta la vista, reconciliar reintento. Una ficha no confirmada no tiene garantía de recuperación.
- Verificar usuario sin pertenencia no lee/escribe; acceso cruzado entre usuarios denegado; cliente no modifica ni borra revisiones.
- Revisar límites de paginación/captura y concurrencia antes de escalar; revisar backup y restauración. No confundir historial append-only con backup.
- Verificar que simulaciones temporales no se anuncien como guardadas; su persistencia e integración con ficha siguen pendientes.
- Revisar importación de los 170 registros históricos sin duplicar ni cambiar su procedencia, con autorización y modelo de relación definido.
