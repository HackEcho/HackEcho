import { LegalLayout } from '../components/LegalLayout';

export function Privacy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="August 8, 2026"
      sections={[
        {
          heading: 'Overview',
          body: (
            <>
              <p>
                HackEcho is a free, open-source, gamified code learning platform built by and for the
                Hack Club community. The Hack Foundation (Hack Club) fiscally sponsors the project.
                This policy explains what information we collect, why we collect it, and the choices
                you have.
              </p>
              <p>
                We collect as little as we need to run the platform, we never sell personal
                information, and we try to keep this policy plain and readable.
              </p>
            </>
          ),
        },
        {
          heading: 'Information you give us',
          body: (
            <>
              <p>When you create an account or use the platform, you provide:</p>
              <ul style={{ margin: '8px 0 0 18px', padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  Account details: a username, an email address, and a password (stored only as a
                  one-way hash). You can also sign in with Google, in which case we receive the
                  account information Google shares with us.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Profile details: an avatar, an avatar background, a short bio, and your choice of
                  whether to appear on the leaderboard.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Content: code you save on a level, messages you post in chat, and friend requests
                  you send.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'Information we collect as you use the platform',
          body: (
            <>
              <p>
                As you learn, we track your progress so it syncs across devices and drives the
                gamification features:
              </p>
              <ul style={{ margin: '8px 0 0 18px', padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  Learning activity: levels you solve, experience points (XP), badges, streaks, and
                  notifications you have read.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Session data: a secure login cookie called he_token, which keeps you signed in for
                  up to 30 days.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Technical details: standard web server logs and similar basic information needed to
                  keep the service running and safe.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'How your code runs',
          body: (
            <>
              <p>
                Your code never executes on our servers. When you press Run, JavaScript runs inside a
                sandboxed iframe in your browser, and Python runs inside a Pyodide Web Worker in your
                browser. Only code you explicitly save to a level is stored on the platform. Individual
                runs are not sent to our servers.
              </p>
            </>
          ),
        },
        {
          heading: 'How we use your information',
          body: (
            <>
              <ul style={{ margin: 0, padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  To run the platform: keep you signed in, save your progress, show your profile,
                  power the leaderboard, and connect you with friends and chat rooms.
                </li>
                <li style={{ marginBottom: 6 }}>
                  To keep the community safe: review reports, investigate misuse, moderate content,
                  and enforce our Terms of Service, including warnings and suspensions.
                </li>
                <li style={{ marginBottom: 6 }}>
                  To send email: service and moderation notices, plus newsletters only if you have
                  opted in to receive them.
                </li>
                <li style={{ marginBottom: 6 }}>
                  To build the platform: when an admin generates a level using our AI writing tool, a
                  text prompt including some level metadata is sent to Google's AI service. This tool
                  is not used during normal learning or play.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'What is public',
          body: (
            <>
              <p>
                Your username, avatar, XP, badges, and profile page are public, as is your position on
                the leaderboard unless you hide it. Messages you post in public chat rooms are visible
                to other users. We do not publish your email address or password.
              </p>
            </>
          ),
        },
        {
          heading: 'Sharing with third parties',
          body: (
            <>
              <p>We do not sell personal information. We share data only where it is needed to run the platform:</p>
              <ul style={{ margin: '8px 0 0 18px', padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  Google: for Google Sign-In and, for admins only, the AI level-writing tool.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Hosting and storage providers: the servers and database (including MongoDB Atlas)
                  that store platform data.
                </li>
                <li style={{ marginBottom: 6 }}>
                  The Hack Foundation (Hack Club): our fiscal sponsor, and Hack Club Bank, which
                  processes donations you make to support the project.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Authorities: if required by law, or when we believe it is necessary to protect the
                  safety or rights of users and the public.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'Cookies and local storage',
          body: (
            <>
              <p>
                We use a secure, HTTP-only cookie (he_token) to keep you signed in. Your browser also
                stores some progress locally between visits. Google may set its own cookies when you
                sign in with a Google account. You can clear cookies and local storage in your browser
                settings at any time; doing so may sign you out.
              </p>
            </>
          ),
        },
        {
          heading: 'Children',
          body: (
            <>
              <p>
                HackEcho is for people aged 13 and up. We do not knowingly collect personal information
                from children under 13. If you believe a child under 13 has created an account, contact
                us and we will remove it.
              </p>
            </>
          ),
        },
        {
          heading: 'Retention and deletion',
          body: (
            <>
              <p>
                We keep your account and its data while your account is active. You can delete content
                you have created, such as saved code or messages, from your account at any time. If you
                want your account and associated data removed, contact us and we will take reasonable
                steps to delete or de-identify it, while keeping only what we need for security, legal,
                or fraud-prevention purposes.
              </p>
            </>
          ),
        },
        {
          heading: 'Your choices',
          body: (
            <>
              <ul style={{ margin: 0, padding: 0, listStyle: 'disc' }}>
                <li style={{ marginBottom: 6 }}>
                  Account settings: edit your username, avatar, bio, and leaderboard visibility, or
                  turn off leaderboard visibility entirely.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Email: opt out of newsletters from your settings at any time.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Blocking: block specific users so they cannot message you.
                </li>
                <li style={{ marginBottom: 6 }}>
                  Access: ask us what personal information we hold about you, and we will tell you.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'Security',
          body: (
            <>
              <p>
                Passwords are stored only as one-way hashes, session cookies are HTTP-only, and user
                code runs in a sandbox in the browser. No system is perfectly secure, and we encourage
                you to use a strong, unique password and keep your sign-in details private.
              </p>
            </>
          ),
        },
        {
          heading: 'Changes to this policy',
          body: (
            <>
              <p>
                If we change this policy, we will update this page and the "Last updated" date above.
                Significant changes will be called out on the platform.
              </p>
            </>
          ),
        },
        {
          heading: 'Contact',
          body: (
            <>
              <p>
                Questions or requests about your data? Reach us through the Discord or GitHub links at
                the bottom of this page, or file an issue on the GitHub repository. We will get back to
                you.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
