import * as jose from "jose";

const secret = process.env.JWT_SECRET || "default_dev_secret_min_32_chars_long";
const encoder = new TextEncoder();
const key = encoder.encode(secret);

export type TokenPayload = {
  codeId: number;
  code: string;
  iat: number;
  exp: number;
};

const EXPIRY = "1h";

export async function signCodeToken(codeId: number, code: string): Promise<string> {
  return new jose.SignJWT({ codeId, code })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(EXPIRY)
    .setIssuedAt()
    .sign(key);
}

export async function verifyCodeToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jose.jwtVerify(token, key);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}
