var express = require('express'),
	router = express.Router(),
	resources = require('./../resources/model');

// GET /conveyor/sensors: last barcode and number of readings of every sensor
// (it is filled by POST /conveyor/events with every reading)
router.route('/').get(function(req, res) {
	var sensors = resources.conveyor.sensors;
	var list = [];

	for (var name in sensors) {
		list.push({ name: name, barcode: sensors[name].barcode, count: sensors[name].count });
	}

	res.send(list);
});

module.exports = router;
