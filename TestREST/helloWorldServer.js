var http = require("http");
http.createServer(function(req, res) {
	res.writeHeader(201, { 'Content-Type': 'text/plain' });
	res.end('Hello World 1');
}).listen(8585);
console.log('Server started!');