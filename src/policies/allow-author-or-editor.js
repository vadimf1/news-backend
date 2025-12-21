module.exports = async (policyContext, config, { strapi }) => {
    const user = policyContext.state.user;

    if (!user) return false;

    // EDITOR → доступ ко всему
    if (user.role?.type === 'editor') {
        return true;
    }

    // AUTHENTICATED → доступ только к своим
    if (user.role?.type === 'authenticated') {
        policyContext.params = {
            ...policyContext.params,
            filters: {
                author: {
                    user: { id: user.id }
                }
            }
        };
        return true;
    }
    return false;
};