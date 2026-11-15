var resources = require('./model');
var webSocketServer = require('../servers/websocket');
var model = resources.conveyor.sensors;
var mttqws = require('../MQTTWebSockets');


exports.start = function() {
	setInterval(function() {
		var sensor = model[Math.floor(Math.random() * model.length)];
		sensor.value = 'PKG-' + Math.floor(Math.random() * 9000 + 1000);
		sensor.count++;
		console.info('Sensor %s simulated value: %s', sensor.name, sensor.value);
		webSocketServer.sendMessage('Sensor ' + sensor.name + ' read ' + sensor.value);
		mttqws.publish('conveyor/sensors/' + sensor.name, JSON.stringify(sensor));
	}, 2000);
};