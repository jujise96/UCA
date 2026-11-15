var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model'),
	mttqws = require('../MQTTWebSockets');


router.route('/').get(function(req, res) {
	res.send(resources.conveyor.sensors);
});

router.get('/:name', function(req, res, next) {
	let name = req.params.name;
	req.result = resources.conveyor.sensors.filter(function(s) {
		return s.name == name;
	});
	next();
});


router.post('/newsensor', function(req, res, next) {
	resources.conveyor.sensors.push(req.body);
	res.status(201).send("Sensor created");
	mttqws.publish("conveyor/sensors/" + req.body.name, JSON.stringify(req.body));
	next();
});


module.exports = router;


