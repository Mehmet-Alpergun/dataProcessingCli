import fs from "fs";
import os from "os";
import { Worker } from "worker_threads";
import { resolvePath } from "../utils/pathResolver.js";

export async function logStats(args, cwd) {
  const input = resolvePath(cwd, args.input);
  const output = resolvePath(cwd, args.output);

  const data = fs.readFileSync(input, "utf8").split("\n");

  const cores = os.cpus().length;

  const size = Math.ceil(data.length / cores);

  const workers = [];

  for (let i = 0; i < cores; i++) {
    const chunk = data.slice(i * size, (i + 1) * size);

    workers.push(
      new Promise((resolve) => {
        const worker = new Worker(
          new URL("../workers/logWorker.js", import.meta.url),
        );

        worker.postMessage(chunk);

        worker.on("message", resolve);
      }),
    );
  }

  const results = await Promise.all(workers);

  const merged = {
    total: 0,
    levels: {},
    status: {},
    paths: {},
    time: 0,
  };

  for (const r of results) {
    merged.total += r.total;

    for (const k in r.levels)
      merged.levels[k] = (merged.levels[k] || 0) + r.levels[k];

    for (const k in r.status)
      merged.status[k] = (merged.status[k] || 0) + r.status[k];

    for (const k in r.paths)
      merged.paths[k] = (merged.paths[k] || 0) + r.paths[k];

    merged.time += r.time;
  }

  const topPaths = Object.entries(merged.paths)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([path, count]) => ({ path, count }));

  const result = {
    total: merged.total,
    levels: merged.levels,
    status: merged.status,
    topPaths,
    avgResponseTimeMs: merged.time / merged.total,
  };

  fs.writeFileSync(output, JSON.stringify(result, null, 2));
}
