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

RETOS DIARIOS
En el menú principal aparecen Reto y Locke. Los seis campeones (Azul, Lance, Máximo, Cintia, Iris, Dianta) tienen sus equipos personalizados al nivel 80 y sin megas. El mismo equipo aleatorio de cada campeón se genera de manera determinista para todos los usuarios hasta las 14:00 (hora de Madrid). Hay 386 especies y dos sets legales por especie; Dusclops y Vigoroth llevan Mineral Evolutivo. Ditto y Unown tienen solamente los movimientos que pueden aprender legalmente.
Los retos se abren al pulsar el campeón sin revelar su equipo. El ranking usa el nombre registrado de la cuenta. Cada reto permite tres intentos iniciados por día; una victoria cierra el reto y suma 5, 2 o 1 punto respectivamente. Rendirse cuenta como derrota. Los combates se reanudan con la misma semilla y las decisiones guardadas en el documento privado de la cuenta.
El ranking global tiene los siete ámbitos (general y las seis regiones) y tres periodos (día, semana desde el lunes e histórico). Para activarlo, el propietario del proyecto Firebase debe publicar las reglas actualizadas de firestore.rules en Firestore Database > Reglas. Mientras no estén publicadas, se puede jugar y los puntos personales quedan guardados; el ranking muestra un aviso y se sincroniza cuando se habilita. No se comparten correos ni datos de las aventuras. Clasificaciones amistosas: el motor funciona en el navegador; no hay servidor antitrampas.
Motor: @pkmn/sim 0.11.3 (MIT), Pokémon Showdown; licencia en MAXIMO-LICENSE.txt. Datos de sets construidos con @pkmn/randoms 0.11.3 y el validador de Anything Goes de sexta generación. Nombres españoles y sprites de PokeAPI. Inspirado en Reto Cintia de Renclot; interfaz y flujo propios.

Locke permite una única partida guardada por cuenta: borrar la anterior requiere confirmación. Si una cuenta conserva varias del sistema anterior, se mantiene cada una hasta que el usuario elija cuáles borrar. El historial de etapas del Megalocke forma parte de su única partida.
Arena visual: interfaz de consola con sprites delanteros y de espalda de PokeAPI, fondos propios inspirados en la sala y los colores de cada campeón (Kanto, Johto, Hoenn, Sinnoh, Teselia y Kalos). El sistema reproduce los eventos del motor por orden: animaciones de ataque, pérdida/recuperación progresiva de PS, cambios y debilitamientos. La velocidad se puede cambiar entre ×1, ×2 y ×4. Fuentes visuales de referencia: capturas de las ediciones originales y hojas de Battle Backgrounds de The Spriters Resource. No se incluye banda sonora.
