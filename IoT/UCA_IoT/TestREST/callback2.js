function one(callback) {
	setTimeout(function() {
		console.log(1);
		callback();
	}, 1500);
}
function two() {
	console.log(2);
}
one(two);