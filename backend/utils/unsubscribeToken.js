const crypto = require("crypto");

const TOKEN_EXPIRY_DAYS = 30;

const getSecret = () => {
  const secret = process.env.UNSUBSCRIBE_SECRET || process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("UNSUBSCRIBE_SECRET environment variable is not configured.");
  }

  return secret;
};

const signUnsubscribeToken = ({ orgId, email, leadId = null }) => {
  const payload = Buffer.from(
    JSON.stringify({
      orgId: Number(orgId),
      email: String(email).trim().toLowerCase(),
      leadId: leadId ? Number(leadId) : null,
      exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRY_DAYS * 24 * 60 * 60,
    }),
    "utf8"
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
};

const verifyUnsubscribeToken = (token) => {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const [payload, sig, ...extra] = token.split(".");

  if (!payload || !sig || extra.length > 0) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);

  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (
      !Number.isInteger(parsed.orgId) ||
      parsed.orgId <= 0 ||
      typeof parsed.email !== "string" ||
      !parsed.email.trim() ||
      !Number.isInteger(parsed.exp) ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return {
      orgId: parsed.orgId,
      email: parsed.email.trim().toLowerCase(),
      leadId: parsed.leadId ? Number(parsed.leadId) : null,
    };
  } catch {
    return null;
  }
};

module.exports = {
  signUnsubscribeToken,
  verifyUnsubscribeToken,
};