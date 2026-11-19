var express = require('express'),
	cors = require('cors'),
	bodyParser = require('body-parser'),
	path = require('path');

var resources = require('../resources/model');
var routeRoutes = require('../routers/routes');
var manifestRoutes = require('../routers/manifests');
var eventRoutes = require('../routers/events');
var statsRoutes = require('../routers/stats');
var sensorRoutes = require('../routers/sensors');


var app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/hello', function(req, res) {
	res.send('Hello from ' + resources.conveyor.name)
});

app.use(express.static(path.join(__dirname, '..', 'WebSite')));

app.use('/conveyor/routes', routeRoutes);
app.use('/conveyor/manifests', manifestRoutes);
app.use('/conveyor/events', eventRoutes);
app.use('/conveyor/stats', statsRoutes);
app.use('/conveyor/sensors', sensorRoutes);

module.exports = app;
