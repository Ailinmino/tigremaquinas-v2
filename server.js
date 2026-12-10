import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const require = createRequire(import.meta.url);

const servePackagePath = require.resolve(
    "@react-router/serve/package.json",
);

const servePackage = require(servePackagePath);

const serveExecutable = resolve(
    dirname(servePackagePath),
    servePackage.bin["react-router-serve"],
);

const serverBuild = resolve(
    projectRoot,
    "build/server/index.js",
);

process.env.NODE_ENV ??= "production";

process.chdir(projectRoot);

process.argv = [
    process.execPath,
    serveExecutable,
    serverBuild,
];

await import(
    pathToFileURL(serveExecutable).href
);
