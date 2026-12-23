declare const DEFAULT_LOGIN_SERVER: string;

const params = new URLSearchParams(location.search);
// The page and the game share one address: see web/server.mjs.
const loginServer = params.get("login") || DEFAULT_LOGIN_SERVER || `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/login`;

export default loginServer;
