import { LegalLayout } from '../components/LegalLayout';

export function Terms() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="August 8, 2026"
      sections={[
        {
          heading: 'Acceptance',
          body: (
            <p>
              By creating an account or using HackEcho, you agree to these Terms of Service. If you do
              not agree, please do not use the platform. These terms apply to everyone who uses
              HackEcho, whether or not they have an account.
            </p>
          ),
        },
        {
          heading: 'Eligibility',
          body: (
            <p>
              HackEcho is for people aged 13 and up. If you are under 18, you confirm that a parent or
              guardian has given you permission to use the platform. You agree to provide accurate
              information when you create an account and to keep it up to date.
            </p>
          ),
        },
        {
          heading: 'Your account',
          body: (
            <>
              <p>
                You are responsible for keeping your password and sign-in details private. Please do
                not share your account with others, and let us know if you believe your account has
                been compromised. You may have only one account, and it is yours alone.
              </p>
            </>
          ),
        },
        {
          heading: 'The service',
          body: (
            <>
              <p>
                HackEcho is a free, open-source gamified code learning platform. You can complete
                lessons and challenges in JavaScript and Python, earn XP, badges, and streaks, appear
                on the leaderboard, and connect with friends through chat rooms and direct messages.
              </p>
              <p>
                Your code runs entirely in your browser, in a sandboxed environment. It is not
                executed on our servers.
              </p>
            </>
          ),
        },
        {
          heading: 'Rules of conduct',
          body: (
            <>
              <p>Keep HackEcho friendly and safe for everyone. When you use the platform you agree not to:</p>
              <ul style={{ margin: '8px 0 0 18px', padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  Harass, threaten, or bully other users, or post hateful, discriminatory, or
                  abusive content.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Spam chat rooms, impersonate others, or attempt to trick or deceive other users.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Cheat: automate solving levels, tamper with tests or results, or exploit bugs to
                  gain XP, badges, or leaderboard position unfairly.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Attempt to break out of the code sandbox, access other users' data, or interfere
                  with the platform's systems.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Use the platform to run malware, mine cryptocurrency, or attack other systems or
                  people.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Post content that you do not have the right to post, or that violates the law.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'Your content',
          body: (
            <>
              <p>
                The code and messages you write are yours. By posting them on the platform, you give
                us a limited license to store, display, and share them so the service can work: for
                example, to show your saved code to you, or to display your messages to other users.
              </p>
              <p>
                We can moderate content and remove messages, profiles, or saved code that violate
                these terms or harm the community.
              </p>
            </>
          ),
        },
        {
          heading: 'Our content and license',
          body: (
            <>
              <p>
                The HackEcho platform is open source and released under the MIT License. Level content,
                artwork, and branding remain owned by HackEcho and its contributors, and are provided
                for you to learn with, not to redistribute.
              </p>
            </>
          ),
        },
        {
          heading: 'Third-party services',
          body: (
            <p>
              HackEcho uses a small number of third-party services: Google for sign-in and admin-level
              content generation, hosting and database providers, Hack Club Bank for processing
              donations, and the Hack Foundation (Hack Club) as fiscal sponsor. These services have
              their own terms and policies, which apply when you use them.
            </p>
          ),
        },
        {
          heading: 'Moderation and enforcement',
          body: (
            <>
              <p>
                We want HackEcho to stay welcoming. If you break these terms, we may take actions that
                include:
              </p>
              <ul style={{ margin: '8px 0 0 18px', padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>Removing or editing content you posted.</li>
                <li style={{ marginBottom: 6 }}>Sending you a warning.</li>
                <li style={{ marginBottom: 6 }}>Limiting access to certain features.</li>
                <li style={{ marginBottom: 6 }}>Suspending or permanently terminating your account.</li>
              </ul>
              <p>
                Serious or repeated violations, and attempts to harm the platform or other users, may
                lead to account termination without warning.
              </p>
            </>
          ),
        },
        {
          heading: 'No warranty',
          body: (
            <p>
              HackEcho is provided "as is" and "as available," without warranties of any kind, express
              or implied, including warranties of accuracy, availability, or fitness for a particular
              purpose. The platform is maintained by volunteers and open-source contributors, and
              things may break from time to time.
            </p>
          ),
        },
        {
          heading: 'Limitation of liability',
          body: (
            <p>
              To the fullest extent permitted by law, HackEcho and its contributors are not liable for
              indirect, incidental, or consequential damages, or for any loss of data, arising from
              your use of the platform. This includes problems caused by code you write or run in the
              sandbox.
            </p>
          ),
        },
        {
          heading: 'Indemnification',
          body: (
            <p>
              You agree to hold harmless HackEcho, the Hack Foundation (Hack Club), and their
              contributors from claims, damages, and costs arising from your use of the platform or
              your violation of these terms.
            </p>
          ),
        },
        {
          heading: 'Termination',
          body: (
            <p>
              You can stop using HackEcho at any time and delete your saved content. We can suspend or
              terminate access to the platform at any time for violations of these terms. Provisions
              that by their nature should survive termination, including the no-warranty, limitation
              of liability, and indemnification sections, remain in effect after termination.
            </p>
          ),
        },
        {
          heading: 'Changes to these terms',
          body: (
            <p>
              We may update these terms from time to time. When we do, we will update the "Last
              updated" date above and call out significant changes on the platform. Continued use of
              HackEcho after changes means you accept the updated terms.
            </p>
          ),
        },
        {
          heading: 'Governing law',
          body: (
            <p>
              These terms are governed by the laws of the United States, without regard to conflict of
              law principles. Disputes will be resolved in the courts of the United States.
            </p>
          ),
        },
        {
          heading: 'Contact',
          body: (
            <p>
              Questions about these terms? Reach us through the Discord or GitHub links at the bottom
              of this page, or file an issue on the GitHub repository.
            </p>
          ),
        },
      ]}
    />
  );
}
