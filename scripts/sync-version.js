"use strict";

const fs = require("fs");
const path = require("path");
const { environmentPath, projectRoot, version } = require("./build-environment");

function updateJson(relativePath, update) {
  const filePath = path.join(projectRoot, relativePath);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  update(data);
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

function updateBuildEnvironment(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const updated = /^DEEJAZZ_VERSION=.*$/m.test(source)
    ? source.replace(/^DEEJAZZ_VERSION=.*$/m, `DEEJAZZ_VERSION=${version}`)
    : `${source.trimEnd()}\nDEEJAZZ_VERSION=${version}\n`;
  fs.writeFileSync(filePath, updated);
}

updateBuildEnvironment(environmentPath);

updateJson("package.json", (packageMetadata) => {
  packageMetadata.version = version;
});

updateJson("package-lock.json", (lockMetadata) => {
  lockMetadata.version = version;
  if (lockMetadata.packages?.[""]) lockMetadata.packages[""].version = version;
});

console.log(`DeeJazz build version synchronized to ${version}.`);
