# SAST-IA

> Proyecto de la asignatura IEU — Universidad de Huelva

**SAST-IA** es un workflow de **n8n** que actúa como un analizador de seguridad de código (SAST, *Static Application Security Testing*) accesible desde **Telegram**. El usuario envía un fichero de código, un proyecto comprimido en `.zip` o pega código directamente, y el bot lo analiza con **Google Gemini** para detectar vulnerabilidades y devolver un **informe en PDF** junto con una **hoja de cálculo** con los hallazgos.

El workflow incluye control de usuarios autorizados, gestión del consentimiento para el envío de código a la API de Google Gemini, verificación de los hallazgos frente al código original, generación del informe, almacenamiento del histórico y envío del histórico por correo electrónico.

El archivo `SAST-IA.json` es una **plantilla lista para importar**: no contiene claves, credenciales ni IDs personales. Cada persona que quiera probarlo debe configurar sus propias cuentas y sustituir los dos placeholders que se indican más abajo.

## Features

- **Interfaz en Telegram** — el usuario interactúa con el bot mediante mensajes, ficheros y comandos.

- **Control de acceso** — solo los usuarios registrados en la hoja `Usuarios` con estado `AUTORIZADO` pueden usar el bot.

- **Consentimiento explícito** — antes del primer análisis el bot explica que el código se enviará a Google Gemini y pide responder `ACEPTO`. El consentimiento se puede revocar con `/revocar`.

- **Múltiples formatos de entrada** — código pegado en el chat, fichero de código o proyecto `.zip`.

- **Formatos admitidos** — `.py`, `.java`, `.cs`, `.cpp`, `.c`, `.h`, `.hpp`, `.js`, `.ts`, `.php`, `.go` y `.rb`.

- **Límites configurables** — máximo de ficheros, caracteres totales y tamaño de ficheros/ZIP definidos en el nodo `Config`.

- **Clasificación de intención con IA** — Gemini decide si el mensaje contiene código para analizar, una petición de ayuda/informes o un posible intento de *prompt injection*.

- **Análisis de vulnerabilidades con Gemini** — genera hallazgos estructurados con fichero, línea, código, título, CWE, severidad, explicación, escenario de explotación y solución propuesta.

- **Verificación de hallazgos** — cada hallazgo se contrasta con la línea real del código original y se descartan los que no se pueden verificar.

- **Informe en PDF** — se construye un informe HTML y se convierte a PDF mediante **Gotenberg** (Chromium).

- **Hoja de cálculo por informe** — copia una plantilla de Google Sheets, escribe los hallazgos, la comparte como lector y envía el enlace por Telegram.

- **Histórico** — registra los informes en `SAST_DB` y permite consultarlos, recuperarlos por ID o descargarlos.

- **Envío por correo** — el histórico se puede enviar en un `.zip` a un correo mediante Gmail.

## Comandos del bot

| Comando | Descripción |
| --- | --- |
| `/ayuda` | Muestra la ayuda y los formatos admitidos. |
| `/informes` | Lista los últimos informes del usuario. |
| `/informe <ID>` | Recupera un informe concreto por su ID. |
| `/revocar` | Retira el consentimiento para el uso de IA. |
| `/historico` | Envía por Telegram un ZIP con todos los informes del usuario. |
| `/historico <correo>` | Envía el ZIP con los informes al correo indicado. |

## Tech Stack

| Capa | Tecnología |
| --- | --- |
| Orquestación | n8n |
| Interfaz | Telegram Bot API |
| IA | Google Gemini (Google AI Studio, nodos LangChain de n8n) |
| Persistencia | Google Sheets (`SAST_DB`) |
| Plantillas e informes | Google Drive / Google Sheets |
| Generación de PDF | HTML + Gotenberg (Chromium) |
| Correo | Gmail OAuth2 |
| Formato de distribución | Export JSON de n8n (`SAST-IA.json`) |

## Estructura del repositorio

```
IEU/
└── n8n/
    ├── SAST-IA.json   # Workflow de n8n como plantilla
    └── README.md      # Este documento
```

## Cómo funciona el flujo

