const httpError = (status, message) => Object.assign(new Error(message), { status });

export const badRequest = (message) => httpError(400, message);
export const notFound = (message) => httpError(404, message);
