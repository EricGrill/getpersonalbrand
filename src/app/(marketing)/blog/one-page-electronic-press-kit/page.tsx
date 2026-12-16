import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"

const articlePath = "/blog/one-page-electronic-press-kit"
const articleUrl = `https://getpersonalbrand.com${articlePath}`
const title = "How to make a one-page electronic press kit for your music"
const description =
  "Build a free one-page electronic press kit with your bio, best track, live video, press photos, shows, and booking details, plus a PDF for applications."

export const metadata: Metadata = {
  title: { absolute: "How to Make a One-Page Electronic Press Kit (EPK)" },
  description,
  keywords: [
    "electronic press kit",
    "one-page EPK",
    "musician EPK",
    "band press kit",
    "what to put in an EPK",
  ],
  alternates: { canonical: articlePath },
  openGraph: {
    type: "article",
    url: articleUrl,
    title,
    description,
    publishedTime: "2026-12-16T00:00:00.000Z",
    modifiedTime: "2026-12-16T00:00:00.000Z",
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
    title: "How to Make a One-Page Electronic Press Kit (EPK)",
    description,
    images: ["/share-card.png"],
  },
}

const essentials = [
  {
    title: "A short, specific bio",
    text: "Say who you are, what you sound like, where you are based, and what you are doing now. Give a booker enough context to describe you without rewriting your life story.",
  },
  {
    title: "One best track",
    text: "Choose the song that represents your current sound, not an arbitrary playlist. Link directly to it on Spotify, Bandcamp, or the service where it sounds best.",
  },
  {
    title: "A live video",
    text: "Use a clear, recent performance that shows what a booker can expect on stage. Label the event and date, then link to the full video on YouTube, Vimeo, or your video host.",
  },
  {
    title: "Upcoming shows",
    text: "List the date, city, venue, and ticket link. Remove past dates promptly so your page never looks abandoned.",
  },
  {
    title: "A booking contact",
    text: "Make the booking email easy to find and say who handles inquiries. If you use a contact form, keep the email visible too as a reliable alternative.",
  },
]

const pageBlocks = [
  {
    title: "Hero: identify yourself in five seconds",
    tasks: [
      "Use your artist or band name, a short description of your sound, and your home city or region.",
      "Choose one current press photo that still looks like you and your live setup.",
      "Make the primary action clear: Listen to the latest single or Booking inquiries.",
    ],
  },
  {
    title: "About: offer a short bio and a long bio",
    tasks: [
      "Keep the short version around 50 to 75 words for quick scanning and copying.",
      "Add a second version around 150 to 250 words with your story, notable work, and current release.",
      "Lead with concrete details. Replace broad claims such as a unique sound with your genre, influences, instrumentation, or what happens at your shows.",
    ],
  },
  {
    title: "Links: connect the music and video you already host",
    tasks: [
      "Link your best track on Spotify or Bandcamp and your live video on its existing host.",
      "Add only the social profiles you maintain, plus ticket links for upcoming shows.",
      "Use descriptive labels such as Listen to the latest single and Watch the full live set instead of Click here.",
    ],
  },
  {
    title: "Portfolio: show proof and press assets",
    tasks: [
      "Add two or three short press quotes with the publication and date. Link to the original review when it is available.",
      "Include a small selection of current press photos with photographer credits.",
      "Add a clearly labeled link to a public folder containing the high-resolution photo downloads.",
    ],
  },
  {
    title: "Contact: make the next step obvious",
    tasks: [
      "Title the block Booking and press rather than a vague Get in touch.",
      "Add your booking email and, if useful, a contact form. Include separate management or press contacts only when they are real and current.",
      "Keep your city or region nearby so a booker can quickly understand travel logistics.",
    ],
  },
]

const updateItems = [
  "Replace the featured track and hero image when you have a stronger current choice.",
  "Refresh both bio lengths with the new release, tour, or relevant milestone.",
  "Add new dates and remove every past show.",
  "Swap in recent live footage and add useful press quotes.",
  "Check photographer credits, booking details, and every external link.",
  "Export a fresh PDF so the upload version matches the public page.",
]

