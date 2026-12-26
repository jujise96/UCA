var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model'),
	webSocketServer = require('../servers/websocket');

function findPackage(barcode) {
	var packages = resources.conveyor.packages;

	for (var i = 0; i < packages.length; i++) {
		if (packages[i].name === barcode) {
			return packages[i];
		}
	}
	return undefined;
}


//   { type: 'sensors',  sensor: 'S1', barcode: 'PKG-1003' }
//   { type: 'order',    barcode: 'PKG-1003', actuator: 'A2', side: 'LEFT' }
//   { type: 'actuator', name: 'A2', value: 'LEFT' }
//   { type: 'finished' }   (the belt is empty: the unloading is over)
router.route('/').post(function(req, res) {
	var event = req.body;
	var conveyor = resources.conveyor;

	if (event.type === 'sensors') {
		if (event.sensor === undefined || event.barcode === undefined) {
			return res.status(400).send('sensor and barcode are required');
		}

		// Last barcode and number of readings of the sensor
		var sensor = conveyor.sensors[event.sensor];

		if (sensor === undefined) {
			sensor = { barcode: null, count: 0 };
			conveyor.sensors[event.sensor] = sensor;
		}
		sensor.barcode = event.barcode;
		sensor.count = sensor.count + 1;
		event.count = sensor.count;

		// The package remembers the last sensor that saw it
		var readPackage = findPackage(event.barcode);

		if (readPackage !== undefined) {
			readPackage.lastSensor = event.sensor;
		}

	} else if (event.type === 'order') {
		if (event.barcode === undefined || event.actuator === undefined || event.side === undefined) {
			return res.status(400).send('barcode, actuator and side are required');
		}
		if (conveyor.actuators[event.actuator] === undefined) {
			return res.status(404).send('Actuator not found');
		}
		if (event.side !== 'LEFT' && event.side !== 'RIGHT') {
			return res.status(400).send('side must be LEFT or RIGHT');
		}

		// The city and the courier come from the plan of the package
		var orderPackage = findPackage(event.barcode);
		event.city = '-';
		event.courier = '-';

		if (orderPackage !== undefined) {
			event.city = orderPackage.value;
			event.courier = orderPackage.courier;
		}

		// Only the last orders are kept
		conveyor.orders.push(event);

		if (conveyor.orders.length > 12) {
			conveyor.orders.shift();
		}

	} else if (event.type === 'actuator') {
		if (conveyor.actuators[event.name] === undefined) {
			return res.status(404).send('Actuator not found');
		}
		if (['STRAIGHT', 'LEFT', 'RIGHT'].indexOf(event.value) === -1) {
			return res.status(400).send('value must be STRAIGHT, LEFT or RIGHT');
		}
		conveyor.actuators[event.name] = event.value;

	} else if (event.type === 'finished') {
		if (conveyor.manifest.state !== 'RUNNING') {
			return res.status(409).send('There is no manifest in progress');
		}

		// The last readings may still be on their way: wait a little before the analysis
		setTimeout(function() {
			conveyor.manifest.state = 'FINISHED';
			webSocketServer.broadcast('finished', {});
		}, 500);

		return res.status(201).send('Event stored');

	} else {
		return res.status(400).send('type must be sensors, order, actuator or finished');
	}

	res.status(201).send('Event stored');
	webSocketServer.broadcast(event.type, event);
});

module.exports = router;