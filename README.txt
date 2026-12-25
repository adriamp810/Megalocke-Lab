LOCKELAB — TU AVENTURA, TUS REGLAS

WEB: https://adriamp810.github.io/Megalocke-Lab/

FUNCIONALIDADES
- Acceso obligatorio con cuenta de Firebase (registro con nombre, correo y contraseña; inicio por correo y contraseña, recuperación por correo).
- Menú inicial: Locke (Nuzlocke, Randomlocke y Megalocke) o Jugar partida normal. Cada cuenta puede guardar varias aventuras y continuar cualquiera de ellas.
- Selección de la edición exacta entre 21 juegos agrupados en 10 familias. Configura nombre, vidas (excepto partida normal), ruleta automática después de cada desafío y porcentaje de niveles de los líderes.
- Registro de rutas numeradas, zonas de encuentro adicionales y zonas especiales opcionales, con estados pendiente, captura y fallida; una captura por zona en los Lockes, capturas libres en partida normal.
- Tabla de gimnasios con nivel máximo base de la primera batalla y nivel ajustado según el porcentaje escogido. En Alola: pruebas y kahunas como desafíos. Para evitar imponer un orden incorrecto, se indica el siguiente recomendado y se pueden marcar los desafíos superados individualmente.
- Al terminar un juego de Megalocke, puedes elegir el siguiente conservando vidas, jugadores y el historial de las etapas anteriores. La nueva etapa empieza con capturas y medallas nuevas.
- Guardado privado online, protección frente a escrituras simultáneas y bloqueo de acceso antes de autenticarse. Importación de copias sin sobrescribir las demás aventuras. La biblioteca de partidas anterior se convierte a una aventura recuperable automáticamente.

CATÁLOGO DE DATOS
Rojo Fuego; HeartGold/SoulSilver; Rubí/Zafiro/Esmeralda; Rubí Omega/Zafiro Alfa; Diamante/Perla/Platino; Blanco/Negro; Blanco 2/Negro 2; X/Y; Sol/Luna; Ultra Sol/Ultra Luna. Los niveles son los de las primeras batallas, no de revanchas, y la dificultad normal cuando procede. El porcentaje se aplica así: redondear(nivel base x (1 + porcentaje/100)), dentro de los niveles 1–100 de Pokémon. Los enlaces a las fuentes de cada edición están en catalog.js y en el apartado Desafíos. Las áreas especiales se incluyen como opcionales, porque las reglas de capturas y eventos pueden variar entre partidas.

DESPLIEGUE
GitHub Pages sirve index.html, style.css, app.js, catalog.js, cloud.js y firebase-config.js. Los parámetros build en las referencias a los archivos evitan que el navegador mezcle código antiguo y nuevo. No es necesario añadirlos a la dirección que comparte el usuario.
El proyecto Firebase de Megalocke-Lab ya está configurado con Authentication de correo/contraseña y Cloud Firestore. No cambies las reglas de seguridad por un modo de prueba abierto. El archivo firestore.rules define que cada UID solo puede leer/escribir su propio documento y que las revisiones deben ser secuenciales. Las nuevas aventuras conservan ese mismo documento y no requieren modificar las reglas. La API key web es configuración pública de Firebase; no se deben subir credenciales privadas.

Para un proyecto Firebase distinto: crea una aplicación Web, configura firebase-config.js, activa Authentication Email/Password, agrega el dominio de GitHub Pages a Authorized domains, crea Firestore (default) en producción y publica firestore.rules. No hace falta Firebase Hosting.

El código original del proyecto sigue en https://github.com/adriamp810/Megalocke-Lab. Esta es una herramienta independiente de gestión de aventuras, no es un juego ni una web oficial de Pokémon.
