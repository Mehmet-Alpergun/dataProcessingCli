import fs from "fs";
import crypto from "crypto";
import { resolvePath } from "../utils/pathResolver.js";
import { pipeline } from "stream/promises";

export async function encryptFile(args, cwd) {
  const input = resolvePath(cwd, args.input);
  const output = resolvePath(cwd, args.output);

  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);

  const key = crypto.scryptSync(args.password, salt, 32);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const read = fs.createReadStream(input);
  const write = fs.createWriteStream(output);

  write.write(salt);
  write.write(iv);

  await pipeline(read, cipher, write);

  const tag = cipher.getAuthTag();

  fs.appendFileSync(output, tag);
}
//
