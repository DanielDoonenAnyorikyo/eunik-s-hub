/** Small fetch helper for admin screens. Throws an Error with a readable message on failure. */
export async function adminApi<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const issue = data.issues?.[0];
    throw new Error(issue ? `${issue.path ? `${issue.path}: ` : ""}${issue.message}` : (data.error ?? "Request failed"));
  }
  return data as T;
}
