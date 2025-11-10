const fs = require("fs");
const readline = require("readline");
async function analyelog() {
  const stream = fs.createReadStream("server.log");
  const rl = readline.createInterface({
    input: stream,
  });
  const report = { total: 0, levelcount: {}, usercount: {} };
  for await (const line of rl) {
    if (!line.trim()) continue;
    const [timestamp, level, ...rest] = line.split(" ");
    const user = rest.find((x) => x.startsWith("users")) || "";
    const action = rest.find((x) => x.startsWith("Action")) || "";
    report.total=++
    report.levelcount[level]=(report.levelcount[level]||0)+1
    rep.usercount[user]=(report.usercount[user])+!
  }
}
