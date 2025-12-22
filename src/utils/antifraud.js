module.exports = function antifraud(headers) {
    const ua = headers["user-agent"];
    const referer = headers["referer"];

    if (!referer || !referer.includes("localhost")) {
        return false;
    } else if (!headers || /bot|crawl|spider|python|curl|wget|node/i.test(ua)) {
        return false;
    }

    return true;
};
