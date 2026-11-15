var httpServer = require('./servers/http-server');
var resources = require('./resources/model');
var simulator = require('./resources/sensorvalues');
var webSocketServer = require('./servers/websocket');


var wotServer = httpServer.listen(resources.conveyor.port, function() {
	console.log('Your WoT server is up and running on port %s', 
		resources.conveyor.port);
		webSocketServer.listen(wotServer);
});

simulator.start();