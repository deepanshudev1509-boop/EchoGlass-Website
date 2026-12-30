import { useEffect } from 'react';
import { AppLink, setPageMeta } from '../lib/router';

function LegalLayout({
  title,
  updated,
  description,
  children,
}: {
  title: string;
  updated: string;
  description: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    setPageMeta({ title: `${title} — EchoGlass`, description });
  }, [title, description]);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-sm text-slate-400">Last updated: {updated}</p>
      <div className="mt-10 space-y-8 border-t border-blue-200/10 pt-8 text-[15px] leading-relaxed text-slate-300">
        {children}
      </div>
    </main>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 2026"
      description="How EchoGlass handles user data, local device preferences, and website requests."
    >
      <section>
        <h2 className="font-display text-xl font-semibold text-white">1. Overview</h2>
        <p className="mt-3">
          EchoGlass is built to keep listening simple and private. This Privacy Policy
          explains what information is collected when you visit the EchoGlass website or
          download and use the EchoGlass Android application.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">2. Information We Do Not Collect</h2>
        <p className="mt-3">
          The EchoGlass website does not require account registration, does not run
          third-party advertising trackers, and does not sell personal data. When you
          customize your app icon using a photo from your device gallery, that photo is
          processed locally on your phone to create the launcher shortcut and is not
          uploaded to EchoGlass servers.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">3. Local Storage &amp; Preferences</h2>
        <p className="mt-3">
          The website uses your browser&apos;s local storage solely for functional settings
          requested by the administrator, such as keeping an admin credential local to
          the browser. Public visitors browsing music articles or downloading the APK do
          not have personal profiles stored.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">4. Third-Party Services</h2>
        <p className="mt-3">
          App releases, version history, and gallery screenshots are fetched directly
          from GitHub (repository deepanshudev1509-boop/EchoGlass1). When your browser
          loads release metadata, downloads an APK file, or streams radio content
          inside the app, those services receive standard network request data such as
          your IP address and user agent under their own privacy policies.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">5. Children&apos;s Privacy</h2>
        <p className="mt-3">
          EchoGlass does not knowingly collect personal information from children under
          13 years of age. If you believe any personal information was sent through a
          support message, please reach out so we can promptly remove it.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">6. Contact</h2>
        <p className="mt-3">
          For privacy questions, please visit our{' '}
          <AppLink
            href="/contact"
            className="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
          >
            Contact page
          </AppLink>{' '}
          or email{' '}
          <a
            href="mailto:deepanshudev1509@gmail.com"
            className="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
          >
            deepanshudev1509@gmail.com
          </a>
          .
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="December 2026"
      description="Terms and conditions for using the EchoGlass website and Android music application."
    >
      <section>
        <h2 className="font-display text-xl font-semibold text-white">1. Acceptance of Terms</h2>
        <p className="mt-3">
          By accessing this website or downloading the EchoGlass APK, you agree to
          comply with these Terms of Service and applicable local laws. If you do not
          agree with these terms, please refrain from using the website or app.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">2. License &amp; Permitted Use</h2>
        <p className="mt-3">
          EchoGlass grants you a personal, non-exclusive, revocable license to install
          and use the official Android APK for personal listening and interface
          customization. You may not redistribute modified versions claiming to be
          official EchoGlass builds or use the app to disrupt third-party streaming services.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">3. External Content &amp; Radio Streams</h2>
        <p className="mt-3">
          EchoGlass provides access to music streams, radio stations, and metadata
          sourced from public or third-party endpoints. Availability, sound quality, and
          regional licensing of third-party streams may change at any time without
          notice. EchoGlass does not claim ownership over third-party audio works.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">4. Updates &amp; Modifications</h2>
        <p className="mt-3">
          App builds are published periodically through GitHub Releases. We reserve the
          right to update features, icon presets, interface styling, or these terms as
          the app evolves. Continued use after updates constitutes acceptance of the
          revised terms.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">5. Disclaimer of Warranties</h2>
        <p className="mt-3">
          The EchoGlass app and website are provided on an &ldquo;as is&rdquo; and
          &ldquo;as available&rdquo; basis without warranties of any kind, express or
          implied, including uninterrupted availability or compatibility with every
          Android device model.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">6. Contact</h2>
        <p className="mt-3">
          Questions about these terms can be directed to{' '}
          <a
            href="mailto:deepanshudev1509@gmail.com"
            className="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
          >
            deepanshudev1509@gmail.com
          </a>
          .
        </p>
      </section>
    </LegalLayout>
  );
}

export function DmcaPage() {
  return (
    <LegalLayout
      title="DMCA & Copyright Policy"
      updated="December 2026"
      description="Copyright notice and DMCA takedown instructions for EchoGlass."
    >
      <section>
        <h2 className="font-display text-xl font-semibold text-white">1. Respect for Intellectual Property</h2>
        <p className="mt-3">
          EchoGlass respects the copyrights of artists, producers, labels, and
          broadcasters across Phonk, Haryanvi, Hindi, Punjabi, and global music
          communities. We respond promptly to valid copyright infringement notices
          submitted under the Digital Millennium Copyright Act (DMCA) and equivalent
          applicable laws.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">2. How to Submit a Takedown Notice</h2>
        <p className="mt-3">
          If you are a copyright owner or authorized agent and believe that any link,
          stream reference, screenshot, or editorial content on EchoGlass infringes your
          rights, please send a written notice including:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
          <li>Your full name, role, and contact email address.</li>
          <li>Identification of the copyrighted work claimed to be infringed.</li>
          <li>The exact URL, track title, or radio stream location within EchoGlass.</li>
          <li>
            A good-faith statement that the disputed use is not authorized by the
            copyright owner, its agent, or the law.
          </li>
          <li>
            A statement under penalty of perjury that the notice is accurate and that you
            are authorized to act on behalf of the owner.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">3. Review &amp; Removal Process</h2>
        <p className="mt-3">
          Once a complete notice is received, we review the request and remove or
          disable access to the identified material within 3 to 5 business days. Please
          send notices to our designated contact email below with &ldquo;DMCA
          Notice&rdquo; in the subject line.
        </p>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold text-white">4. Designated Contact</h2>
        <p className="mt-3">
          Email:{' '}
          <a
            href="mailto:deepanshudev1509@gmail.com?subject=DMCA%20Notice%20-%20EchoGlass"
            className="text-blue-300 underline decoration-blue-400/40 underline-offset-4 hover:text-blue-200"
          >
            deepanshudev1509@gmail.com
          </a>
        </p>
      </section>
    </LegalLayout>
  );
}
