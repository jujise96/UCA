var mqtt = require('mqtt')
var client = mqtt.connect('mqtt://localhost:1883')

console.log("Conectado")
client.publish("conveyor/sensors/S1", JSON.stringify({
	"name": "S1",
	"description": "Barcode reader at the entry.",
	"unit": "code",
	"value": "PKG-1234",
	"count": 1
}))