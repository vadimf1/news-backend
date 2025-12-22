module.exports = (config, { strapi }) => {
    return async (ctx, next) => {
        try {
            await next();
        } catch (err) {
            strapi.log.error("ERROR:", err);

            const status = err.status || 500;

            ctx.status = status;
            ctx.body = {
                status,
                message: err.message || "Ошибка сервера. Попробуйте еще раз"
            };
        }
    };
};
