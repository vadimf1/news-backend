module.exports = function findUserArticleDto(entity) {
    const baseUrl = 'http://localhost:1337';

    const cover =
        entity.coverImage?.url ||
        entity.coverImage?.data?.attributes?.url ||
        null;

    return {
        documentId: entity.documentId,
        title: entity.title,
        excerpt: entity.excerpt,
        content: entity.content,
        views: entity.views,
        readingTime: entity.readingTime,
        date: entity.publishedAt ? entity.publishedAt : entity.createdAt,
        createdAt: entity.createdAt,
        imageId: entity.coverImage?.id,
        imageUrl: cover ? `${baseUrl}${cover}` : null,
        categorySlug: entity.category?.slug || null,
        authorName: entity.author?.username || null,
    };
}