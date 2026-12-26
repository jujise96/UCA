function one() {
	setTimeout(function() {
		console.log(1);
	}, 500);
}
function two() {
	console.log(2);
}
one();
two();