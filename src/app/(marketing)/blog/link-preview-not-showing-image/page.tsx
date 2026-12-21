import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"

const title = "Your link preview has no image: how to fix it on iMessage, LinkedIn, Slack and WhatsApp"
const description = "Link preview not showing an image? Fix Open Graph tags, image issues, crawler access and cached previews on iMessage, LinkedIn, Slack and WhatsApp."

export const metadata: Metadata = {
  title,
  description,
  keywords: ["link preview not showing image", "Open Graph image", "og:image", "link preview"],
  alternates: { canonical: "/blog/link-preview-not-showing-image" },
  openGraph: {
    type: "article",
    siteName: "GetPersonalBrand",
    title,
    description,
    url: "/blog/link-preview-not-showing-image",
    publishedTime: "2026-12-16T00:00:00.000Z",
    modifiedTime: "2026-12-21T00:00:00.000Z",
    authors: ["GetPersonalBrand"],
    images: [
      {
        url: "/share-card.png",
        width: 1200,
        height: 630,
        alt: "GetPersonalBrand. One site. All of you.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/share-card.png"],
  },
}

function Section({ id, title: heading, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-b border-[#173f35]/10 pb-10 last:border-0 last:pb-0">
      <h2 className="mb-5 text-2xl font-extrabold tracking-[-0.03em] text-[#173f35] sm:text-3xl">{heading}</h2>
      <div className="space-y-5 text-[15px] leading-7 text-[#435d53] sm:text-base sm:leading-8">{children}</div>
    </section>
  )
}

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="font-semibold text-[#365f50] underline decoration-[#9fcb52] decoration-2 underline-offset-4">
      {children}
    </a>
  )
}

