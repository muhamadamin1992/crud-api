import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { loadEnvFile } from 'node:process';

loadEnvFile();
const users = [];

const getUsers = (req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(users));
};

const createUser = (req, res) => {
  let body = [];
  req.on("data", (chunk) => {
    body.push(chunk);
  });
  req.on("end", () => {
    body = Buffer.concat(body).toString();
    const data = JSON.parse(body);
    if (
      typeof data.username &&
      typeof data.age &&
      Array.isArray(data.hobbies)
    ) {
      const newUser = {
        ...data,
        id: randomUUID(),
      };
      users.push(newUser);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(newUser));
      return;
    }
    res.writeHead(400);
    res.end("Does not contain * required* fields");
  });
};

const usersRoutes = {
  GET: getUsers,
  POST: createUser,
};

const getUser = (req, res, id) => {
  const user = users.find((user) => user.id === id);
  console.log(id)
  if (user === undefined) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(user));
};

const updateUser = (req, res, id) => {
  const user = users.find((user) => user.id === id);
  if (user === undefined) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  let body = [];
  req.on("data", (chunk) => {
    body.push(chunk);
  });
  req.on("end", () => {
    body = Buffer.concat(body).toString();
    const data = JSON.parse(body);
    if (typeof data.username) {
      user.username = data.username;
    }
    if (typeof data.age) {
      user.age = data.age;
    }
    if (Array.isArray(data.hobbies)) {
      user.hobbies = data.hobbies;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(user));
  });
};

const deleteUser = (req, res, id) => {
  const userIndex = users.findIndex((user) => user.id === id);
  if (userIndex === -1) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  users.splice(userIndex, 1);
  res.writeHead(204, { "Content-Type": "application/json" });
  res.end();
};

const userIdRoutes = {
  GET: getUser,
  PUT: updateUser,
  DELETE: deleteUser,
};

const server = createServer((req, res) => {
  if (req.url === "/api/users") {
    usersRoutes[req.method](req, res);
    return;
  }
  const matched = req.url.match(/api\/users\/([0-9a-z-]+)\/?/);
  if (matched === null) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  userIdRoutes[req.method](req, res, matched[1]);
});

server.listen(process.env.PORT);
