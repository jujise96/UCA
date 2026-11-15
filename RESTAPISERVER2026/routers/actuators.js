var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model'),
	mttqws = require('../MQTTWebSockets'),
	webSocketServer = require('../servers/websocket');


router.route('/').get(function(req, res) {
	res.send(resources.conveyor.actuators);
});

router.get('/:name', function(req, res, next) {
	let name = req.params.name;
	req.result = resources.conveyor.actuators.filter(function(a) {
		return a.name == name;
	});
	next();
});

router.put('/:name', function(req, res) {
	let name = req.params.name;
	let actuator = resources.conveyor.actuators.filter(function(a) {
		return a.name == name;
	})[0];
	if (!actuator) return res.status(404).send("Actuator not found");
	if (['STRAIGHT', 'LEFT', 'RIGHT'].indexOf(req.body.value) === -1) {
		return res.status(400).send("value must be STRAIGHT, LEFT or RIGHT");
	}
	actuator.value = req.body.value;
	res.status(201).send("Value updated");
	mttqws.publish("conveyor/actuators/" + actuator.name, JSON.stringify(actuator));
	webSocketServer.sendMessage("Actuator " + actuator.name + " set to " + actuator.value);
});


module.exports = router;