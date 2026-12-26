var resources = require('./model');

function percent(part, total) {
	if (total === 0) {
		return 0;
	}
	return Math.round(part * 1000 / total) / 10;
}

// What happened to a package, deduced from the last sensor that saw it
function outcomeOf(pkg) {
	if (pkg.lastSensor === 'S4') {
		// It reached the last sensor: incident bay
		return 'INCIDENT';
	}
	if (pkg.lastSensor === null) {
		// No sensor saw it
		return 'LOST';
	}

	// It left the belt right after sensor S<n>, so diverter A<n> took it
	var takenBy = 'A' + pkg.lastSensor.substring(1);

	if (takenBy === pkg.actuator) {
		return 'DELIVERED';
	}
	return 'LOST';
}

// Statistical analysis of the current manifest (only when the unloading has finished)
exports.compute = function() {
	var packages = resources.conveyor.packages;
	var routes = resources.conveyor.routes;
	var total = packages.length;
	var finished = (resources.conveyor.manifest.state === 'FINISHED');
	var delivered = 0;
	var incidents = 0;
	var lost = 0;
	var pending = 0;
	var problems = [];
	var couriers = {};

	// Every courier of the routes table appears, even without packages
	for (var i = 0; i < routes.length; i++) {
		var route = routes[i];

		if (couriers[route.courier] === undefined) {
			couriers[route.courier] = {
				name: route.courier,
				actuator: route.actuator,
				side: route.side,
				assigned: 0,
				delivered: 0
			};
		}
	}

	for (var j = 0; j < packages.length; j++) {
		var pkg = packages[j];
		var courier = couriers[pkg.courier];
		var outcome = 'PENDING';

		if (finished === true) {
			outcome = outcomeOf(pkg);
		}

		if (courier !== undefined) {
			courier.assigned = courier.assigned + 1;
		}

		if (outcome === 'DELIVERED') {
			delivered = delivered + 1;

			if (courier !== undefined) {
				courier.delivered = courier.delivered + 1;
			}
		} else if (outcome === 'INCIDENT' || outcome === 'LOST') {
			if (outcome === 'INCIDENT') {
				incidents = incidents + 1;
			} else {
				lost = lost + 1;
			}
			// Incidents and lost packages do not belong to any courier
			problems.push({
				barcode: pkg.name,
				outcome: outcome,
				lastSensor: pkg.lastSensor,
				city: pkg.value,
				planned: pkg.actuator + ' ' + pkg.side + ' (' + pkg.courier + ')'
			});
		} else {
			pending = pending + 1;
		}
	}

	var courierList = [];

	for (var name in couriers) {
		courierList.push(couriers[name]);
	}

	return {
		state: resources.conveyor.manifest.state,
		total: total,
		delivered: { count: delivered, percent: percent(delivered, total) },
		incidents: { count: incidents, percent: percent(incidents, total) },
		lost: { count: lost, percent: percent(lost, total) },
		pending: { count: pending },
		couriers: courierList,
		problems: problems
	};
};
