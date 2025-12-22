const BaseException = require("./BaseException");

class InternalServerException extends BaseException {
    constructor(message = "Internal server Exception") {
        super(message, 500);
    }
}

module.exports = InternalServerException;
