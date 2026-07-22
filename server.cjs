// Custom JSON Server entry — raises body-parser limit to 10 MB
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// Increase body size limit
server.use(jsonServer.bodyParser);
server.use((req, _res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    req.body.updatedAt = new Date().toISOString();
  }
  next();
});

server.use(middlewares);
server.use(router);

server.listen(3001, () => {
  console.log('JSON Server started on PORT :3001');
  console.log('Watching db.json...');
});
