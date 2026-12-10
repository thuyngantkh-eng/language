import fs from "node:fs";

fs.mkdirSync("public", { recursive: true });
fs.copyFileSync("index.html", "public/index.html");
console.log("Language Tracker build complete");
