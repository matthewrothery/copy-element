"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/Button";
import { BillingToggle, PricingCard, proPlan, type Billing } from "@/components/PricingCards";
import "./BillingContent.css";

type User = { id: string; name?: string | null; email?: string | null; image?: string | null };
type Entitlement = {
  plan_code: string;
  status: string;
  active: boolean;
  current_period_end: number | null;
  cancel_at_period_end: boolean;
} | null;

function BillingUpgradeView({
  billing,
  onBillingChange,
  onSubscribe,
  busy,
}: {
  billing: Billing;
  onBillingChange: (v: Billing) => void;
  onSubscribe: () => void;
  busy: boolean;
}): React.ReactElement {
  return (
    <div className="pricing">
      <BillingToggle value={billing} onChange={onBillingChange} />
      <div className="billing-upgrade">
        <PricingCard
          plan={proPlan(billing)}
          featured
          action={
            <Button onClick={onSubscribe} disabled={busy}>
              {busy ? "Redirecting…" : "Subscribe to Pro"}
            </Button>
          }
        />
      </div>
    </div>
  );
}

function BillingActivePlanView({
  entitlement,
  onPortal,
  busy,
}: {
  entitlement: NonNullable<Entitlement>;
  onPortal: () => void;
  busy: boolean;
}): React.ReactElement {
  const periodEnd = entitlement.current_period_end
    ? new Date(entitlement.current_period_end).toLocaleDateString()
    : null;

  return (
    <div className="billing-active-plan">
      <div className="billing-active-plan__header">
        <span className="billing-active-plan__name">Pro</span>
        <span className="billing-active-plan__badge">Active</span>
      </div>
      {periodEnd && entitlement.cancel_at_period_end && (
        <p className="billing-active-plan__info">
          Cancels {periodEnd}. Access continues until then.
        </p>
      )}
      {periodEnd && !entitlement.cancel_at_period_end && (
        <p className="billing-active-plan__info">Renews {periodEnd}.</p>
      )}
      <Button variant="secondary" onClick={onPortal} disabled={busy}>
        {busy ? "Redirecting…" : "Manage billing"}
      </Button>
    </div>
  );
}

export function BillingContent(): React.ReactElement | null {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement>(null);
  const [billing, setBilling] = useState<Billing>("yearly");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<"checkout" | "portal" | null>(null);

  const redirectToSignIn = useCallback(() => {
    router.replace("/sign-in?redirect=" + encodeURIComponent("/billing"));
  }, [router]);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const meRes = await apiFetch("/api/me");
      const me = (await meRes.json()) as { user: User | null };
      if (meRes.status === 401 || !me.user) {
        redirectToSignIn();
        return;
      }
      setUser(me.user);

      const entRes = await apiFetch("/api/billing/entitlement");
      if (entRes.status === 401) {
        redirectToSignIn();
        return;
      }
      if (!entRes.ok) {
        setLoadError("Could not load billing.");
        setLoading(false);
        return;
      }
      const ent = (await entRes.json()) as Entitlement;
      setEntitlement(ent);
    } catch {
      setLoadError("Network error.");
    } finally {
      setLoading(false);
    }
  }, [redirectToSignIn]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCheckout(): Promise<void> {
    setActionError(null);
    setActionLoading("checkout");
    try {
      const res = await apiFetch("/api/billing/checkout-session", {
        method: "POST",
        body: JSON.stringify({ plan: "pro", interval: billing }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        setActionError(data.error ?? "Something went wrong. Please try again later.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setActionError("No redirect URL received.");
    } catch {
      setActionError("Could not complete request.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handlePortal(): Promise<void> {
    setActionError(null);
    setActionLoading("portal");
    try {
      const res = await apiFetch("/api/billing/portal-session", {
        method: "POST",
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        setActionError(data.error ?? "Something went wrong. Please try again later.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setActionError("No redirect URL received.");
    } catch {
      setActionError("Could not complete request.");
    } finally {
      setActionLoading(null);
    }
  }

  if (loading && !user) {
    return <p className="billing-content-loading">Loading…</p>;
  }

  if (loadError && !user) {
    return <p className="billing-content-error">{loadError}</p>;
  }

  if (!user) {
    return null;
  }

  const activePro = !!(entitlement && entitlement.active && entitlement.plan_code !== "free");
  const busy = actionLoading !== null;

  return (
    <div className="billing-content">
      {loadError && (
        <p className="billing-content-error" role="alert">
          {loadError}
        </p>
      )}

      {activePro ? (
        <BillingActivePlanView
          entitlement={entitlement!}
          onPortal={handlePortal}
          busy={busy}
        />
      ) : (
        <BillingUpgradeView
          billing={billing}
          onBillingChange={setBilling}
          onSubscribe={handleCheckout}
          busy={busy}
        />
      )}

      {actionError && (
        <p className="billing-content-action-error" role="alert">
          {actionError}
        </p>
      )}
    </div>
  );
}
