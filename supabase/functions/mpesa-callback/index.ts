import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

// Public endpoint — Safaricom Daraja posts here after STK Push completes.
// Must be reachable without auth. Verification is done by matching
// CheckoutRequestID to the order row we stored on initiation.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const payload = await req.json();
    console.log("mpesa-callback received:", JSON.stringify(payload));

    const stk = payload?.Body?.stkCallback;
    if (!stk?.CheckoutRequestID) {
      // Always 200 so Safaricom doesn't retry forever
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Ignored" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const checkoutId: string = stk.CheckoutRequestID;
    const resultCode: number = stk.ResultCode;
    const resultDesc: string = stk.ResultDesc ?? "";

    // Extract receipt metadata on success
    let receipt: string | null = null;
    if (resultCode === 0 && Array.isArray(stk?.CallbackMetadata?.Item)) {
      const item = stk.CallbackMetadata.Item.find(
        (i: any) => i.Name === "MpesaReceiptNumber"
      );
      receipt = item?.Value ?? null;
    }

    // Service-role client — bypasses RLS so we can update any order
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const patch: Record<string, any> = {
      payment_status: resultCode === 0 ? "paid" : "unpaid",
      admin_notes: resultCode === 0
        ? `M-Pesa paid. Receipt: ${receipt ?? "n/a"}`
        : `M-Pesa failed: ${resultDesc}`,
    };
    if (resultCode === 0) patch.status = "confirmed";

    const { error } = await (admin.from("orders") as any)
      .update(patch)
      .eq("mpesa_checkout_request_id", checkoutId);

    if (error) console.error("order update error:", error);

    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("mpesa-callback error:", e);
    // Still 200 — we don't want Safaricom to retry malformed payloads
    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Error logged" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});