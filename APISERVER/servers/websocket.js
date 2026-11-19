var WebSocketServer = require('ws').Server;
var WebSocket = require('ws');
var snapshot = require('../resources/snapshot');

var wss = null;


exports.listen = function(server) {
	wss = new WebSocketServer({ server: server });
	console.info('WebSocket server started...');

	wss.on('connection', function(ws, req) {
		console.log("Received WS connection from: " + req.socket.remoteAddress);

		// The client receives the current state, so it can be opened at any moment
		ws.send(JSON.stringify(snapshot.build()));
	});
};

exports.sendMessage = function(message) {
	if (!wss) return;
	wss.clients.forEach(function(client) {
		if (client.readyState === WebSocket.OPEN) {
			client.send(message);
		}
	});
};

// Sends an event to every client: { type: 'sensors', ... }
exports.broadcast = function(type, data) {
	data.type = type;
	exports.sendMessage(JSON.stringify(data));
};
