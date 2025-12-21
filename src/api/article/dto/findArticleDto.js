module.exports = function findArticleDto(entity) {
    const baseUrl = 'http://localhost:1337';

    const cover =
        entity.coverImage?.url ||
        entity.coverImage?.data?.attributes?.url ||
        null;

    return {
        title: entity.title,
        excerpt: entity.excerpt,
        content: entity.content,
        views: entity.views,
        readingTime: entity.readingTime,
        date: entity.publishedAt ? entity.publishedAt : entity.createdAt,
        imageUrl: cover ? `${baseUrl}${cover}` : null,
        categoryName: entity.category?.name || null,
        authorName: entity.author?.username || null,
    };
}