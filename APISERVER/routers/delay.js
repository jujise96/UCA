var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model');

// GET /conveyor/delay  (Node-RED reads it to slow down the orders)
router.route('/').get(function(req, res) {
	res.send(resources.conveyor.delay);
});

// PUT /conveyor/delay  { "value": 3000 }
router.route('/').put(function(req, res) {
	var value = Number(req.body.value);

	if (isNaN(value) || value < 0 || value > 5000) {
		return res.status(400).send('value must be between 0 and 5000 ms');
	}

	resources.conveyor.delay.value = value;
	res.send(resources.conveyor.delay);
});

module.exports = router;