var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model'),
	webSocketServer = require('../servers/websocket');

function findRoute(city) {
	var routes = resources.conveyor.routes;

	for (var i = 0; i < routes.length; i++) {
		if (routes[i].city === city) {
			return routes[i];
		}
	}
	return undefined;
}

// Node-RED forwards the manifest published by the simulator:
//   [ { name: 'PKG-1000', value: 'Cadiz' }, ... ]   (name is the barcode, value is the city)
// The server plans every package with the routes table and answers with the plan,
// so Node-RED knows which diverter has to take each package
router.route('/').post(function(req, res) {
	var list = req.body;
	var conveyor = resources.conveyor;
	var plan = [];

	if (Array.isArray(list) === false) {
		return res.status(400).send('the manifest must be a list of packages');
	}

	for (var i = 0; i < list.length; i++) {
		if (list[i].name === undefined || list[i].value === undefined) {
			return res.status(400).send('every package needs name (barcode) and value (city)');
		}
	}

	// A new manifest starts from zero
	conveyor.packages.length = 0;
	conveyor.orders.length = 0;
	conveyor.sensors = {};
	for (var actuator in conveyor.actuators) {
		conveyor.actuators[actuator] = 'STRAIGHT';
	}

	for (var j = 0; j < list.length; j++) {
		var route = findRoute(list[j].value);
		var planned = {
			barcode: list[j].name,
			city: list[j].value,
			actuator: 'none',
			side: 'none',
			courier: 'none'
		};

		if (route !== undefined) {
			planned.actuator = route.actuator;
			planned.side = route.side;
			planned.courier = route.courier;
		}

		conveyor.packages.push({
			name: planned.barcode,
			value: planned.city,
			actuator: planned.actuator,
			side: planned.side,
			courier: planned.courier,
			lastSensor: null
		});
		plan.push(planned);
	}

	conveyor.manifest.state = 'RUNNING';
	conveyor.manifest.total = list.length;

	res.status(201).send(plan);
	webSocketServer.broadcast('manifest', { state: 'RUNNING', total: list.length });
});

module.exports = router;