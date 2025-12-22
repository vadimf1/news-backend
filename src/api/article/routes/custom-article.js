module.exports = {
    routes: [
        {
            method: 'POST',
            path: '/articles/search',
            handler: 'article.search',
            config: {
                auth: false,
            },
            middlewares: ['api::article.article.errorHandler'],
        },
        {
            method: 'GET',
            path: '/articles/:slug',
            handler: 'article.findBySlug',
            config: {
                auth: false,
            }
        },
        {
            method: 'POST',
            path: '/articles/my',
            handler: 'article.findByUser'
        },
        {
            method: 'GET',
            path: '/articles/my/:slug',
            handler: 'article.findOneByUser',
        },
        {
            method: 'POST',
            path: '/articles/create',
            handler: 'article.create'
        },
        {
            method: 'PUT',
            path: '/articles/:id/publish',
            handler: 'article.publishById',
        },
        {
            method: 'PUT',
            path: '/articles/:id/update',
            handler: 'article.updateById',
        },
        {
            method: 'DELETE',
            path: '/articles/:id',
            handler: 'article.deleteById',
        },
    ],
};