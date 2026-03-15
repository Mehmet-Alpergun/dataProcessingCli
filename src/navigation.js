import fs from "fs/promises";
import path from "path";

export async function handleNavigation(command, args, getCwd, setCwd) {
  let cwd = getCwd();

  if (command === "up") {
    const parent = path.dirname(cwd);
    setCwd(parent);
  } else if (command === "cd") {
    if (!args[0]) throw new Error("Invalid input");
    let dir;
    if (path.isAbsolute(args[0])) {
      dir = args[0];
    } else {
      dir = path.resolve(cwd, args[0]);
    }
    try {
      const stat = await fs.stat(dir);
      if (!stat.isDirectory()) throw new Error();
      setCwd(dir);
    } catch {
      throw new Error("Operation failed");
    }
  } else if (command === "ls") {
    try {
      const entries = await fs.readdir(cwd, { withFileTypes: true });
      const folders = entries
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort();
      const files = entries
        .filter((e) => e.isFile())
        .map((e) => e.name)
        .sort();
      folders.forEach((f) => console.log(`${f} [folder]`));
      files.forEach((f) => console.log(`${f} [file]`));
    } catch {
      throw new Error("Operation failed");
    }
  }
}