function Cause({ title: heading, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#173f35]/10 bg-white p-5 sm:p-6">
      <h3 className="mb-3 text-lg font-extrabold tracking-[-0.02em] text-[#173f35]">{heading}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

export default function LinkPreviewGuidePage() {
  return (
    <main>
      <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
          <Link href="/blog" className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] hover:text-[#173f35]">
            GetPersonalBrand blog
          </Link>
          <h1 className="mt-6 text-4xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[#527263] sm:text-lg">
            A missing preview image usually comes down to five things: the tags, the image, crawler access, a stale cache, or an app setting. Here is how to find the broken link in that chain.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#527263]">
            <time dateTime="2026-12-16">December 16, 2026</time>
            <span aria-hidden="true">/</span>
            <span>9 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-12 rounded-[24px] border border-[#9fcb52]/40 bg-[#f0f7df] p-6 sm:p-8">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-[#173f35]">The 60-second check</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] leading-7 text-[#435d53] marker:font-bold marker:text-[#527263] sm:text-base">
            <li>Open the exact URL in a private browser window. Make sure it loads without a login.</li>
            <li>View the page&apos;s initial HTML source and look for <code>og:title</code>, <code>og:description</code>, and <code>og:image</code>.</li>
            <li>Open the <code>og:image</code> URL by itself. It should load over HTTPS without a login.</li>
            <li>Use the refresh steps below, then share the URL in a new post or message.</li>
          </ol>
          <p className="mt-5 text-sm leading-6 text-[#435d53]">
            If every link has lost its preview in one app, check that app&apos;s settings first. If only your site fails, start with its tags and image.
          </p>
        </div>

        <div className="space-y-12">
          <Section id="how-previews-work" title="How a link preview gets its image">
            <p>
              A link preview is not a screenshot taken by your phone. The app requests your page, reads small pieces of metadata in the HTML, and builds a card. The most common metadata format is <SourceLink href="https://ogp.me/">Open Graph</SourceLink>.
            </p>
            <ul className="list-disc space-y-2 pl-5 marker:text-[#6b8f3d]">
              <li><strong className="font-semibold text-[#173f35]"><code>og:title</code>:</strong> the headline on the card.</li>
              <li><strong className="font-semibold text-[#173f35]"><code>og:description</code>:</strong> a short explanation of the page.</li>
              <li><strong className="font-semibold text-[#173f35]"><code>og:image</code>:</strong> the URL of the image to display.</li>
              <li><strong className="font-semibold text-[#173f35]"><code>og:url</code>:</strong> the canonical address of the page.</li>
            </ul>
            <p>The whole chain looks like this:</p>
            <div className="rounded-2xl bg-[#173f35] p-5 text-sm leading-7 text-[#e9f3e8] sm:p-6">
              Your page tags → the app&apos;s crawler → the app&apos;s cached card → the preview in a post or message
            </div>
            <p>
              That chain explains why fixing the page does not always fix an old message immediately. Each app can keep its own cached copy. It also explains why a preview can work in LinkedIn but fail in iMessage: each crawler has different rules and limits.
            </p>
            <p>A solid starting point in your page&apos;s <code>&lt;head&gt;</code> is:</p>
            <pre className="overflow-x-auto rounded-2xl bg-[#102f28] p-5 text-[13px] leading-6 text-[#e9f3e8]"><code>{`<meta property="og:title" content="Your page title" />
<meta property="og:description" content="A clear summary of your page." />
<meta property="og:url" content="https://example.com/your-page" />
<meta property="og:type" content="website" />
<meta property="og:image" content="https://example.com/share-image.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Description of the share image" />`}</code></pre>
            <p>
              Use the real, absolute image URL, not a relative path such as <code>/share-image.jpg</code>. Put the tags in the HTML returned by your server. <SourceLink href="https://developer.apple.com/library/archive/technotes/tn2444/_index.html">Apple&apos;s Messages guidance</SourceLink> specifically says its preview machinery does not run JavaScript or follow HTML meta redirects.
            </p>
          </Section>

          <Section id="common-causes" title="Five common causes, and how to fix each one">
            <Cause title="1. The page has no og:image tag">
              <p>
                A hero image or featured image on the visible page is not enough. The crawler needs a pointer to that image in the HTML. Check the initial page source, not only the elements panel after JavaScript has run.
              </p>
              <p>
                Add the Open Graph tags through your site builder&apos;s social-sharing or SEO settings. If you control the code, add them to the page&apos;s <code>&lt;head&gt;</code>. Give each important page its own title, description, and share image.
              </p>
            </Cause>

            <Cause title="2. The image is too small, cropped, or the wrong shape">
              <p>
                A square logo may be valid but still produce a tiny thumbnail or an awkward crop. For a reliable landscape card, start with a <strong className="font-semibold text-[#173f35]">1200 × 630 pixel JPG or PNG</strong>. That is close to the 1.91:1 ratio many platforms expect.
              </p>
              <p>
                The exact limits differ. <SourceLink href="https://www.linkedin.com/help/linkedin/answer/a521928">LinkedIn&apos;s sharing requirements</SourceLink> call for at least 1200 × 627 pixels, a 1.91:1 ratio, and a file no larger than 5 MB. Apple recommends preview images at least 900 pixels wide and says images below 150 pixels wide may be ignored or treated as icons.
              </p>
              <p>
                Keep important text away from the edges, preview the crop at a small size, and use an absolute HTTPS URL. Open the image URL in a private window to confirm that it is publicly reachable.
              </p>
            </Cause>

            <Cause title="3. The app cannot crawl the page or image">
              <p>
                Your browser loading the page does not prove a crawler can. Login walls, bot-protection rules, firewalls, hotlink protection, expired certificates, and broken redirects can all stop the request. The image may also be protected even when the page is public.
              </p>
              <p>
                Test both URLs without your signed-in session. If you use a CDN or security plugin, inspect its bot and hotlink rules before allowing traffic indiscriminately. Fix the specific rule that blocks legitimate preview requests. Keep server-side redirects short and consistent, and avoid meta-refresh redirects for shared pages.
              </p>
              <p>
                Slack documents its crawler and image proxy on its <SourceLink href="https://api.slack.com/robots">Slack Robots</SourceLink> page. Its link-expanding robot reads Open Graph and X Card metadata, then fetches referenced media to validate it.
              </p>
            </Cause>

            <Cause title="4. The app saved an old or incomplete preview">
              <p>
                Caches make previews fast, but they also preserve mistakes. If someone shared the page before you added <code>og:image</code>, the app may keep showing that first result after the page is fixed.
              </p>
              <p>
                Correct the source first. Then use the app&apos;s official inspector where one exists, or send a new message after its cache window. Refreshing your browser, clearing your phone&apos;s browser cache, or adding random tags will not clear a social platform&apos;s server-side cache.
              </p>
            </Cause>

            <Cause title="5. A phone or app setting is suppressing previews">
              <p>
                If known-good websites also appear as plain URLs, check the sender&apos;s app. WhatsApp has a <strong className="font-semibold text-[#173f35]">Disable link previews</strong> privacy setting. Slack lets people turn off link previews or block previews for particular websites. A workspace administrator may also control some preview behavior.
              </p>
              <p>
                For iMessage, check the connection and try another known-good link in a new message. Apple&apos;s Low Quality Image Mode, now described in some support guides as low-quality photo previews, concerns photo attachments sent through Messages. It is not a substitute for fixing your website&apos;s Open Graph tags.
              </p>
            </Cause>
          </Section>

          <Section id="refresh-cache" title="How to refresh the preview in each app">
            <p>
              Use the exact URL you plan to share. After refreshing, create a new post or message. Do not expect an already published post or an old chat bubble to rewrite itself.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#173f35]/10 bg-white">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm leading-6">
                <caption className="px-5 py-4 text-left text-base font-extrabold text-[#173f35]">How to refresh a link preview by app</caption>
                <thead className="bg-[#eef2e7] text-[#173f35]">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-extrabold">App</th>
                    <th scope="col" className="px-5 py-3 font-extrabold">Refresh step</th>
                    <th scope="col" className="px-5 py-3 font-extrabold">What to know</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#173f35]/10 text-[#435d53]">
                  <tr>
                    <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">iMessage</th>
                    <td className="px-5 py-4">Fix the page, then send the URL in a new message.</td>
                    <td className="px-5 py-4">Apple provides no public cache-clearing tool. Try another device if an old result persists.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">LinkedIn</th>
                    <td className="px-5 py-4">Open <SourceLink href="https://www.linkedin.com/post-inspector/">LinkedIn Post Inspector</SourceLink>, enter the URL, and select Inspect.</td>
                    <td className="px-5 py-4">Check the result, then create a new post. Existing posts may keep their original card.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Slack</th>
                    <td className="px-5 py-4">Wait for Slack&apos;s cache window, then post the full HTTPS URL in a new message.</td>
                    <td className="px-5 py-4">Slack says responses are cached globally for around 30 minutes. Also check preview preferences.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">WhatsApp</th>
                    <td className="px-5 py-4">Fix the page, then send the URL in a new message.</td>
                    <td className="px-5 py-4">There is no public WhatsApp debugger. Check that Disable link previews is off.</td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-5 py-4 font-bold text-[#173f35]">Facebook</th>
                    <td className="px-5 py-4">Open <SourceLink href="https://developers.facebook.com/tools/debug/">Meta&apos;s Sharing Debugger</SourceLink>, inspect the URL, and select Scrape Again after fixing it.</td>
                    <td className="px-5 py-4">The debugger shows what Meta reads and requests a fresh scrape.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              A changed query string can make a URL look new, but treat that as a diagnostic trick, not the permanent fix. It leaves the original URL unchanged and can split your canonical links. Fix the metadata and use the platform&apos;s intended refresh path instead.
            </p>
          </Section>

          <Section id="still-broken" title="Still broken? Isolate the layer">
            <ol className="list-decimal space-y-4 pl-5 marker:font-bold marker:text-[#527263]">
              <li><strong className="font-semibold text-[#173f35]">Test a known-good public page in the same app.</strong> If that also fails, the problem is probably the app, device, connection, or settings.</li>
              <li><strong className="font-semibold text-[#173f35]">Test your URL in two different apps.</strong> If every app fails, recheck your HTML and image. If only one fails, focus on that app&apos;s crawler and cache.</li>
              <li><strong className="font-semibold text-[#173f35]">Compare the page and image responses.</strong> Both should be public, use valid HTTPS, and return the content you expect without requiring cookies or JavaScript.</li>
              <li><strong className="font-semibold text-[#173f35]">Read the debugger errors.</strong> A fresh scrape cannot repair missing tags, a blocked image, or old HTML still being served by your own CDN.</li>
            </ol>
          </Section>

          <Section id="gpb" title="The no-setup option: a preview-ready GetPersonalBrand site">
            <p>
              You should not have to debug metadata every time you share who you are and what you do. Published GetPersonalBrand profiles generate a per-profile share image, title, and description automatically. Your public page includes the Open Graph metadata crawlers need, with no separate share-card setup.
            </p>
            <p>
              Check your current site with the steps above, or <Link href="/" className="font-semibold text-[#365f50] underline decoration-[#9fcb52] decoration-2 underline-offset-4">visit GetPersonalBrand</Link> to build a personal site that brings your links, story, and selected work together and comes preview-ready when you publish.
            </p>
            <div className="rounded-[24px] bg-[#173f35] p-6 text-white sm:p-8">
              <h3 className="text-xl font-extrabold tracking-[-0.02em]">Your work deserves more than a bare URL.</h3>
              <p className="mt-3 text-sm leading-6 text-white/75">Create one polished personal website for your links, story, and best work.</p>
              <Link href="/register" className="mt-5 inline-flex rounded-full bg-[#d8ff8d] px-5 py-2.5 text-sm font-extrabold text-[#173f35] transition hover:bg-white">
                Build your preview-ready site
              </Link>
            </div>
          </Section>

          <Section id="sources" title="Official references">
            <ul className="list-disc space-y-3 pl-5 marker:text-[#6b8f3d]">
              <li><SourceLink href="https://ogp.me/">The Open Graph protocol</SourceLink>: required metadata and image properties.</li>
              <li><SourceLink href="https://developer.apple.com/library/archive/technotes/tn2444/_index.html">Apple Technical Note TN2444</SourceLink>: Messages metadata, image guidance, JavaScript behavior, and limits. The current <SourceLink href="https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages">TN3156 guide</SourceLink> covers rich Messages previews.</li>
              <li><SourceLink href="https://www.linkedin.com/help/linkedin/answer/a521928">LinkedIn: Make your website shareable</SourceLink>, <SourceLink href="https://www.linkedin.com/post-inspector/">Post Inspector</SourceLink>, and <SourceLink href="https://www.linkedin.com/help/linkedin/answer/a6233775">LinkedIn&apos;s URL refresh instructions</SourceLink>.</li>
              <li><SourceLink href="https://api.slack.com/robots">Slack Robots</SourceLink> and <SourceLink href="https://slack.com/help/articles/204399343-Share-links-and-set-preview-preferences">Slack preview preferences</SourceLink>.</li>
              <li><SourceLink href="https://faq.whatsapp.com/445453537819972/">WhatsApp: How to disable link previews</SourceLink>.</li>
              <li><SourceLink href="https://developers.facebook.com/tools/debug/">Meta Sharing Debugger</SourceLink>.</li>
            </ul>
            <p className="text-sm text-[#527263]">Tool names and platform guidance verified December 21, 2026. Apps can change preview behavior and limits over time.</p>
          </Section>
        </div>
      </article>
    </main>
  )
}