function ArticleSection({ id, title: sectionTitle, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-[#173f35]/10 py-12 sm:py-16" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-3xl font-extrabold leading-tight tracking-[-0.04em] text-[#173f35] sm:text-4xl">
        {sectionTitle}
      </h2>
      <div className="mt-6 space-y-5 text-[17px] leading-8 text-[#435d53]">{children}</div>
    </section>
  )
}

export default function ElectronicPressKitPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: "2026-12-16",
    dateModified: "2026-12-16",
    mainEntityOfPage: articleUrl,
    author: { "@type": "Organization", name: "GetPersonalBrand" },
    publisher: { "@type": "Organization", name: "GetPersonalBrand" },
    image: "https://getpersonalbrand.com/share-card.png",
  }

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="border-b border-[#173f35]/10 bg-[#eef2e7]">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
          <Link
            href="/"
            className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#527263] transition hover:text-[#173f35]"
          >
            GetPersonalBrand guides
          </Link>
          <h1 className="mt-6 max-w-4xl text-[42px] font-extrabold leading-[1.03] tracking-[-0.055em] text-[#173f35] sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#527263] sm:text-xl">
            A practical EPK checklist for independent musicians who need one professional link for bookers and press, without building a large band website.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#62766d]">
            <span>Published December 16, 2026</span>
            <span>8 min read</span>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="py-12 sm:py-16" aria-labelledby="quick-answer">
          <div className="rounded-[28px] bg-[#173f35] p-6 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#d8ff8d]">The short answer</p>
            <h2 id="quick-answer" className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">
              An electronic press kit is your music, story, proof, and booking details on one easy-to-scan page.
            </h2>
            <p className="mt-5 text-base leading-7 text-white/75">
              Host it at a stable public URL. Start with a short bio, your best current track, one live video, upcoming shows, press photos, and a booking contact. Keep a matching one-page PDF for festival and grant applications that require a file upload.
            </p>
            <p className="mt-5 text-base leading-7 text-white/75">
              You do not need a special EPK builder or a large website. You need a current page that helps a busy person listen, assess your live act, and contact you without searching through old posts.
            </p>
          </div>
        </section>

        <ArticleSection id="essentials" title="What bookers and press check first">
          <p>
            A booker wants to know whether your music fits the room and whether you can deliver a convincing live set. A writer wants accurate background, usable images, and a clear current story. Put the answers near the top instead of making either person hunt for them.
          </p>
          <ol className="mt-8 list-none space-y-5 pl-0">
            {essentials.map((item, index) => (
              <li key={item.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#d8ff8d] text-sm font-black text-[#173f35]">
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{item.title}</h3>
                </div>
                <p className="mt-4 text-base leading-7 text-[#435d53]">{item.text}</p>
              </li>
            ))}
          </ol>
          <p>
            Press quotes and full-resolution photos matter too, but they support the first five answers rather than replacing them. A page full of accolades with no obvious song or contact still creates work for the recipient.
          </p>
        </ArticleSection>

        <ArticleSection id="build-page" title="Build the one-page EPK, block by block">
          <p>
            On GetPersonalBrand, you can arrange the page with five existing block types. The order below follows the way a first-time visitor evaluates an unfamiliar act.
          </p>
          <div className="mt-8 space-y-5">
            {pageBlocks.map((block) => (
              <section key={block.title} className="rounded-3xl border border-[#173f35]/10 bg-white p-6 sm:p-7">
                <h3 className="text-xl font-extrabold leading-7 tracking-[-0.03em] text-[#173f35]">{block.title}</h3>
                <ul className="mt-5 space-y-3 border-t border-[#173f35]/10 pt-5">
                  {block.tasks.map((task) => (
                    <li key={task} className="flex gap-3 text-base leading-7 text-[#435d53]">
                      <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <aside className="rounded-2xl border border-[#173f35]/10 bg-[#eef2e7] p-5 text-sm leading-6 text-[#527263]">
            <strong className="font-extrabold text-[#173f35]">A note about players:</strong> GetPersonalBrand does not currently have an audio or video embed block. Do not imply that a visitor can play media without leaving your EPK. Add direct Spotify and Bandcamp links for music and a direct link to your live video instead. For upcoming shows, use an additional About block for the date list and Links items for tickets.
          </aside>
        </ArticleSection>

        <ArticleSection id="press-photos" title="Prepare press photos people can actually use">
          <p>
            A small social profile image is not enough for a festival program or article. Ask your photographer for the original high-resolution files and confirm that promotional use is allowed. A useful small set usually includes a landscape photo, a portrait photo, and a live shot.
          </p>
          <ul className="list-disc space-y-3 pl-6 marker:text-[#55732f]">
            <li>Use current images with clear faces and no text overlays or watermarks.</li>
            <li>Name files consistently, for example ArtistName-live-PhotographerName.jpg.</li>
            <li>Put the photographer credit beside each preview and in a credits file with the downloads.</li>
            <li>Include any usage restrictions or credit format the photographer requires.</li>
          </ul>
          <p>
            Use Portfolio items for a few previews on your GPB page. Then add a Links item labeled Download hi-res press photos that opens a public folder containing the original files. Check the folder in a logged-out browser so a journalist does not hit a sign-in wall or need to request access.
          </p>
        </ArticleSection>

        <ArticleSection id="pdf" title="Keep a one-page PDF for upload forms">
          <p>
            Your public page is the best link for email and social bios, but some festival, grant, and radio forms ask for a document. Keep a matching one-page PDF ready instead of trying to squeeze an application-specific file together at the deadline.
          </p>
          <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-[#55732f]">
            <li>Include your artist name, short bio, current photo, best track, live video, selected press quote, upcoming highlights, and booking contact.</li>
            <li>Use real clickable links for music, video, and your public EPK. Test every link in the exported PDF, not just in the editing file.</li>
            <li>Keep the design legible on a laptop and a phone. One page is a constraint, so remove weaker material rather than shrinking everything.</li>
            <li>Use a clear filename such as ArtistName-EPK-2026.pdf and include the photo credit near the image.</li>
          </ol>
          <p>
            Store the PDF somewhere you can attach it to an application immediately. If you also want visitors to download it, host the file at a stable public URL and add a Download EPK PDF item to your Links block. Keep that file synchronized with the web page.
          </p>
        </ArticleSection>

        <ArticleSection id="update" title="Update it after every release or tour">
          <p>
            An EPK is a current press asset, not a page you make once. Use each release and each finished tour as a reminder to review both versions together.
          </p>
          <ul className="mt-6 space-y-3 rounded-3xl bg-[#eef2e7] p-6 sm:p-8">
            {updateItems.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-[#435d53]">
                <Check className="mt-1.5 size-4 shrink-0 text-[#6b8f3d]" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p>
            Before you send the link, open the page on your phone and in a logged-out browser. Play the track and video through their hosts, download a photo, test the booking email and form, and confirm that no past show is still listed. The whole package should work for someone who has never heard of you and has only a few minutes to decide whether to learn more.
          </p>
        </ArticleSection>
      </article>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-5xl rounded-[30px] bg-[#d8ff8d] px-6 py-12 text-center sm:px-10 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-[-0.045em] text-[#173f35] sm:text-5xl">Give your music one professional home base.</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-[#496238]">
            Build a free one-page EPK with your bio, music links, live video, press assets, and booking details on GetPersonalBrand.
          </p>
          <Link
            href="/register"
            className="group mt-7 inline-flex items-center justify-center gap-3 rounded-full bg-[#173f35] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#24594b]"
          >
            Make your free EPK site
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}
