"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/Button";
import { ChromeStoreCtaButton } from "@/components/ChromeStoreCtaButton";
import "./PricingCards.css";

type Plan = {
  name: string;
  description: string;
  price: string;
  period: string;
  subtext: string;
  featuresLabel: string;
  features: string[];
};

const FREE_PLAN: Plan = {
  name: "Free",
  description: "Try it out. No credit card required.",
  price: "0",
  period: "/month",
  subtext: "Always free.",
  featuresLabel: "Includes:",
  features: [
    "25 saved snippets (FIFO rotation)",
    "20 captures per month",
    "Basic AI prompt",
    "Cross-device sync",
  ],
};

const PRO_FEATURES: string[] = [
  "Unlimited snippets",
  "Unlimited captures",
  "Advanced AI prompt",
  "MCP server copy",
];

const PRO_MONTHLY: Plan = {
  name: "Pro",
  description: "Full access. Cancel anytime.",
  price: "19",
  period: "/month",
  subtext: "Billed monthly. Cancel anytime.",
  featuresLabel: "Everything in Free, plus:",
  features: PRO_FEATURES,
};

const PRO_YEARLY: Plan = {
  name: "Pro",
  description: "Full access. Best value.",
  price: "9",
  period: "/month",
  subtext: "Billed yearly ($108/yr). Save $120.",
  featuresLabel: "Everything in Free, plus:",
  features: PRO_FEATURES,
};

export type Billing = "monthly" | "yearly";

export function BillingToggle({
  value,
  onChange,
}: {
  value: Billing;
  onChange: (v: Billing) => void;
}): React.ReactElement {
  return (
    <div className="pricing-toggle" role="group" aria-label="Billing period">
      <button type="button" onClick={() => onChange("monthly")} aria-pressed={value === "monthly"}>
        Monthly
      </button>
      <button type="button" onClick={() => onChange("yearly")} aria-pressed={value === "yearly"}>
        Yearly <span>Save 50%</span>
      </button>
    </div>
  );
}

/** Pro details for a billing period, shared with the billing page. */
export function proPlan(billing: Billing): Plan {
  return billing === "yearly" ? PRO_YEARLY : PRO_MONTHLY;
}

export function PricingCard({
  plan,
  featured,
  action,
}: {
  plan: Plan;
  featured?: boolean;
  action: ReactNode;
}): React.ReactElement {
  return (
    <div className={featured ? "pricing-card pricing-card--featured" : "pricing-card"}>
      <div className="pricing-card__top">
        <h2>{plan.name}</h2>
        {featured && <span className="pricing-card__badge">Most Popular</span>}
      </div>
      <p>{plan.description}</p>
      <p className="pricing-card__price">
        <strong>${plan.price}</strong>
        {plan.period}
      </p>
      <p className="pricing-card__terms">{plan.subtext}</p>
      {action}
      <h3>{plan.featuresLabel}</h3>
      <ul>
        {plan.features.map((feature) => (
          <li key={feature}>
            <Check size={18} aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PricingCards(): React.ReactElement {
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <div className="pricing">
      <BillingToggle value={billing} onChange={setBilling} />
      <div className="pricing__cards">
        <PricingCard plan={FREE_PLAN} action={<ChromeStoreCtaButton variant="secondary" arrow={false} />} />
        <PricingCard plan={proPlan(billing)} featured action={<Button href="/sign-in">Get Pro</Button>} />
      </div>
    </div>
  );
}
