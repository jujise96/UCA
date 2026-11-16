var resources = require('./model');
var webSocketServer = require('../servers/websocket');
var model = resources.conveyor.sensors;
var mttqws = require('../MQTTWebSockets');
// mosquitto_sub -h localhost -p 1883 -t "conveyor/#"

var conveyor = resources.conveyor;
var sensors = conveyor.sensors;
var actuators = conveyor.actuators;
var packages = conveyor.packages;

var timer = null;
var tick = 0;
var nextEntry = 1;
var queue = [];      // barcodes waiting to enter the belt
var belt = [];       // packages on the belt: { barcode, pos }
var armedUntil = {}; // actuator name -> tick when its order expires
var bays = {};       // how many packages ended in each exit (only used by simulador.html)

function byName(list, name) {
	return list.filter(function(x) { return x.name == name; })[0];
}

// An actuator only changes its own state; it does not know which package is in front of it
function setState(actuator, value) {
	if (actuator.value == value) return;
	actuator.value = value;
	console.info('Actuator %s -> %s', actuator.name, value);
	webSocketServer.sendMessage('Actuator ' + actuator.name + ' set to ' + value);
	mttqws.publish('conveyor/actuators/' + actuator.name, JSON.stringify(actuator));
}

function countBay(key) {
	bays[key] = (bays[key] || 0) + 1;
}

// Snapshot of the physical world, only for simulador.html (it is not sent through MQTT)
function broadcastState(finished) {
	webSocketServer.sendMessage(JSON.stringify({
		type: 'belt', tick: tick, finished: finished, length: conveyor.belt.length,
		packages: belt, sensors: sensors, actuators: actuators, bays: bays
	}));
}

// An armed actuator diverts whatever package is in front of it (the right one or not)
function tryDivert(actuator) {
	if (actuator.value == 'STRAIGHT') return;
	var hit = belt.filter(function(p) { return p.pos == actuator.position; })[0];
	if (!hit) return;
	console.info('Actuator %s diverted %s to the %s', actuator.name, hit.barcode, actuator.value);
	belt.splice(belt.indexOf(hit), 1);
	countBay(actuator.name + '-' + actuator.value);
	webSocketServer.sendMessage(JSON.stringify({
		type: 'diverted', barcode: hit.barcode, actuator: actuator.name, direction: actuator.value
	}));
	setState(actuator, 'STRAIGHT');
}

// Orders coming from Node-RED (or from the REST PUT): conveyor/actuators/A1/cmd {"value":"LEFT"}
mttqws.on('connect', function() {
	mttqws.subscribe('conveyor/actuators/+/cmd');
});

mttqws.on('message', function(topic, payload) {
	var parts = topic.split('/');
	var actuator = byName(actuators, parts[2]);
	var order;
	if (parts[3] !== 'cmd' || !actuator) return;
	try { order = JSON.parse(payload.toString()); } catch (e) { return; }
	if (['STRAIGHT', 'LEFT', 'RIGHT'].indexOf(order.value) === -1) return;
	setState(actuator, order.value);
	armedUntil[actuator.name] = tick + conveyor.belt.orderWindow;
	tryDivert(actuator); // if a package is in front of it right now, it obeys immediately
});

function read(sensor, pkg) {
	sensor.value = pkg.barcode;
	sensor.count++;
	console.info('Sensor %s read barcode: %s', sensor.name, sensor.value);
	webSocketServer.sendMessage('Sensor ' + sensor.name + ' read ' + sensor.value);
	mttqws.publish('conveyor/sensors/' + sensor.name, JSON.stringify(sensor));
}

// One step of the physical world
function step() {
	tick++;

	// 1. Everything on the belt advances one cell
	belt.forEach(function(p) { p.pos++; });

	// 2. A new package enters the belt every gapTicks
	if (queue.length > 0 && tick >= nextEntry) {
		belt.push({ barcode: queue.shift(), pos: 0 });
		nextEntry = tick + conveyor.belt.gapTicks;
	}

	// 3. Each sensor reads whatever package is in front of it
	sensors.forEach(function(sensor) {
		belt.filter(function(p) { return p.pos == sensor.position; })
			.forEach(function(p) { read(sensor, p); });
	});

	// 4. An armed actuator diverts whatever package is in front of it (right or wrong one)
	actuators.forEach(tryDivert);

	// 5. Orders that expire without having diverted anything are forgotten
	actuators.forEach(function(actuator) {
		if (actuator.value != 'STRAIGHT' && tick >= armedUntil[actuator.name]) {
			setState(actuator, 'STRAIGHT');
		}
	});

	// 6. Packages that reach the end of the belt leave it
	belt = belt.filter(function(p) {
		if (p.pos < conveyor.belt.length) return true;
		countBay('END');
		return false;
	});

	broadcastState(queue.length == 0 && belt.length == 0);

	if (queue.length == 0 && belt.length == 0) {
		clearInterval(timer);
		console.info('Unloading finished');
		mttqws.publish('conveyor/status', JSON.stringify({ name: 'unloading', value: 'FINISHED' }));
	}
}

exports.start = function() {
	queue = packages.map(function(p) { return p.name; }); // only the barcode matters here
	belt = [];
	tick = 0;
	nextEntry = 1;
	armedUntil = {};
	bays = {};
	actuators.forEach(function(a) { a.value = 'STRAIGHT'; });
	clearInterval(timer);
	timer = setInterval(step, conveyor.belt.tickMs);
};