import fs from "fs";
import os from "os";
import { Worker } from "worker_threads";

export async function logStats(input, output) {
  const lines = (await fs.promises.readFile(input, "utf8")).split("\n");

  const cores = os.cpus().length;
  const chunkSize = Math.ceil(lines.length / cores);

  const workers = [];

  for (let i = 0; i < cores; i++) {
    const chunk = lines.slice(i * chunkSize, (i + 1) * chunkSize);

    workers.push(
      new Promise((resolve, reject) => {
        const worker = new Worker("./src/workers/logWorker.js", {
          workerData: chunk,
        });

        worker.on("message", resolve);
        worker.on("error", reject);
      }),
    );
  }

  const results = await Promise.all(workers);

  const total = results.reduce((a, b) => a + b.total, 0);

  const outputData = { total };

  await fs.promises.writeFile(output, JSON.stringify(outputData, null, 2));
}
