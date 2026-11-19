var express = require('express'),
	router = express.Router(),
	stats = require('./../resources/stats');

router.route('/').get(function(req, res) {
	res.send(stats.compute());
});

module.exports = router;
