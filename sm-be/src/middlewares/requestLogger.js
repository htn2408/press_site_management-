const SKIP_PATHS = new Set(["/api/health"]);

const COLORS = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
};

const METHOD_COLOR = {
  GET: COLORS.cyan,
  POST: COLORS.green,
  PUT: COLORS.yellow,
  PATCH: COLORS.yellow,
  DELETE: COLORS.red,
};

function statusColor(status) {
  if (status >= 500) return COLORS.red;
  if (status >= 400) return COLORS.yellow;
  if (status >= 300) return COLORS.cyan;
  return COLORS.green;
}

export function requestLogger(req, res, next) {
  if (req.method === "OPTIONS" || SKIP_PATHS.has(req.path)) {
    return next();
  }

  const startedAt = process.hrtime.bigint();
  const method = req.method;
  const url = req.originalUrl;

  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const methodColor = METHOD_COLOR[method] || COLORS.reset;
    const time = new Date().toLocaleTimeString("vi-VN", { hour12: false });

    console.log(
      `${COLORS.dim}[${time}]${COLORS.reset} ` +
        `${methodColor}${method.padEnd(6)}${COLORS.reset} ` +
        `${statusColor(res.statusCode)}${res.statusCode}${COLORS.reset} ` +
        `${url} ${COLORS.dim}(${ms.toFixed(1)} ms)${COLORS.reset}`
    );
  });

  return next();
}
