const BaseException = require("./BaseException");

class ForbiddenException extends BaseException {
    constructor(message = "Нет прав доступа") {
        super(message, 403);
    }
}

module.exports = ForbiddenException;
