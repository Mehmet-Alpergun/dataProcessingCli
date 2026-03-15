import readline from "readline";
import { handleNavigation } from "./navigation.js";
import { parseArgs } from "./utils/argParser.js";

import { csvToJson } from "./commands/csvToJson.js";
import { jsonToCsv } from "./commands/jsonToCsv.js";
import { countFile } from "./commands/count.js";
import { hashFile } from "./commands/hash.js";
import { hashCompare } from "./commands/hashCompare.js";
import { encryptFile } from "./commands/encrypt.js";
import { decryptFile } from "./commands/decrypt.js";
import { logStats } from "./commands/logStats.js";

export function startRepl(getCwd, setCwd) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "> ",
  });

  rl.prompt();

  rl.on("line", async (line) => {
    const [command, ...args] = line.trim().split(" ");

    try {
      if (command === ".exit") {
        exit();
      } else if (["up", "cd", "ls"].includes(command)) {
        await handleNavigation(command, args, getCwd, setCwd);
      } else if (command === "csv-to-json") {
        await csvToJson(parseArgs(args), getCwd());
      } else if (command === "json-to-csv") {
        await jsonToCsv(parseArgs(args), getCwd());
      } else if (command === "count") {
        await countFile(parseArgs(args), getCwd());
      } else if (command === "hash") {
        await hashFile(parseArgs(args), getCwd());
      } else if (command === "hash-compare") {
        await hashCompare(parseArgs(args), getCwd());
      } else if (command === "encrypt") {
        await encryptFile(parseArgs(args), getCwd());
      } else if (command === "decrypt") {
        await decryptFile(parseArgs(args), getCwd());
      } else if (command === "log-stats") {
        await logStats(parseArgs(args), getCwd());
      } else {
        console.log("Invalid input");
      }

      console.log(`You are currently in ${getCwd()}`);
    } catch {
      console.log("Operation failed");
    }

    rl.prompt();
  });

  rl.on("SIGINT", exit);

  function exit() {
    console.log("\nThank you for using Data Processing CLI!");
    process.exit(0);
  }
}
