import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { blobToken, readJSON, writeJSON } from "./store";

// Login do painel. As senhas ficam guardadas só como hash (scrypt), nunca em texto.
// Acesso inicial do Theus (troque a senha no painel, aba Conta, depois do primeiro login).
const SEED_USERS: User[] = [{"email": "lamtheux@gmail.com", "salt": "a8afcd205872bf315499d3689e4d9c34", "hash": "8eec56d7e7ad189f1d3676c47a16b346ee01cce025e5aed91ffcb4740243c14e2c4c26050be2c2db5bc8261198be5e82a2c3872217713cc1de623f7c63ac5f7c"}];

type User = { email: string; salt: string; hash: string; seedRev?: number };

// Para redefinir a senha do Theus para a inicial: aumente este número e publique.
// Senhas trocadas no painel antes disso deixam de valer; as trocadas depois continuam valendo.
const SEED_REV = 2;

const COOKIE = "theus_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

/** Chave das sessões. Em produção só existe depois que o Vercel Blob está conectado ao projeto. */
function secret() {
  const base = process.env.AUTH_SECRET || blobToken() || (process.env.NODE_ENV === "production" ? "" : "theus-local-dev");
  return base ? createHash("sha256").update("theus-session:" + base).digest() : null;
}

export const authReady = () => secret() !== null;

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString("hex") };
}

/** Únicos emails com acesso ao painel. */
const ALLOWED = SEED_USERS.map((u) => u.email);

async function getUsers(): Promise<User[]> {
  const saved = ((await readJSON<User[]>("users")) ?? [])
    .filter((u) => ALLOWED.includes(u.email))
    .filter((u) => (u.seedRev ?? 0) >= SEED_REV); // senha antiga a uma redefinição: volta para a inicial
  const emails = new Set(saved.map((u) => u.email));
  return [...saved, ...SEED_USERS.filter((u) => !emails.has(u.email))];
}

export async function checkPassword(email: string, password: string) {
  const user = (await getUsers()).find((u) => u.email === email.trim().toLowerCase());
  if (!user) {
    hashPassword(password); // mesmo tempo de resposta com ou sem usuário
    return false;
  }
  const { hash } = hashPassword(password, user.salt);
  return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(user.hash, "hex"));
}

export async function setPassword(email: string, password: string) {
  const users = await getUsers();
  const mail = email.trim().toLowerCase();
  if (!ALLOWED.includes(mail)) throw new Error("Email sem permissão de acesso.");
  const next = users.filter((u) => u.email !== mail);
  next.push({ email: mail, ...hashPassword(password), seedRev: SEED_REV });
  await writeJSON("users", next);
}

export async function userExists(email: string) {
  return (await getUsers()).some((u) => u.email === email.trim().toLowerCase());
}

function sign(payload: string) {
  const key = secret();
  if (!key) throw new Error("Armazenamento não configurado");
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export async function createSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ e: email.trim().toLowerCase(), x: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** Email de quem está logado, ou null. */
export async function currentAdmin(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw || !authReady()) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof e !== "string" || Date.now() > x) return null;
    return (await userExists(e)) ? e : null;
  } catch {
    return null;
  }
}
