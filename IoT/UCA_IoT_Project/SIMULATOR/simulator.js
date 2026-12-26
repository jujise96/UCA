var simulator = require('./resources/sensorvalues');
var generator = require('./resources/generator');

generator.generate(25);
setTimeout(simulator.start, 2000);