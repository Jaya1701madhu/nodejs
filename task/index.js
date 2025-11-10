const http = require("http");
const url = require("url");
const path = require("path");
const port = 3000;
const cache_ttl = 6000;
const fs = require("fs");

const cache = new Map();
const pending = {};
const pendingreads = new Map();
function readuserwithtime() {
  return new Promise((resolve, reject) => {
    let finished = false;
    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        reject(new Error("timeout"));
      }
    }, 3000);
    fs.readFile("data.json", "utf-8", (err, data) => {
      if (finished) return;
      finished = true;
      if (err) {
        return reject(err);
      }
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error("json not working BAD-JSON"));
      }
    });
  });
}
function getuser(username) {
  const entry = cache[username];
  if (entry && Date.now() - entry.time < cache_ttl) {
    return Promise.resolve(entry.data);
  }
  if (pending[username]) return pending[username];
  const p = readuserwithtime()
    .then((data) => {
      pending[username] = null;
      const user = data[username] || null;
      if (user) cache[username] = { data: user, time: Date.now() };
      return user;
    })
    .catch((err) => {
      pending[username] = null;
      return err;
    });
  pending[username] = p;
  return p;
}
const server = http.createServer(async (req, res) => {
  if (!req.url.startsWith("/user")) {
    res.writeHead(404);
    return res.end("not found");
  }
  const username = req.url.split("/")[2];
  try {
    const user = await getuser(username);

    if (!user) {
      res.writeHead(404);
      return res.end("user not found");
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(user));
  } catch (err) {
    if (err.message === "timeout") {
      return res.end("TIMEOUT");
    }
    res.writeHead(500);
    return res.end("ERROR");
  }
});
server.listen(3000, function () {
  console.log("server runningpn 3000");
});
