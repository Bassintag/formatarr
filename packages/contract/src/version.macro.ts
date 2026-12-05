import pkg from "../../../package.json";

export function readVersion() {
  return pkg.version;
}
