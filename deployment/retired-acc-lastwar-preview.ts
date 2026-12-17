// Retired on ACC TEST. No upstream requests or payload processing.
Deno.serve((request) => {
  const headers = {
    "Access-Control-Allow-Origin": "https://acc-test.pages.dev",
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store",
  };
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  return new Response(JSON.stringify({ ok: false, error: "integration_retired" }), {
    status: 410,
    headers: { ...headers, "Content-Type": "application/json" },
  });
});
