import Link from "next/link"
import { Mail, MapPin } from "lucide-react"

import { Logo } from "@/components/brand/logo"
import {
  InstagramLogo,
  LinkedinLogo,
  XLogo,
  YoutubeLogo,
} from "@/components/brand/social-icons"

const marketplaceLinks = [
  { href: "/explore", label: "Explore Products" },
  { href: "/#categories", label: "Browse Categories" },
  { href: "/#featured", label: "Featured Products" },
  { href: "/#trending", label: "Trending Products" },
]

const creatorLinks = [
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/become-a-seller#how-selling-works", label: "How Selling Works" },
  { href: "/login", label: "Creator Log in" },
  { href: "/register", label: "Create Account" },
]

const companyLinks = [
  { href: "/about", label: "About PixelMart" },
  { href: "/contact", label: "Contact Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
]

const socialLinks = [
  { href: "https://x.com", label: "PixelMart on X", icon: XLogo },
  {
    href: "https://www.instagram.com",
    label: "PixelMart on Instagram",
    icon: InstagramLogo,
  },
  {
    href: "https://www.linkedin.com",
    label: "PixelMart on LinkedIn",
    icon: LinkedinLogo,
  },
  {
    href: "https://www.youtube.com",
    label: "PixelMart on YouTube",
    icon: YoutubeLogo,
  },
]

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 lg:px-10 lg:pt-20">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.35fr_0.75fr_0.85fr_0.95fr] lg:gap-12">
          <div className="sm:col-span-3 lg:col-span-1">
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/60">
              A digital marketplace for independent creators and the people who
              build with their work. Discover thoughtfully made assets, pay
              securely in BDT, and download instantly.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-white/60">
              <a
                href="mailto:hello@pixelmart.com"
                className="flex items-center gap-2.5 transition-colors hover:text-white"
              >
                <Mail className="size-4 text-brand" aria-hidden="true" />
                hello@pixelmart.com
              </a>
              <p className="flex items-center gap-2.5">
                <MapPin className="size-4 text-brand" aria-hidden="true" />
                Dhaka, Bangladesh
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand hover:text-ink"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>

          <FooterLinkColumn title="Marketplace" links={marketplaceLinks} />
          <FooterLinkColumn title="For Creators" links={creatorLinks} />
          <FooterLinkColumn title="Company" links={companyLinks} />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PixelMart. All rights reserved.</p>
          <p>Secure BDT payments verified through SSLCOMMERZ.</p>
        </div>
      </div>
    </footer>
  )
}

interface FooterLinkColumnProps {
  title: string
  links: { href: string; label: string }[]
}

function FooterLinkColumn({ title, links }: FooterLinkColumnProps) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white/90">
        {title}
      </h2>
      <ul className="mt-5 space-y-3 text-sm text-white/60">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
