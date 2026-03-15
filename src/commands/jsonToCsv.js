import fs from "fs";
import { resolvePath } from "../utils/pathResolver.js";
import { pipeline } from "stream/promises";

export async function jsonToCsv(args, cwd) {
  const input = resolvePath(cwd, args.input);
  const output = resolvePath(cwd, args.output);

  // Read the JSON file as a stream and buffer it
  let jsonStr = "";
  await new Promise((resolve, reject) => {
    const read = fs.createReadStream(input, "utf8");
    read.on("data", (chunk) => {
      jsonStr += chunk;
    });
    read.on("end", resolve);
    read.on("error", reject);
  });

  let data;
  try {
    data = JSON.parse(jsonStr);
    if (
      !Array.isArray(data) ||
      data.length === 0 ||
      typeof data[0] !== "object"
    ) {
      throw new Error();
    }
  } catch {
    throw new Error("Operation failed");
  }

  const headers = Object.keys(data[0]);
  const write = fs.createWriteStream(output);

  write.write(headers.join(",") + "\n");
  for (const obj of data) {
    write.write(headers.map((h) => obj[h]).join(",") + "\n");
  }
  write.end();
}
//
