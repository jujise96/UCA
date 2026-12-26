# UCA_IoT_Project — Conveyor Belt (REST + WebSocket + MQTT)

Proyecto de la asignatura **Internet de las Cosas** del MUIISC. Simula una cinta transportadora con paquetes, sensores y desviadores, y permite consultar el estado y las estadísticas del proceso de descarga.

## Arquitectura

```text
SIMULATOR  --MQTT-->  Node-RED  --HTTP-->  APISERVER  --WebSocket-->  WebSite/Simulator.html
    |                    |
    +------ MQTT --------+
```

- **SIMULATOR**: genera los paquetes del manifiesto y simula el movimiento de la cinta, los sensores y los desviadores. Publica los datos por MQTT.
- **Node-RED**: recibe el manifiesto, decide qué desviador debe actuar para cada paquete y reenvía los eventos al servidor REST.
- **APISERVER**: expone la API REST, mantiene el estado del manifiesto y calcula las estadísticas. También sirve el panel web y un WebSocket con las actualizaciones en tiempo real.
- **WebSite/Simulator.html**: panel web que muestra la cinta, los pedidos y el análisis de la descarga.

## Estructura

```text
UCA_IoT_Project/
├── APISERVER/
│   ├── wot-server.js          # Arranque del servidor (HTTP + WebSocket)
│   ├── servers/               # Servidores HTTP y WebSocket
│   ├── routers/               # Rutas REST: events, manifests, routes, sensors, stats
│   ├── resources/             # Modelo, estado y cálculo de estadísticas
│   └── WebSite/Simulator.html # Panel web
├── SIMULATOR/
│   ├── simulator.js           # Arranque del simulador
│   ├── MQTTWebSockets.js      # Cliente MQTT
│   ├── resources/             # Generador de paquetes y lógica de la cinta
│   └── MQTT/                  # Scripts de ejemplo para publicar/suscribirse
├── Flujo node red.json        # Flujo para importar en Node-RED
└── PracticalAssignment2627_ JimenezSerranoJuan.pdf
```

## Requisitos

- Node.js y npm
- Un broker MQTT (por ejemplo, Mosquitto en `localhost:1883`)
- Node-RED con el flujo `Flujo node red.json` importado
- Los paquetes `node_modules` se instalan con `npm install` en `APISERVER` y `SIMULATOR`

## Puesta en marcha

1. Arranca el broker MQTT:

   ```bash
   mosquitto -p 1883
   ```

2. Arranca el API server:

   ```bash
   cd APISERVER
   npm install
   node wot-server.js
   ```

3. Importa `Flujo node red.json` en Node-RED, revisa que el broker sea `localhost:1883` y despliega el flujo.

4. Arranca el simulador:

   ```bash
   cd SIMULATOR
   npm install
   node simulator.js
   ```

5. Abre el panel web en el navegador:

   ```text
   http://localhost:8484/Simulator.html
   ```

## API REST

Base: `http://localhost:8484`

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/hello` | Comprobación básica del servidor |
| GET | `/conveyor/sensors` | Estado de los sensores |
| GET | `/conveyor/routes` | Tabla de rutas (ciudad, desviador, lado, repartidor) |
| PUT | `/conveyor/routes/:city` | Modifica una ruta |
| POST | `/conveyor/manifests` | Envía el manifiesto de paquetes y recibe el plan |
| POST | `/conveyor/events` | Registra eventos (`sensors`, `order`, `actuator`, `finished`) |
| GET | `/conveyor/stats` | Estadísticas del manifiesto actual |
| WS | `ws://localhost:8484` | Actualizaciones en tiempo real |

## Temas MQTT

| Tema | Uso |
| --- | --- |
| `conveyor/manifest` | Lista de paquetes publicada por el simulador |
| `conveyor/sensors/#` | Lecturas de los sensores `S0`..`S4` |
| `conveyor/actuators/+` | Estado de los desviadores `A1`..`A3` |
| `conveyor/actuators/+/cmd` | Órdenes de los desviadores enviadas por Node-RED |
| `conveyor/status` | Fin de la descarga (`FINISHED`) |

## Notas

- No se incluyen credenciales ni claves en el proyecto; el broker MQTT por defecto es local y sin autenticación.
- El panel web está pensado para uso local en `localhost:8484`.
- Los scripts `SIMULATOR/MQTT/publisher.js` y `subscriber.js` son ejemplos para probar la conexión MQTT.
