function getHello() {
	$.ajax({
		type: "GET",
		url: "http://localhost:8484/",
		success: function(data) {
			$("#resGetHello").html(data);
		},
		error: function(res) {
			alert("ERROR: " + res.statusText);
		}
	});
}

function getAllSensors() {
	$.ajax({
		type: "GET",
		dataType: "json",
		url: "http://localhost:8484/conveyor/sensors",
		success: function(data) {
			var mySensors = JSON.stringify(data)
			$("#resGetSensors").html(mySensors);
		},
		error: function(res) {
			alert("ERROR " + res.statusText);
		}
	});
}


function getAllActuators() {
	$.ajax({
		type: "GET",
		dataType: "json",
		url: "http://localhost:8484/conveyor/actuators",
		success: function(data) {
			var myActuators = JSON.stringify(data)
			$("#resGetActuators").html(myActuators);
		},
		error: function(res) {
			alert("ERROR " + res.statusText);
		}
	});
}


function postJSON() {
	$.ajax({
		type: "POST",
		url: "http://localhost:8484/conveyor/sensors/newsensor",
		contentType: "application/json",
		//dataType:"json", COMENTADO PORQUE SERVIDOR NO DEVUELVE JSON
		data: JSON.stringify({
			"name": "S4",
			"description": "A new custom sensor.",
			"unit": "code",
			"value": "-",
			"count": 0
		}),
		success: function(data) {
			$("#resPostJSON").html(data);
		},
		error: function(res) {
			alert("ERROR " + res.statusText);
		}
	});
}

function putActuator() {
	$.ajax({
		type: "PUT",
		url: "http://localhost:8484/conveyor/actuators/A1",
		contentType: "application/json",
		data: JSON.stringify({ "value": $("#newActuatorValue").val() }),
		// Toma valor de text "newActuatorValue"
		success: function(data) {
			$("#resPutActuator").html(data);
		},
		error: function(res) {
			alert("ERROR PUT " + res.statusText);
		}
	});
}