import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import {
  createSession,
  getSessionByToken,
  deleteSession,
  getUserByEmail,
  updateLastLogin,
} from "@/lib/db";
import bcrypt from "bcryptjs";

export const SESSION_COOKIE = "session_token";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days in seconds

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: string;
  tenantId: string;
}

// ─── Cookie helpers ───────────────────────────────────────────────────────────

function setCookie(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function loginUser(
  email: string,
  password: string
): Promise<{ success: true; user: SessionUser; token: string } | { success: false; error: string }> {
  const user = await getUserByEmail(email.toLowerCase().trim());
  if (!user) {
    // Constant-time comparison to prevent timing attacks
    await bcrypt.compare(password, "$2a$12$invalidhashtopreventtimingattacks");
    return { success: false, error: "E-Mail oder Passwort falsch." };
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return { success: false, error: "E-Mail oder Passwort falsch." };
  }

  const token = randomBytes(48).toString("hex");
  await createSession(user.id, user.tenant_id, token);
  await updateLastLogin(user.id);

  return {
    success: true,
    token,
    user: {
      userId: user.id,
      email: user.email,
      name: user.name ?? "",
      role: user.role ?? "admin",
      tenantId: user.tenant_id,
    },
  };
}

// ─── Session reading ──────────────────────────────────────────────────────────

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const session = await getSessionByToken(token);
    if (!session) return null;

    return {
      userId: session.user_id,
      email: session.email,
      name: session.name ?? "",
      role: session.role ?? "admin",
      tenantId: session.tenant_id,
    };
  } catch {
    return null;
  }
}

// ─── Route handler guard ─────────────────────────────────────────────────────

export function withAuth(
  handler: (req: NextRequest, session: SessionUser) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      const token = req.cookies.get(SESSION_COOKIE)?.value;
      if (!token) {
        return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
      }

      const session = await getSessionByToken(token);
      if (!session) {
        return NextResponse.json({ error: "Sitzung abgelaufen." }, { status: 401 });
      }

      return handler(req, {
        userId: session.user_id,
        email: session.email,
        name: session.name ?? "",
        role: session.role ?? "admin",
        tenantId: session.tenant_id,
      });
    } catch {
      return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
    }
  };
}

// ─── Login route helper ───────────────────────────────────────────────────────

export async function handleLogin(req: NextRequest): Promise<NextResponse> {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "E-Mail und Passwort sind erforderlich." },
        { status: 400 }
      );
    }

    const result = await loginUser(email, password);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 401 });
    }

    const res = NextResponse.json({ success: true, user: result.user });
    setCookie(res, result.token);
    return res;
  } catch (error) {
    console.error("[auth login]", error);
    return NextResponse.json(
      { success: false, error: "Interner Fehler." },
      { status: 500 }
    );
  }
}

export { deleteSession };
