var express = require('express'),
	router = express.Router(),
	mttqws = require('../MQTTWebSockets');


router.route('/').get(function(req, res) {
	res.send(resources.airQuality.sensors);
});

/*
router.route('/WS').post(function(req, res, next) {
	console.info(req.body);
	next();
});
*/

router.post('/WM', function(req, res, next) {
	console.info(req.body);
	next();
});



//var now = new.Date.getTime();
//calculos
//mqttws.publish("");

module.exports = router;