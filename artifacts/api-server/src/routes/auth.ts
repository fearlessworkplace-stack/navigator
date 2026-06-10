import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, usersTable, promoCodesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import Stripe from "stripe";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fearless-workplace-secret-2024";

function createToken(userId: number) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, name, sessionId, promoCode } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "All fields required" });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;

    // When Stripe is configured, payment is required via Stripe OR a valid promo code
    if (stripeKey) {
      // Check promo code first
      if (promoCode) {
        const normalizedCode = promoCode.trim().toUpperCase();
        const validCodes = (process.env.PROMO_CODES || "")
          .split(",")
          .map(c => c.trim().toUpperCase())
          .filter(Boolean);

        if (!validCodes.includes(normalizedCode)) {
          return res.status(400).json({ error: "Invalid access code. Please check and try again." });
        }

        // Check if this code has already been used
        const [existing] = await db
          .select()
          .from(promoCodesTable)
          .where(eq(promoCodesTable.code, normalizedCode))
          .limit(1);

        if (existing?.usedAt) {
          return res.status(400).json({ error: "This access code has already been used." });
        }
        // Promo code is valid and unused — mark it used after registration below
      } else if (sessionId) {
        // Verify Stripe payment
        const stripe = new Stripe(stripeKey);
        let session: Stripe.Checkout.Session;
        try {
          session = await stripe.checkout.sessions.retrieve(sessionId);
        } catch {
          return res.status(400).json({ error: "Invalid payment session. Please try again." });
        }
        if (session.payment_status !== "paid") {
          return res.status(400).json({ error: "Payment not completed." });
        }
      } else {
        return res.status(400).json({ error: "Payment or access code required." });
      }
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [user] = await db.insert(usersTable).values({
      email,
      password: hashed,
      name,
      hasPaid: true,
      stripeSessionId: sessionId || null,
    }).returning();

    // Burn the promo code so it can't be reused
    if (promoCode) {
      const normalizedCode = promoCode.trim().toUpperCase();
      await db
        .insert(promoCodesTable)
        .values({ code: normalizedCode, usedAt: new Date(), usedByEmail: email })
        .onConflictDoUpdate({
          target: promoCodesTable.code,
          set: { usedAt: new Date(), usedByEmail: email },
        });
    }

    const token = createToken(user.id);
    return res.json({
      user: { id: user.id, email: user.email, name: user.name, hasPaid: user.hasPaid },
      token,
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = createToken(user.id);
    return res.json({
      user: { id: user.id, email: user.email, name: user.name, hasPaid: user.hasPaid },
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (_req, res) => {
  return res.json({ success: true, message: "Logged out" });
});

router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const token = auth.slice(7);
    let payload: { userId: number };
    try {
      payload = jwt.verify(token, JWT_SECRET) as { userId: number };
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId)).limit(1);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const adminEmail = process.env.ADMIN_EMAIL || "";
    return res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      hasPaid: user.hasPaid,
      isAdmin: adminEmail.length > 0 && user.email === adminEmail,
    });
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ error: "Failed to get user" });
  }
});

export default router;
