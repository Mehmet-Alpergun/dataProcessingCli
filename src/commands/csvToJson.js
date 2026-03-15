import fs from "fs";
import { pipeline } from "stream/promises";
import { Transform } from "stream";
import { resolvePath } from "../utils/pathResolver.js";

export async function csvToJson(args, cwd) {
  const input = resolvePath(cwd, args.input);
  const output = resolvePath(cwd, args.output);

  const read = fs.createReadStream(input, { encoding: "utf8" });
  const write = fs.createWriteStream(output, { encoding: "utf8" });

  let headers = null;
  let isFirst = true;
  let leftover = "";

  const transform = new Transform({
    writableObjectMode: false,
    readableObjectMode: false,
    transform(chunk, enc, cb) {
      let data = leftover + chunk.toString();
      const lines = data.split(/\r?\n/);
      leftover = lines.pop();

      let out = "";
      for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        if (!headers) {
          headers = line.split(",").map((h) => h.trim());
          out += "[";
          continue;
        }
        const values = line.split(",").map((v) => v.trim());
        if (values.length !== headers.length) continue;
        const obj = {};
        headers.forEach((h, i) => (obj[h] = values[i]));
        if (!isFirst) {
          out += ",";
        } else {
          isFirst = false;
        }
        out += JSON.stringify(obj);
      }
      cb(null, out);
    },
    flush(cb) {
      let out = "";
      if (leftover && headers) {
        const line = leftover.trim();
        if (line) {
          const values = line.split(",").map((v) => v.trim());
          if (values.length === headers.length) {
            const obj = {};
            headers.forEach((h, i) => (obj[h] = values[i]));
            if (!isFirst) {
              out += ",";
            }
            out += JSON.stringify(obj);
          }
        }
      }
      out += "]";
      cb(null, out);
    },
  });

  await pipeline(read, transform, write);
}
//
