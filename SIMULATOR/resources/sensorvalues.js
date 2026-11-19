var resources = require('./model');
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

var ORDER_DELAY_CHANCE = 0.10; // % de las órdenes
var ORDER_DELAY_MS = 1500;    // msegundo de delay


function byName(list, name) {
	return list.filter(function(x) { return x.name == name; })[0];
}

// An actuator only changes its own state; it does not know which package is in front of it
function setState(actuator, value) {
	if (actuator.value == value) return;
	actuator.value = value;
	console.info('Actuator %s -> %s', actuator.name, value);
	mttqws.publish('conveyor/actuators/' + actuator.name, JSON.stringify(actuator));
}

// An armed actuator diverts whatever package is in front of it (the right one or not)
function tryDivert(actuator) {
	if (actuator.value == 'STRAIGHT') return;
	var hit = belt.filter(function(p) { return p.pos == actuator.position; })[0];
	if (!hit) return;
	console.info('Actuator %s diverted %s to the %s', actuator.name, hit.barcode, actuator.value);
	belt.splice(belt.indexOf(hit), 1);
	setState(actuator, 'STRAIGHT');
}

// Orders coming from Node-RED: conveyor/actuators/A1/cmd {"value":"LEFT"}
mttqws.on('connect', function() {
	mttqws.subscribe('conveyor/actuators/+/cmd');
});


function applyOrder(actuator, value) {
	setState(actuator, value);
	armedUntil[actuator.name] = tick + conveyor.belt.orderWindow;
	tryDivert(actuator); // if a package is in front of it right now, it obeys immediately
}

mttqws.on('message', function(topic, payload) {
	var parts = topic.split('/');
	var actuator = byName(actuators, parts[2]);
	var order;
	if (parts[3] !== 'cmd' || !actuator) return;
	try { order = JSON.parse(payload.toString()); } catch (e) { return; }
	if (['STRAIGHT', 'LEFT', 'RIGHT'].indexOf(order.value) === -1) return;

	if (Math.random() <= ORDER_DELAY_CHANCE) {
		//console.info('Delaying order %s for actuator %s by %sms', order.value, actuator.name, ORDER_DELAY_MS);
		setTimeout(function() {
			applyOrder(actuator, order.value);
		}, ORDER_DELAY_MS);
	} else {
		applyOrder(actuator, order.value);
	}
});

function read(sensor, pkg) {
	sensor.value = pkg.barcode;
	sensor.count++;
	console.info('Sensor %s read barcode: %s', sensor.name, sensor.value);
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
	belt = belt.filter(function(p) { return p.pos < conveyor.belt.length; });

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
	actuators.forEach(function(a) { a.value = 'STRAIGHT'; });
	clearInterval(timer);
	timer = setInterval(step, conveyor.belt.tickMs);
};
