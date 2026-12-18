import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { AccountContent } from "@/components/AccountContent";

export const dynamic = "force-static";

import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
  title: "Account",
  description: "Manage your Element Armory account and linked installs.",
  path: "/account",
});

export default function AccountPage(): React.ReactElement {
  return (
    <>
      <Header />
      <main id="main">
        <PageHero title="Account" />
        <Section narrow>
          <AccountContent />
        </Section>
      </main>
      <Footer />
    </>
  );
}
