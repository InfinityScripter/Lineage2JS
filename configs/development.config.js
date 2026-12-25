const { createConfigBundle, createConfigWorker } = require("./create-config");
const path = require("path");
const process = require("process");

const argOutdir = process.argv.findIndex(x => x === "--outdir");
const isSmall = process.env.SMALL === "1"; // for phones on a slow network
const dirOutput = process.env.OUT ? path.resolve(process.env.OUT) : argOutdir === -1 ? isSmall ? path.resolve(__dirname, "../bin-small") : null : path.resolve(__dirname, process.argv[argOutdir + 1]);

const bundleConfigs = {
    mode: "development",
    devtool: isSmall ? false : "source-map",
    minimize: isSmall,
    httpAssets: process.env.HTTP_ASSETS === "1",
    copyServedAssets: true,
    defaultLoginServer: process.env.LOGIN_SERVER ?? "",
    dirOutput
};

module.exports = [createConfigBundle(bundleConfigs), createConfigWorker(bundleConfigs)];
