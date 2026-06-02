export const widgetCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export function optionsResponse() {
  return new Response(null, {
    status: 204,
    headers: widgetCorsHeaders,
  });
}
