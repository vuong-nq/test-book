var BASE_URL = "https://18mh.net";
try {
    if (typeof CONFIG_URL !== "undefined" && CONFIG_URL) {
        BASE_URL = String(CONFIG_URL).replace(/\/+$/, "");
    }
} catch (error) {
}
