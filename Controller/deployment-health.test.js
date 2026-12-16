const test = require('node:test');
const assert = require('node:assert/strict');
const EventEmitter = require('node:events');
const { handleRequest } = require('./server');
const { connectDB, mongoose } = require('../Model/db');

test('production startup rejects a failed MongoDB connection', async () => {
	const originalConnect = mongoose.connect;
	const originalNodeEnv = process.env.NODE_ENV;
	const originalMongoUri = process.env.MONGODB_URI;
	mongoose.connect = async () => {
		throw new Error('test connection failure');
	};
	process.env.NODE_ENV = 'production';
	process.env.MONGODB_URI = 'mongodb://invalid';

	try {
		await assert.rejects(connectDB(), /test connection failure/);
	} finally {
		mongoose.connect = originalConnect;
		if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
		else process.env.NODE_ENV = originalNodeEnv;
		if (originalMongoUri === undefined) delete process.env.MONGODB_URI;
		else process.env.MONGODB_URI = originalMongoUri;
	}
});

test('health endpoint reports unavailable when MongoDB is disconnected', () => {
	const request = new EventEmitter();
	request.method = 'GET';
	request.url = '/healthz';
	request.headers = { host: 'localhost' };

	let statusCode;
	let responseBody;
	const response = {
		writableEnded: false,
		headersSent: false,
		writeHead(status) {
			statusCode = status;
		},
		end(body) {
			responseBody = JSON.parse(body);
			this.writableEnded = true;
		}
	};

	handleRequest(request, response);
	request.emit('close');

	assert.equal(statusCode, 503);
	assert.deepEqual(responseBody, { status: 'unavailable' });
});
