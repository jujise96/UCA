var WebSocketServer = require('ws').Server;
var WebSocket = require('ws');

var wss = null;


exports.listen = function(server) {
	wss = new WebSocketServer({ server: server });
	console.info('WebSocket server started...');
	console.log(wss.address());

	wss.on('connection', function(ws, req) {
		console.log("Received WS connection from: " + req.socket.remoteAddress);

		ws.on('message', function incoming(message) {
			console.log('received:%s', message);
		});
		console.log('sending');
		ws.send('something');
		console.log('sent');
	});
};

exports.sendMessage = function(message) {
	if (!wss) return;
	wss.clients.forEach(function(client) {
		if (client.readyState === WebSocket.OPEN) {
			client.send(message);
		}
	});
}