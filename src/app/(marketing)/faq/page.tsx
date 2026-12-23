import type { Metadata } from "next"
import Link from "next/link"
import { ChevronDown } from "lucide-react"

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Find out what’s free, how to use your own domain, what you can publish and how to keep your email private.",
}

const questions = [
  {
    id: "free",
    question: "Is GetPersonalBrand really free?",
    answer: (
      <>
        Yes. You can build, publish and update your site for free. You get hosting and a GetPersonalBrand
        address. <Link href="/pricing">See everything that’s included</Link>.
      </>
    ),
  },
  {
    id: "plans",
    question: "Will it stay free? Is a paid plan coming?",
    answer: (
      <>
        There’s no paid plan today. Our <Link href="/terms">terms</Link> say the core service
        is currently free. They don’t guarantee future pricing.
      </>
    ),
  },
  {
    id: "domains",
    question: "Do I need to buy a domain? Is a custom domain free?",
    answer: (
      <>
        You don’t need to buy one. Publish on your free GetPersonalBrand address first. If you already own a domain,
        you can connect it in Settings at no extra charge. You pay your domain registrar for
        registration and renewals. <Link href="/names">Find an available name</Link>.
      </>
    ),
  },
  {
    id: "overview",
    question: "What is GetPersonalBrand and who is it for?",
    answer: "It’s a one-page website builder for anyone who wants one link to share. Freelancers can show recent projects, creators can collect their links, and job seekers can introduce themselves and share work samples.",
  },
  {
    id: "blocks",
    question: "What can I put on my site?",
    answer: "Start with a photo and short bio in Hero. Use About for your story, Links for buttons and social profiles, Portfolio for projects, and Contact for a form or calendar link. Add a Divider between sections and drag the blocks into any order.",
  },
  {
    id: "media",
    question: "Can I add a blog, a video or a store?",
    answer: "The builder doesn’t have blog posts, embedded video or a shopping cart today. Use a Links block to send visitors to a blog, video or shop you host elsewhere.",
  },
  {
    id: "badge",
    question: "Can I remove the “Made with GetPersonalBrand” badge?",
    answer: "Every published site has a small “Made with GetPersonalBrand” link in the footer. There’s currently no setting to remove it.",
  },
  {
    id: "email",
    question: "Is my email address public?",
    answer: "No. The contact form sends messages to your inbox without showing your sign-in email. To keep it private, turn on “Show contact form” and leave the email field in the Contact block blank. Adding an “Email Me” link makes that address public.",
  },
  {
    id: "account",
    question: "Can I export my site or delete my site and account?",
    answer: (
      <>
        You can’t currently export your site or delete your account in Settings. To take your
        site offline, choose Unpublish in the editor. You keep your draft and your account.
        Our <Link href="/privacy">privacy policy</Link> explains requests to export or delete personal data.
      </>
    ),
  },
  {
    id: "help",
    question: "How do I get help?",
    answer: (
      <>
        If you can’t sign in, <Link href="/forgot-password">reset your password</Link>.
        To flag spam, impersonation or abuse, <Link href="/report">report a page</Link>.
      </>
    ),
  },
]

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-14 text-[#173f35] sm:px-8 sm:py-20">
      <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
        Frequently asked questions
      </h1>
      <div className="mt-10 divide-y divide-[#173f35]/15 border-y border-[#173f35]/15">
        {questions.map(({ id, question, answer }) => (
          <details key={id} id={id} open={id === "free"} className="group scroll-mt-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="size-5 shrink-0 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="max-w-2xl pb-6 leading-7 text-[#425e54] [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </main>
  )
}
