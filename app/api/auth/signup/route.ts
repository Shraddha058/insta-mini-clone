import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { readDB, writeDB, nextId } from "@/lib/db";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, password, email } = body;
    if (!username || !password) {
      return NextResponse.json({ error: "username and password required" }, { status: 400 });
    }

    const db = await readDB();
    const exists = db.users.find((u) => u.username === username || (email && u.email === email));
    if (exists) {
      return NextResponse.json({ error: "user already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = nextId(db.users);
    const createdAt = new Date().toISOString();
    const user = { id, username, email, passwordHash, createdAt };
    db.users.push(user);
    await writeDB(db);

    const token = signToken({ id: user.id, username: user.username });

    return NextResponse.json({ user: { id: user.id, username: user.username, email: user.email }, token });
  } catch (e) {
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}
