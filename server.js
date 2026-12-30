/**
 * Sri Shirdi Sai Vidyaniketan — Static Server + Registration Storage
 * + Direct Gmail SMTP (zero dependencies) + Razorpay Backend
 */
const http = require("http");
const https = require("https");
const tls = require("tls");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// Simple .env loader (no dotenv dependency required)
function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "").trim();
      }
    });
}
loadEnv();

const PORT = Number(process.env.PORT || 3000);
const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_live_UGFOuOsvXymGtm";
const RZP_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const AMOUNT_PAISE = Number(process.env.REGISTRATION_AMOUNT_PAISE || 100);
const TARGET_EMAIL = process.env.NOTIFY_EMAIL || "srishirdisai44@gmail.com";
const GMAIL_USER = process.env.GMAIL_USER || TARGET_EMAIL;
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const LEADS_FILE = path.join(DATA_DIR, "registrations.json");
const APPS_FILE = path.join(DATA_DIR, "applications.json");

const verifiedTokens = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf"
};

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function appendJsonRecord(filePath, record) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const existing = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf8")) : [];
  existing.push(record);
  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), "utf8");
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTableHtml(title, rows) {
  const tr = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #ddd;background:#fdf2f2;font-weight:700;color:#8a0f0f;width:220px;">${escapeHtml(k)}</td><td style="padding:8px 12px;border:1px solid #ddd;color:#171717;">${escapeHtml(v)}</td></tr>`
    )
    .join("");
  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
      <div style="background:#BA1616;color:#fff;padding:16px 20px;border-radius:8px 8px 0 0;">
        <h2 style="margin:0;font-size:20px;">Sri Shirdi Sai Vidyaniketan</h2>
        <p style="margin:4px 0 0;font-size:14px;opacity:.9;">${escapeHtml(title)}</p>
      </div>
      <table style="border-collapse:collapse;width:100%;font-size:14px;background:#fff;">${tr}</table>
      <p style="font-size:12px;color:#666;margin-top:12px;">Sent automatically from your school website registration form.</p>
    </div>
  `;
}

// Pure Node.js TLS SMTP client for Gmail (smtp.gmail.com:465)
function sendGmailSmtp({ subject, html, text }) {
  return new Promise((resolve, reject) => {
    if (!GMAIL_APP_PASSWORD) {
      return reject(new Error("GMAIL_APP_PASSWORD is not configured in .env yet."));
    }

    const socket = tls.connect(465, "smtp.gmail.com", { servername: "smtp.gmail.com" });
    socket.setTimeout(15000);
    let buffer = "";
    let step = 0;

    const boundary = `sssv_${crypto.randomBytes(8).toString("hex")}`;
    const safeSubject = `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
    const body = [
      `From: "Sri Shirdi Sai Vidyaniketan" <${GMAIL_USER}>`,
      `To: <${TARGET_EMAIL}>`,
      `Subject: ${safeSubject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Type: text/plain; charset="UTF-8"`,
      `Content-Transfer-Encoding: base64`,
      ``,
      Buffer.from(text || "", "utf8").toString("base64"),
      ``,
      `--${boundary}`,
      `Content-Type: text/html; charset="UTF-8"`,
      `Content-Transfer-Encoding: base64`,
      ``,
      Buffer.from(html || "", "utf8").toString("base64"),
      ``,
      `--${boundary}--`,
      `.`,
      ``
    ]
      .join("\r\n");

    const commands = [
      () => `EHLO localhost\r\n`,
      () => `AUTH LOGIN\r\n`,
      () => `${Buffer.from(GMAIL_USER, "utf8").toString("base64")}\r\n`,
      () => `${Buffer.from(GMAIL_APP_PASSWORD, "utf8").toString("base64")}\r\n`,
      () => `MAIL FROM:<${GMAIL_USER}>\r\n`,
      () => `RCPT TO:<${TARGET_EMAIL}>\r\n`,
      () => `DATA\r\n`,
      () => `${body}\r\n`,
      () => `QUIT\r\n`
    ];

    let finished = false;
    function fail(err) {
      if (finished) return;
      finished = true;
      try { socket.destroy(); } catch {}
      reject(err);
    }

    socket.on("timeout", () => fail(new Error("SMTP connection timed out")));
    socket.on("error", fail);
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop();

      for (const line of lines) {
        if (!line) continue;
        // Wait for final line of multi-line SMTP response (code followed by space, not hyphen)
        if (/^\d{3}-/.test(line)) continue;
        const code = parseInt(line.slice(0, 3), 10);
        if (code >= 400) {
          return fail(new Error(`SMTP error: ${line}`));
        }
        if (step < commands.length) {
          const cmd = commands[step++]();
          socket.write(cmd);
        } else {
          if (!finished) {
            finished = true;
            try { socket.end(); } catch {}
            resolve({ sent: true });
          }
        }
      }
    });
  });
}

