import { startRepl } from "./repl.js";
import os from "os";
import path from "path";

let currentDir = path.join(os.homedir(), "Desktop/data-processing-cli/src");

console.log("Welcome to Data Processing CLI!");
console.log(`You are currently in ${currentDir}`);

startRepl(
  () => currentDir,
  (dir) => {
    currentDir = dir;
  },
);
