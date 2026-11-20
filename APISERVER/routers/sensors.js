var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model');

// GET /conveyor/sensors
router.route('/').get(function(req, res) {
	var sensors = resources.conveyor.sensors;
	var list = [];

	for (var name in sensors) {
		list.push({ name: name, barcode: sensors[name].barcode, count: sensors[name].count });
	}

	res.send(list);
});

module.exports = router;
