# Lechem (לֶחֶם) · Estudio bíblico — guía de despliegue

App independiente de estudio bíblico: un solo `index.html`, la carpeta `biblia/` con los textos, y dos funciones de Netlify (`ia` y `noticias`).

## 1. Crear el proyecto de Firebase
1. Entra a https://console.firebase.google.com → **Agregar proyecto** (por ejemplo «lechem»).
2. **Authentication → Comenzar → Sign-in method** y habilita:
   - **Correo electrónico/contraseña**.
   - **Google** (opcional, para el botón «Continuar con Google»).
   - **Anónimo** (recomendado: así los visitantes sin cuenta también comparten el devocional del día y las traducciones).
   - En **Authentication → Configuración → Dominios autorizados** agrega tu dominio de Netlify (`tusitio.netlify.app`).
3. **Realtime Database → Crear base de datos** (elige ubicación y empieza en modo bloqueado). En la pestaña **Reglas** pega el contenido de `reglas-firebase-lechem.json` y pulsa **Publicar**.
4. (Opcional, para la Biblioteca en la nube) **Storage → Comenzar** y en **Reglas** pega `reglas-storage-lechem.rules`. Storage con el dominio `*.firebasestorage.app` puede pedir el plan Blaze; si no lo activas, la Biblioteca guarda los libros en la base de datos (más limitada).
5. **Configuración del proyecto (⚙️) → Tus apps → Web (</>)**: registra la app y copia el objeto `firebaseConfig`.
6. Abre `index.html`, busca `const LECHEM_FIREBASE = {` y reemplaza los valores por los de tu proyecto (apiKey, authDomain, databaseURL, projectId, storageBucket, messagingSenderId, appId).

Mientras no pegues la configuración, Lechem funciona en **modo local** (todo se guarda en el navegador).

## 2. Netlify
1. Sube la carpeta completa a un repositorio de GitHub (si la subida web falla por tamaño, sube primero `index.html`, `netlify/`, `netlify.toml` y los archivos sueltos, y luego la carpeta `biblia/` en varias tandas).
2. En Netlify: **Add new site → Import from Git**, elige el repositorio. No hace falta comando de compilación.
3. **Site configuration → Environment variables**: agrega `GEMINI_API_KEY` (tu clave de https://aistudio.google.com/apikey). Opcional: `GROQ_API_KEY` como respaldo.
4. Despliega. Las rutas `/api/ia` y `/api/noticias` ya están configuradas en `netlify.toml`.

## 3. Qué incluye
- **Portada**: hora y fecha en Ecuador e Israel en vivo, año gregoriano y año hebreo (Anno Mundi, con letras hebreas), fecha hebrea, fiesta bíblica en curso y la próxima, versículos del día del AT y del NT (copiar, compartir, descargar como imagen), devocional diario y pregunta del día (generados por IA una vez al día y guardados en Firebase para todos), noticias cristianas evangélicas en español y menú de áreas.
- **Biblia**: RV1909, RV1865, BES, KJV, BSB, hebreo y griego con Strong, interlineal, comparar versiones, diccionario, referencias, notas, subrayados, planes, sermones con IA y modo púlpito (sincronizados en tu cuenta).
- **Apócrifos, Archivo histórico, Arqueología, Mapas, Línea de tiempo y Biblioteca**.

## 4. Noticias
Se leen desde el servidor (función `noticias`) de: Protestante Digital, Evangélico Digital, Noticia Cristiana, BibliaTodo Noticias, CBN Mundo Cristiano y Puertas Abiertas. Si algún medio cambia la dirección de su canal RSS, la función intenta descubrirla en su página principal; las fuentes se editan en `netlify/functions/noticias.js` (lista `FUENTES`).
