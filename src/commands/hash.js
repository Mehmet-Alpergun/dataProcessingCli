import fs from "fs";
import crypto from "crypto";
import { resolvePath } from "../utils/pathResolver.js";

const allowed = ["sha256", "md5", "sha512"];

export async function hashFile(args, cwd) {
  if (!args.input) throw new Error();

  const algo = args.algorithm || "sha256";

  if (!allowed.includes(algo)) throw new Error();

  const file = resolvePath(cwd, args.input);

  const hash = crypto.createHash(algo);
  const stream = fs.createReadStream(file);

  for await (const chunk of stream) {
    hash.update(chunk);
  }

  const digest = hash.digest("hex");

  console.log(`${algo}: ${digest}`);

  if (args.save) {
    fs.writeFileSync(`${file}.${algo}`, digest);
  }
}
//
