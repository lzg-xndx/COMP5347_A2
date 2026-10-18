// Standard API response helpers: { success, data } or { success, error }.

export function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function fail(res, error, status = 400) {
  const message = typeof error === "string" ? error : error?.message || "Error";
  return res.status(status).json({ success: false, error: message });
}

