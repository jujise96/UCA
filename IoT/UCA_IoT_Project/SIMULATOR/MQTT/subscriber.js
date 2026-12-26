var mqtt = require('mqtt')
var client = mqtt.connect('mqtt://localhost:1883')

client.on('connect'
	, function() {
		client.subscribe('conveyor/sensors/#', function(err) {
			console.log("Suscrito al topic")
		})
	})
client.on('message'
	, function(topic, message) {
		console.log("Recibido: " + message.toString() + " en el topic " + topic)
		//client.end()
	})
