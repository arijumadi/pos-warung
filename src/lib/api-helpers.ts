export function json<T>(data: T, status = 200): Response {
  return Response.json(data, { status });
}

export function error(message: string, status = 400): Response {
  return Response.json({ error: message }, { status });
}

export function unauthorized(message = "Unauthorized"): Response {
  return error(message, 401);
}

export function notFound(message = "Not found"): Response {
  return error(message, 404);
}
