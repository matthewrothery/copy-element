import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { BillingContent } from "@/components/BillingContent";

import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
  title: "Billing",
  description: "Manage your Element Armory billing and subscription.",
  path: "/billing",
});

export default function BillingPage(): React.ReactElement {
  return (
    <>
      <Header />
      <main id="main">
        <PageHero title="Billing" />
        <Section narrow>
          <BillingContent />
          <p className="utility-back">
            <Link href="/account" className="text-link">
              Back to account
            </Link>
          </p>
        </Section>
      </main>
      <Footer />
    </>
  );
}
