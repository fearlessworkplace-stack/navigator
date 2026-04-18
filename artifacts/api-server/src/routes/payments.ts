import { Router } from "express";
import Stripe from "stripe";

const router = Router();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY not set");
  return new Stripe(key);
}

function getBaseUrl(req: { headers: { host?: string; "x-forwarded-proto"?: string } }) {
  const host = req.headers.host || "localhost";
  const protocol = req.headers["x-forwarded-proto"] || "http";
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (domain) return `https://${domain}`;
  return `${protocol}://${host}`;
}

router.post("/create-checkout", async (req, res) => {
  try {
    const stripe = getStripe();
    const baseUrl = getBaseUrl(req as Parameters<typeof getBaseUrl>[0]);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Fearless Workplace Navigator",
              description: "Lifetime access to 137 documented workplace behavior patterns, the Political Skill Builder (33 research-backed skills), the 24-question assessment tool, and the full tactics library.",
            },
            unit_amount: 1400,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${baseUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
    });

    return res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Checkout error:", err);
    return res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ error: "Session ID required" });

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      return res.json({ success: true, message: "Payment verified" });
    }
    return res.status(400).json({ error: "Payment not completed" });
  } catch (err) {
    console.error("Verify error:", err);
    return res.status(400).json({ error: "Failed to verify payment" });
  }
});

router.post("/webhook", async (req, res) => {
  return res.json({ success: true });
});

export default router;
