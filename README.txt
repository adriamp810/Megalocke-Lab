LOCKE LAB 2.0 — CUENTAS Y GUARDADO EN LA NUBE

Novedades
- Registro con nombre, correo y contraseña. Acceso con correo y contraseña y recuperación por email.
- Sesión persistente hasta cerrar sesión; no almacena contraseñas en el navegador.
- Partida privada por cuenta en Cloud Firestore, guardada tras cada cambio y recuperada al abrir desde otro dispositivo.
- Si dos dispositivos guardan sobre la misma partida a la vez, no se sobreescribe silenciosamente: aparece un aviso para exportar y recargar.
- Se conservan el equipo, capturas, ruleta, clasificación, ajustes y exportación/importación JSON.
- Si había una partida local de la versión 1.0, se conserva en el navegador original. Al entrar en Ajustes puedes importar ese guardado anterior manualmente. También puedes exportar JSON de la versión antigua antes de publicar la nueva.

ACTIVACIÓN INICIAL (solo una vez; no subir los archivos aún si falta este paso)
1. Ve a https://console.firebase.google.com/ y crea un proyecto llamado Megalocke-Lab. Usa el plan gratuito Spark para empezar. Google Analytics es opcional; esta aplicación no lo necesita.
2. En la pantalla del proyecto, registra una aplicación Web (icono </>). Llámala Locke Lab. No marques Firebase Hosting; GitHub Pages ya aloja la web.
3. Firebase mostrará un objeto firebaseConfig. Copia únicamente la configuración web pública (apiKey, authDomain, projectId, appId y las demás propiedades que muestre) al archivo firebase-config.js. Mantén `export const firebaseConfig = { ... };`. No pongas claves privadas, cuenta de servicio ni contraseñas en el repositorio.
4. En Authentication > Sign-in method activa Email/Password (correo y contraseña), no Email link. En Authentication > Settings > Password policy selecciona mínimo 8 caracteres si está disponible. Añade adriamp810.github.io como dominio autorizado en Authentication > Settings > Authorized domains.
5. En Firestore Database crea una base de datos (default) en una región apropiada, por ejemplo una europea si está disponible. Selecciona modo producción (no test). Abre la pestaña Rules, copia el contenido completo del archivo firestore.rules y pulsa Publish. Es imprescindible para que cada cuenta solo pueda acceder a sus datos.
6. Una vez configurado Firebase, sube/reemplaza AL MISMO repositorio GitHub Megalocke-Lab (rama main, raíz): index.html, style.css, app.js, cloud.js, firebase-config.js, README.txt y firestore.rules. No hace falta que subas un ZIP; descomprímelo antes. Guarda con Commit changes y espera a que Pages publique.
7. Comprueba en una ventana privada que la web muestra el acceso; registra una cuenta de prueba con un correo tuyo, haz un cambio y recarga. Verifica que el cambio se conserva, cierra sesión y prueba otra cuenta. El botón ¿Olvidaste la contraseña? envía el enlace desde Firebase.

Notas
- Internet es necesario para entrar y guardar. Si el guardado falla, reintenta o exporta JSON antes de salir.
- Cada cuenta tiene una aventura independiente, con varios jugadores dentro como en la versión anterior. No son salas multijugador compartidas.
- La configuración web de Firebase no es un secreto, pero las reglas de seguridad publicadas sí son críticas. Nunca uses reglas allow read, write: if true.
- Puedes modificar estructura en index.html, estilos en style.css y lógica de juego en app.js. cloud.js controla el acceso y los guardados.

Documentación oficial:
https://firebase.google.com/docs/auth/web/password-auth?hl=es
https://firebase.google.com/docs/firestore/security/rules-conditions?hl=es
https://firebase.google.com/docs/web/setup
