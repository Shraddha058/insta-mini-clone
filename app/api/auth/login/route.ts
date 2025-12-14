import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDB } from "@/lib/db";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, password } = body;
    if (!username || !password) {
      return NextResponse.json({ error: "username and password required" }, { status: 400 });
    }

    const db = await readDB();
    const user = db.users.find((u) => u.username === username || u.email === username);
    if (!user) return NextResponse.json({ error: "invalid credentials" }, { status: 401 });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return NextResponse.json({ error: "invalid credentials" }, { status: 401 });

    const token = signToken({ id: user.id, username: user.username });
    return NextResponse.json({ user: { id: user.id, username: user.username, email: user.email }, token });
  } catch (e) {
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