async function trySendEmail(subject, title, rows) {
  if (!GMAIL_APP_PASSWORD) {
    return { email_sent: false, email_error: "GMAIL_APP_PASSWORD is not set in .env yet." };
  }
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = formatTableHtml(title, rows);
  try {
    await sendGmailSmtp({ subject, html, text });
    console.log(`[EMAIL SENT] -> ${TARGET_EMAIL} | ${subject}`);
    return { email_sent: true };
  } catch (err) {
    console.error(`[EMAIL FAILED] -> ${err.message}`);
    return { email_sent: false, email_error: err.message };
  }
}

function createRazorpayOrder() {
  return new Promise((resolve, reject) => {
    const auth = Buffer.from(`${RZP_KEY_ID}:${RZP_KEY_SECRET}`).toString("base64");
    const payload = JSON.stringify({
      amount: AMOUNT_PAISE,
      currency: "INR",
      receipt: `sssv_${Date.now()}`
    });
    const req = https.request(
      {
        hostname: "api.razorpay.com",
        path: "/v1/orders",
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload)
        }
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(body);
            if (res.statusCode >= 200 && res.statusCode < 300) resolve(parsed);
            else reject(new Error(parsed.error ? parsed.error.description : "Razorpay order failed"));
          } catch (e) {
            reject(new Error("Invalid Razorpay response"));
          }
        });
      }
    );
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  // API: Step 1 — Save initial registration (Name & Mobile) + email via Gmail SMTP
  if (req.method === "POST" && pathname === "/api/register-lead") {
    try {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const mobile = String(body.mobile || "").replace(/\D/g, "");
      if (name.length < 2 || mobile.length < 10) {
        return sendJson(res, 400, { success: false, error: "Valid name and mobile number are required." });
      }
      const createdAt = new Date().toISOString();
      appendJsonRecord(LEADS_FILE, { name, mobile, notify_email: TARGET_EMAIL, created_at: createdAt });

      const mail = await trySendEmail(
        `New Registration (Step 1) - ${name}`,
        "Step 1: Initial Registration (Before Payment)",
        [
          ["Stage", "Step 1 — Before Payment"],
          ["Name", name],
          ["Mobile", mobile],
          ["Time", new Date(createdAt).toLocaleString("en-IN")]
        ]
      );
      return sendJson(res, 200, { success: true, ...mail });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // API: Create Razorpay Order (requires RAZORPAY_KEY_SECRET in .env)
  if (req.method === "POST" && pathname === "/api/create-order") {
    if (!RZP_KEY_ID || !RZP_KEY_SECRET) {
      return sendJson(res, 503, { error: "Razorpay Key Secret is not configured in .env yet." });
    }
    try {
      const order = await createRazorpayOrder();
      return sendJson(res, 200, {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: RZP_KEY_ID
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // API: Verify Razorpay Payment Signature (HMAC-SHA256)
  if (req.method === "POST" && pathname === "/api/verify-payment") {
    if (!RZP_KEY_SECRET) {
      return sendJson(res, 503, { error: "Razorpay Key Secret is not configured." });
    }
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await readBody(req);
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return sendJson(res, 400, { verified: false, error: "Missing payment parameters." });
      }
      const expected = crypto
        .createHmac("sha256", RZP_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const valid =
        expected.length === razorpay_signature.length &&
        crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

      if (!valid) {
        return sendJson(res, 400, { verified: false, error: "Invalid payment signature." });
      }

      const token = crypto.randomBytes(24).toString("hex");
      verifiedTokens.set(token, {
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        verified_at: new Date().toISOString()
      });
      return sendJson(res, 200, { verified: true, token });
    } catch (err) {
      return sendJson(res, 500, { verified: false, error: err.message });
    }
  }

  // API: Step 3 — Submit Application Form + email BOTH Step 1 & Step 3 via Gmail SMTP
  if (req.method === "POST" && pathname === "/api/submit-application") {
    try {
      const body = await readBody(req);
      let paymentId = String(body.payment_id || "").trim();
      let orderId = "";

      if (RZP_KEY_SECRET) {
        const tokenInfo = verifiedTokens.get(body.token);
        if (!tokenInfo) {
          return sendJson(res, 403, { success: false, error: "Payment verification required." });
        }
        paymentId = tokenInfo.payment_id;
        orderId = tokenInfo.order_id;
        verifiedTokens.delete(body.token);
      } else if (!paymentId) {
        return sendJson(res, 403, { success: false, error: "Razorpay payment reference is required." });
      }

      const submittedAt = new Date().toISOString();
      const record = {
        ...body,
        payment_id: paymentId,
        order_id: orderId,
        notify_email: TARGET_EMAIL,
        submitted_at: submittedAt
      };
      delete record.token;
      appendJsonRecord(APPS_FILE, record);

      const feeLabel = `₹${(AMOUNT_PAISE / 100).toString()}/-`;
      const mail = await trySendEmail(
        `Paid Application Form (${feeLabel}) - ${record.child_name || record.registered_name || "Student"}`,
        `Paid Application Form (${feeLabel})`,
        [
          ["Payment Status", `PAID (${feeLabel})`],
          ["Razorpay Payment ID", paymentId],
          ["Registered Name (Step 1)", record.registered_name || ""],
          ["Registered Mobile (Step 1)", record.registered_mobile || ""],
          ["Mother's Name", record.mother_name || ""],
          ["Father's Name", record.father_name || ""],
          ["Child's Name", record.child_name || ""],
          ["Class studying", record.class_std || ""],
          ["School studying", record.school || ""],
          ["School Village", record.school_village || ""],
          ["Door No", record.door_no || ""],
          ["Street", record.street || ""],
          ["Landmark", record.landmark || ""],
          ["Village", record.village || ""],
          ["Mandal", record.mandal || ""],
          ["Phone No", record.phone_no || ""],
          ["WhatsApp", record.whatsapp || ""],
          ["Submitted At", new Date(submittedAt).toLocaleString("en-IN")]
        ]
      );
      return sendJson(res, 200, { success: true, ...mail });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // Static File Serving (prevents path traversal & blocks .env / data/ / server.js)
  let relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (relPath.startsWith(".env") || relPath.startsWith("data/") || relPath === "server.js") {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  const filePath = path.resolve(ROOT, relPath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Sri Shirdi Sai Vidyaniketan server running at http://localhost:${PORT}`);
  console.log(`Notification email target: ${TARGET_EMAIL}`);
  console.log(`Gmail SMTP: ${GMAIL_APP_PASSWORD ? "ENABLED" : "NOT CONFIGURED (add GMAIL_APP_PASSWORD to .env)"}`);
  console.log(
    RZP_KEY_SECRET
      ? `Razorpay backend verification ENABLED (${RZP_KEY_ID}).`
      : `Razorpay checkout using public Key ID (${RZP_KEY_ID}). Add RAZORPAY_KEY_SECRET in .env for server-side verification.`
  );
});