1. Llega un mensaje o fichero por Telegram y se normaliza.
2. Se busca al usuario en la hoja `Usuarios` de `SAST_DB` y se comprueba que su estado sea `AUTORIZADO`.
3. Si no ha dado consentimiento, el bot lo solicita y guarda la respuesta.
4. Se valida el fichero/ZIP, se extrae el código admitido y se empaqueta con numeración de líneas.
5. Gemini clasifica la intención del mensaje (analizar código, ayuda, informes, posible *prompt injection*).
6. Gemini analiza el código y devuelve hallazgos estructurados; después se verifican contra las líneas reales del código.
7. Se genera un informe HTML, se convierte a PDF con Gotenberg y se envía por Telegram.
8. Se copia una plantilla de Google Sheets, se escriben los hallazgos, se comparte la hoja y se registra el informe en `SAST_DB`.
9. Los comandos `/informes`, `/informe` e `/historico` consultan los informes guardados.

## Prerrequisitos

- **n8n** (instancia propia o cloud) con los nodos de LangChain disponibles (`@n8n/n8n-nodes-langchain`).
- **Bot de Telegram** creado con [@BotFather](https://t.me/BotFather) y su token.
- Un proyecto de **Google Cloud** con las APIs habilitadas:
  - Google Sheets API
  - Google Drive API
  - Gmail API
- Credenciales OAuth2 de Google para n8n (Sheets, Drive y Gmail).
- Una **API key de Google AI Studio** para Gemini.
- Un servicio **Gotenberg** accesible desde n8n (por defecto el workflow usa `http://gotenberg:3000`).
- Una hoja de cálculo `SAST_DB` y una plantilla `Plantilla_Informe_SAST` preparadas como se explica abajo.

## Montaje paso a paso

### 1. Levantar n8n y Gotenberg (opcional si ya tienes n8n)

Si partes de cero, este `docker-compose.yml` levanta n8n y Gotenberg en la misma red, de forma que la URL `http://gotenberg:3000/forms/chromium/convert/html` del workflow funciona directamente:

```yaml
services:
  n8n:
    image: n8nio/n8n:latest
    ports:
      - "5678:5678"
    environment:
      - N8N_HOST=localhost
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - WEBHOOK_URL=http://localhost:5678/
      - GENERIC_TIMEZONE=Europe/Madrid
    volumes:
      - n8n_data:/home/node/.n8n
    networks:
      - n8n-net

  gotenberg:
    image: gotenberg/gotenberg:8
    restart: unless-stopped
    networks:
      - n8n-net

networks:
  n8n-net:

volumes:
  n8n_data:
```

```bash
docker compose up -d
```

Abre n8n en `http://localhost:5678` y crea tu cuenta de administrador.

> **Nota sobre Telegram:** el trigger de Telegram necesita que n8n sea accesible por HTTPS desde Internet para recibir los webhooks. En local puedes usar un túnel (por ejemplo Cloudflare Tunnel o ngrok) y poner la URL pública en `WEBHOOK_URL`; en n8n Cloud ya viene resuelto. Si usas otro nombre de servicio para Gotenberg o no usas Docker, cambia la URL del nodo `Generar PDF` por la dirección correcta.

### 2. Crear el bot de Telegram

1. Habla con [@BotFather](https://t.me/BotFather), envía `/newbot` y sigue las instrucciones.
2. Copia el token que te da.
3. En n8n crea la credencial **Telegram account** (tipo *Telegram API*) con ese token.

### 3. Configurar Google Cloud (Sheets, Drive y Gmail)

1. Entra en [Google Cloud Console](https://console.cloud.google.com/) y crea o selecciona un proyecto.
2. Ve a **APIs y servicios → Biblioteca** y habilita:
   - **Google Sheets API**
   - **Google Drive API**
   - **Gmail API**
3. Ve a **APIs y servicios → Pantalla de consentimiento OAuth**:
   - Tipo de usuario: **Externo**.
   - Rellena los datos obligatorios.
   - Añade tu cuenta de Gmail como **usuario de prueba**.
4. Ve a **APIs y servicios → Credenciales → Crear credenciales → ID de cliente OAuth**:
   - Tipo: **Aplicación web**.
   - En **URI de redireccionamiento autorizados** pega la *Redirect URI* que muestra n8n al crear la credencial OAuth2 (normalmente `http://localhost:5678/rest/oauth2-credential/callback` o la URL pública de tu n8n).
   - Copia el **Client ID** y el **Client Secret**.
5. En n8n crea estas credenciales OAuth2 y pulsa **Sign in with Google** en cada una:
   - **Google Sheets account** (*Google Sheets OAuth2 API*)
   - **Google Drive account** (*Google Drive OAuth2 API*)
   - **Gmail account** (*Gmail OAuth2 API*)

> Las tres credenciales pueden usar el mismo Client ID y Client Secret de Google Cloud. En n8n se guardan por separado para cada servicio.

### 4. Crear la API key de Gemini

1. Entra en [Google AI Studio](https://aistudio.google.com/) y genera una API key.
2. En n8n crea la credencial **Google Gemini(PaLM) Api account** con esa key.

### 5. Preparar las hojas de cálculo

#### 5.1. Base de datos `SAST_DB`

Crea una hoja de cálculo en Google Sheets llamada `SAST_DB` con dos pestañas:

**Usuarios**

| user_id | canal | nombre | fecha_alta | estado | consent | consent_date | consent_version | analisis_hoy | fecha_ultimo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- `user_id`: ID numérico de Telegram del usuario.
- `estado`: debe valer `AUTORIZADO` para permitir el uso del bot.
- `consent`: se actualiza automáticamente a `TRUE`/`FALSE` cuando el usuario acepta o revoca.
- El resto de columnas son informativas/opcionales, pero se recomienda mantenerlas.
- La fila 1 debe contener exactamente esas cabeceras.

**Informes**

| report_id | user_id | canal | fecha | lenguaje | n_hallazgos | severidad_max | resumen | pdf_file_id | sheet_url |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- La fila 1 debe contener exactamente esas cabeceras.

#### 5.2. Plantilla `Plantilla_Informe_SAST`

Crea otra hoja de cálculo llamada `Plantilla_Informe_SAST` cuya **primera pestaña** se llame `Hallazgos` y tenga estas cabeceras en la fila 1:

| Archivo | Linea | Codigo | Titulo | CWE | Severidad | PorQue | Explotacion | Solucion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

El workflow copiará esta plantilla para cada informe, escribirá los hallazgos en la copia y compartirá la copia como lector.

### 6. Obtener los IDs de tus hojas de cálculo

Abre cada hoja en el navegador; la URL tiene esta forma:

```
https://docs.google.com/spreadsheets/d/ID_DE_LA_HOJA/edit
```

Copia la parte que está entre `/d/` y `/edit`:

- `SAST_DB` → será tu `YOUR_SAST_DB_SPREADSHEET_ID`.
- `Plantilla_Informe_SAST` → será tu `YOUR_TEMPLATE_SPREADSHEET_ID`.

### 7. Sustituir los placeholders del JSON

Antes de importar `SAST-IA.json`, abre el archivo con un editor de texto y usa *Buscar y reemplazar* para cambiar todas las apariciones de:

| Placeholder | Sustituir por |
| --- | --- |
| `YOUR_SAST_DB_SPREADSHEET_ID` | ID de tu hoja `SAST_DB` |
| `YOUR_TEMPLATE_SPREADSHEET_ID` | ID de tu hoja `Plantilla_Informe_SAST` |

Guarda el archivo modificado.

> Si prefieres no editar el JSON a mano, importa tal cual y después abre en n8n cada nodo de Google Sheets para seleccionar tu hoja desde el desplegable (`Buscar usuario`, `Registrar consentimiento`, `Retirar consentimiento`, `Guardar informe`, `Leer informes`, `Buscar informe`, `Leer informes1`) y el nodo `Copiar plantilla` para seleccionar tu plantilla. El nodo `Escribir hallazgos` usa la copia dinámica y debe apuntar a la pestaña `Hallazgos` (`gid=0`), que será la primera pestaña de tu plantilla.

### 8. Importar el workflow en n8n

1. En n8n, abre el editor de workflows y usa el menú **⋯ → Import from File** (o *Import from URL*) para cargar `SAST-IA.json`.
2. También puedes importarlo por CLI:

   ```bash
   n8n import:workflow --input=SAST-IA.json
   ```

3. Abre el workflow importado. Los nodos que usan servicios externos aparecerán sin credencial seleccionada (el JSON trae las credenciales vacías a propósito). Abre cada nodo y selecciona tu credencial:

   | Nodo(s) | Credencial en n8n |
   | --- | --- |
   | Telegram Trigger y nodos de Telegram | **Telegram account** |
   | Nodos de Google Sheets | **Google Sheets account** |
   | Copiar plantilla / Compartir hoja / Descargar CSV | **Google Drive account** |
   | Google Gemini Chat Model / Google Gemini Chat Model1 | **Google Gemini(PaLM) Api account** |
   | Send a message | **Gmail account** |

4. Revisa el nodo `Config` y ajusta si quieres `max_files` (10), `max_chars` (60000), `max_file_bytes` (1000000), `max_zip_bytes` (3000000) y `consent_version` (`v1`). `admin_id` es opcional y no se usa en el flujo actual.

### 9. Dar de alta tu usuario de Telegram

El bot es privado: solo responde a usuarios que estén en la pestaña `Usuarios` de `SAST_DB`.

1. Averigua tu ID numérico de Telegram (por ejemplo, escríbele a [@userinfobot](https://t.me/userinfobot)).
2. Añade una fila en `Usuarios` con:
   - `user_id`: tu ID numérico.
   - `canal`: `telegram`.
   - `nombre`: tu nombre (opcional).
   - `estado`: `AUTORIZADO`.
   - `consent`: `FALSE` (o déjalo vacío; el bot lo actualizará al aceptar).
3. Activa el workflow con el interruptor **Active**.
4. Escríbele al bot en Telegram, pulsa **Start** y cuando pida consentimiento responde `ACEPTO`.
5. Envía un fichero de código admitido, un `.zip` con el proyecto o pega código en el chat.

Si el bot responde que no tienes acceso, revisa que tu `user_id` y `estado` estén bien escritos en `Usuarios`.

## Uso

1. Activa el workflow en n8n.
2. Escribe al bot en Telegram y pulsa **Start**.
3. Cuando lo solicite, responde `ACEPTO`.
4. Envía un fichero de código admitido, un `.zip` con el proyecto o pega el código en el chat.
5. El bot clasifica el mensaje, analiza el código, verifica los hallazgos y devuelve:
   - un informe PDF,
   - un enlace a la hoja de cálculo con los hallazgos,
   - el resumen con la severidad máxima detectada.

## Solución de problemas

- **El bot no responde:** comprueba que el workflow está activo, que la credencial de Telegram es correcta y que n8n es accesible por HTTPS desde Internet (o que el túnel está configurado en `WEBHOOK_URL`).
- **Error al generar el PDF:** revisa que Gotenberg está levantado y que la URL del nodo `Generar PDF` apunta a un servicio accesible desde n8n.
- **Los nodos de Google dan error de credenciales o de documento:** vuelve a iniciar sesión con Google en la credencial correspondiente y comprueba que los IDs del paso 7 son los correctos y que tu cuenta tiene permiso sobre las hojas.
- **“No tienes acceso”:** revisa la fila de tu `user_id` en `Usuarios`; `estado` debe ser exactamente `AUTORIZADO`.
- **El bot no detecta código:** comprueba la extensión del fichero o que el código pegado tenga contenido reconocible; también puedes usar `/ayuda`.

## Notas de seguridad y privacidad

- El workflow envía el código a analizar a la API de Google Gemini. Por eso solicita consentimiento explícito y avisa de no enviar contraseñas, claves ni código confidencial o ajeno.
- El JSON del workflow **no incluye** tokens, contraseñas, API keys, IDs de Google ni identificadores personales. Los nodos tienen las credenciales vacías y los IDs de Google son placeholders.
- No publiques nunca un export de credenciales de n8n ni ficheros `.env` con tus claves.
- El consentimiento se puede retirar con `/revocar`.
- Los informes generados se comparten mediante enlace de solo lectura.
