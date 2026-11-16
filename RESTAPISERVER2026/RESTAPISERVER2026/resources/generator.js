var resources = require('./model');
var mttqws = require('../MQTTWebSockets');
var packages = resources.conveyor.packages;

var firstNames = [
	// Men
	'Javier', 'Álvaro', 'Diego', 'Pablo', 'Sergio', 'Raúl', 'Andrés', 'Manuel',
	'Rubén', 'Jorge', 'Antonio', 'José', 'Francisco', 'David', 'Juan',
	'José Antonio', 'Daniel', 'Francisco Javier', 'José Luis', 'Alejandro',
	'Carlos', 'Jesús', 'Miguel', 'José Manuel', 'Miguel Ángel', 'Rafael',
	'Pedro', 'Ángel', 'Fernando', 'Luis',

	// Women
	'Lucía', 'Marta', 'Carmen', 'Elena', 'Sara', 'Irene', 'Nuria', 'Paula',
	'Clara', 'Alba', 'María Carmen', 'María', 'Ana María', 'Laura', 'María Pilar',
	'María Dolores', 'Isabel', 'Ana', 'María Teresa', 'Cristina', 'Josefa',
	'María Ángeles', 'María José', 'María Isabel', 'Francisca', 'Antonia',
	'Dolores', 'Raquel', 'María Luisa'
];

var lastNames = [
	'García', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez',
	'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz',
	'Álvarez', 'Romero', 'Alonso', 'Gutiérrez', 'Navarro', 'Torres',
	'Rodríguez', 'González', 'Domínguez', 'Ramírez', 'Ramos', 'Vázquez',
	'Gil', 'Serrano', 'Morales', 'Molina'
];

var streets = [
	'Calle Ancha', 'Plaza de España', 'Calle Real', 'Paseo Marítimo', 'Calle San Francisco', 'Avenida de la Bahía', 'Calle Nueva',
	'Calle Mayor', 'Calle Iglesia', 'Plaza de la Constitución', 'Calle San José', 'Avenida de Andalucía', 'Calle Larga',
	'Calle Juan Carlos I', 'Calle Cruz', 'Calle Rosario', 'Calle San Antonio', 'Calle Doctor Fleming', 'Calle Sol',
	'Calle Castillo', 'Calle Pozos', 'Calle Real Fernando', 'Calle Virgen de la Palma', 'Calle Compañía', 'Avenida de las Cortes'
];

var cities = [
	{ name: 'Cadiz', postalCode: '11001' },
	{ name: 'San Fernando', postalCode: '11100' },
	{ name: 'Puerto Real', postalCode: '11510' },
	{ name: 'El Puerto de Santa Maria', postalCode: '11500' },
	{ name: 'Jerez de la Frontera', postalCode: '11401' },
	{ name: 'Sanlucar de Barrameda', postalCode: '11540' },
	{ name: 'Trebujena', postalCode: '11560' },
	{ name: 'Rota', postalCode: '11520' },
	{ name: 'Chipiona', postalCode: '11550' },
	{ name: 'Chiclana de la Frontera', postalCode: '11130' },
	{ name: 'Conil de la Frontera', postalCode: '11140' },
	{ name: 'Barbate', postalCode: '11160' },
	{ name: 'Medina Sidonia', postalCode: '11170' },
	{ name: 'Paterna de Rivera', postalCode: '11179' },
	{ name: 'Alcala de los Gazules', postalCode: '11180' },
	{ name: 'Benalup-Casas Viejas', postalCode: '11190' },
	{ name: 'Los Naveros', postalCode: '11150' },
	{ name: 'Arcos de la Frontera', postalCode: '11630' },
	{ name: 'Jedula', postalCode: '11630' },
	{ name: 'San José del Valle', postalCode: '11580' }
];

function pick(list) {
	return list[Math.floor(Math.random() * list.length)];
}

// Generates N packages and sends the whole manifest once, before the unloading starts
exports.generate = function(n) {
	packages.length = 0;
	for (var i = 0; i < n; i++) {
		var city = pick(cities);
		packages.push({
			name: 'PKG-' + (1000 + i), // barcode
			description: 'Package for ' + city.name,
			unit: 'city',
			value: city.name,
			recipient: pick(firstNames) + ' ' + pick(lastNames) + ' ' + pick(lastNames),
			address: pick(streets) + ', ' + (Math.floor(Math.random() * 100) + 1),
			postalCode: city.postalCode
		});
	}
	console.info('Manifest generated with %s packages', packages.length);
	// retain: Mosquitto keeps it, so a late subscriber (Node-RED) still receives it
	mttqws.publish('conveyor/manifest', JSON.stringify(packages));
};