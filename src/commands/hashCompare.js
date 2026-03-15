import fs from "fs";
import { hashFile } from "./hash.js";
import { resolvePath } from "../utils/pathResolver.js";
import crypto from "crypto";

export async function hashCompare(args, cwd) {
  if (!args.input || !args.hash) throw new Error();

  const algo = args.algorithm || "sha256";

  const input = resolvePath(cwd, args.input);
  const hashFilePath = resolvePath(cwd, args.hash);

  const hash = crypto.createHash(algo);

  const stream = fs.createReadStream(input);

  for await (const chunk of stream) {
    hash.update(chunk);
  }

  const digest = hash.digest("hex");

  const expected = fs.readFileSync(hashFilePath, "utf8").trim().toLowerCase();

  if (digest.toLowerCase() === expected) {
    console.log("OK");
  } else {
    console.log("MISMATCH");
  }
}
//
