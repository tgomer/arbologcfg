/*
 Node.js Serial Port Data to Web
 From: earl@microcontrollerelectronics.com
 https://microcontrollerelectronics.com/connecting-a-serial-port-to-the-web-via-node-js/
*/

var fs           = require('fs');

var express = require('express'),
    app    = express(),
    server = require('http').Server(app),
    io     = require('socket.io')(server),
    port   = 8080;

server.listen(port, () => console.log('Server Listening on port' + port))

app.get('*', function(req, res){
	let fileName = req.url;
	let fileOption = 'utf8';
	console.log(fileName);
	if (fileName == '' || fileName == '/')
		fileName = '/index.html';
	console.log(__dirname + fileName);
	if (fileName.indexOf(".jpg") != -1)
		fileOption = null;
	fs.readFile(__dirname + fileName,fileOption, function (err, data) {
		if (err) {
		  res.writeHead(500);
		  console.log('Error loading ' + __dirname + fileName);
		  return res.end('Error loading ' + __dirname + fileName);
		}
		if (fileName.indexOf(".jpg") != -1){
			res.writeHead(200, {'Content-Type' : "image/jpg"});
			res.end(data);
		}
		else if (fileName.indexOf(".png") != -1){
			res.writeHead(200, {'Content-Type' : "image/png"});
			res.end(data);
		}
		else if (fileName.indexOf(".gif") != -1){
			res.writeHead(200, {'Content-Type' : "image/gif"});
			res.end(data);
		}
		else if (fileName.indexOf(".css") != -1){
			res.writeHead(200, {'Content-Type' : "text/html; charset=utf-8"});
			res.end(data);
		}
		else if (fileName.indexOf(".woff") != -1){
			res.writeHead(200, {'Content-Type' : "application/octet-stream; charset=utf-8"});
			res.end(data);
		}
		else{
			res.writeHead(200, {'Content-Type' : "text/html; charset=utf-8"});
			res.end(data);
		}
		});
});

io.on('connection', onConnection);

var connectedSocket = null;
function onConnection(socket) {
  connectedSocket = socket;
  connectedSocket.on('send', function (data) {
	if (data.Data.indexOf("%LOAD") == 0){
		console.log(data.Data);
		var filePath;
		if (data.Data.indexOf("%LOAD:D") ==0)
			filePath = __dirname + '/default.cfg';
		else if (data.Data.indexOf("%LOAD:P") ==0)
			filePath = 'D:/arbolog.cfg';
		console.log('loading:' + filePath);
		fs.readFile(filePath, {encoding: 'utf-8'}, function(err,data){
			if (!err) {
				console.log('received data: ' + data);
				let sData = '#LOAD:' + data;
				io.emit('data', { data: sData });
			}
			else{
				console.log('error reading: ' + filePath );
				let sData = '#LOAD: Error:' + err.toString();
				io.emit('data', { data: sData });
			}
		});
	}
	else if (data.Data.indexOf("%STORE") == 0){
		console.log(data.Data);
		let filePath = 'D:/arbolog.cfg';
		data = data.Data.split("%STORE:")[1];
		const fs = require('node:fs/promises');
		try{
			fs.writeFile(filePath, data, { flag: '' });
		}
		catch (e){
			console.log("error " + e);
		}
	}
	else{	
		console.log(data);
	}
  });
 }


