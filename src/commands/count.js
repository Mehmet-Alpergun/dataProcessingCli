import fs from "fs";
import { resolvePath } from "../utils/pathResolver.js";

export async function countFile(args, cwd) {
  if (!args.input) throw new Error();

  const file = resolvePath(cwd, args.input);

  const stream = fs.createReadStream(file, "utf8");

  let lines = 0;
  let words = 0;
  let chars = 0;

  for await (const chunk of stream) {
    chars += chunk.length;
    lines += chunk.split("\n").length - 1;
    words += chunk.trim().split(/\s+/).filter(Boolean).length;
  }

  console.log(`Lines: ${lines}`);
  console.log(`Words: ${words}`);
  console.log(`Characters: ${chars}`);
}
//
