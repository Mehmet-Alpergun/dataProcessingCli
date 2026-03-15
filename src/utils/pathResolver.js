import path from "path";

export function resolvePath(cwd, input) {
  return path.isAbsolute(input) ? input : path.resolve(cwd, input);
}
