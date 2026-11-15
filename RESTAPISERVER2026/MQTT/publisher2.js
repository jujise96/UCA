var mqtt = require('mqtt')
var client = mqtt.connect('mqtt://127.0.0.1')
var randomGenerator = require('./randomGenerator') // Bring it from our previous sessions!!
console.log("Conectado")
var topic = "casa/comedor/temperatura";
var count = 0; // Counter of number of messages
//publish every 3 secs
var timer_id = setInterval(function() { publishNow(topic); }, 3000); // timer_id will be necessary to stop the loop 

//publish function
function publishNow(topic) {
	count++;
	var msg = "temperatura:" + randomGenerator.randomInt(1, 40);
	console.log("publishing", msg);
	if (client.connected == true) {
		client.publish(topic, msg);
	}
	if (count == 5) {
		console.log("Disconnecting...");
		clearInterval(timer_id);
		client.end();
		console.log("Bye!");
	}
};