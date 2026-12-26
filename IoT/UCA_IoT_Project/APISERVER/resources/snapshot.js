var resources = require('./model');

// The state that a client receives when it connects to the WebSocket
exports.build = function() {
	return {
		type: 'snapshot',
		manifest: resources.conveyor.manifest,
		sensors: resources.conveyor.sensors,
		actuators: resources.conveyor.actuators,
		orders: resources.conveyor.orders
	};
};
