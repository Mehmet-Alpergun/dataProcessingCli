import fs from "fs";
import crypto from "crypto";
import { resolvePath } from "../utils/pathResolver.js";

export async function decryptFile(args, cwd) {
  const input = resolvePath(cwd, args.input);
  const output = resolvePath(cwd, args.output);

  const fd = fs.openSync(input, "r");

  const salt = Buffer.alloc(16);
  const iv = Buffer.alloc(12);

  fs.readSync(fd, salt, 0, 16, 0);
  fs.readSync(fd, iv, 0, 12, 16);

  const stat = fs.statSync(input);

  const tag = Buffer.alloc(16);

  fs.readSync(fd, tag, 0, 16, stat.size - 16);

  const key = crypto.scryptSync(args.password, salt, 32);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);

  const read = fs.createReadStream(input, { start: 28, end: stat.size - 17 });
  const write = fs.createWriteStream(output);

  await pipeline(read, decipher, write);
}
