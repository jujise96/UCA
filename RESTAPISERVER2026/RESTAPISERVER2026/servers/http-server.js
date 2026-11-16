var express = require('express'),
	cors = require('cors'),
	bodyParser = require('body-parser');

var resources = require('../resources/model');
var sensorRoutes = require('../routers/sensors');
var converter = require('../middleware/converter');
var actuatorRoutes = require('../routers/actuators');


var app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', function(req, res) {
	res.send('Hello World!')
});

app.use('/conveyor/sensors', sensorRoutes);
app.use('/conveyor/actuators', actuatorRoutes);
app.use(converter());

module.exports = app;