var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model');

function findRoute(city) {
	var routes = resources.conveyor.routes;

	for (var i = 0; i < routes.length; i++) {
		if (routes[i].city === city) {
			return routes[i];
		}
	}
	return undefined;
}

// Which diverter, side and courier serve each city (Node-RED asks for it)
router.route('/').get(function(req, res) {
	res.send(resources.conveyor.routes);
});

// Changes the route of a city; only the fields that are sent are modified
router.route('/:city').put(function(req, res) {
	var route = findRoute(req.params.city);

	if (route === undefined) {
		return res.status(404).send('Route not found');
	}

	if (req.body.actuator !== undefined && resources.conveyor.actuators[req.body.actuator] === undefined) {
		return res.status(400).send('actuator must be the name of a diverter');
	}
	if (req.body.side !== undefined && req.body.side !== 'LEFT' && req.body.side !== 'RIGHT') {
		return res.status(400).send('side must be LEFT or RIGHT');
	}
	if (req.body.courier !== undefined && /^R[0-9]+$/.test(req.body.courier) === false) {
		return res.status(400).send('courier must be like R1, R2...');
	}

	if (req.body.actuator !== undefined) {
		route.actuator = req.body.actuator;
	}
	if (req.body.side !== undefined) {
		route.side = req.body.side;
	}
	if (req.body.courier !== undefined) {
		route.courier = req.body.courier;
	}
	res.send(route);
});

module.exports = router;
