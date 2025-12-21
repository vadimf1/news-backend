const BaseException = require("./BaseException");

class UnauthorizedException extends BaseException {
    constructor(message = "Unauthorized") {
        super(message, 401);
    }
}

module.exports = UnauthorizedException;
