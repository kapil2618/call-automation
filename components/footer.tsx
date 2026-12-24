"use client";

import { TextHoverEffect } from "@/components/velora/text-hover-effect";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { motion } from "framer-motion";
import { LinkedInLogoIcon, EnvelopeClosedIcon } from "@radix-ui/react-icons";

const Footer = () => {
  const year = new Date().getFullYear();

  const socialLinks = [
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/kapil-paudel-1a6a15446/", // Update this later
      icon: LinkedInLogoIcon,
    },
    {
      name: "Email",
      href: "mailto:kapilpaudel2618@gmail.com", // Your actual email
      icon: EnvelopeClosedIcon,
    },
  ];

  const footerLinks = [
    // { name: "Features", href: "#features" },
    { name: "Pricing", href: "#pricing" },
    
  ];

  return (
    <footer className="w-full overflow-hidden border-t bg-card/50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-8"
        >
          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3">
            <div className="space-y-3">
              <Link
                href="/"
                className="inline-block text-xl font-bold tracking-tight transition-opacity hover:opacity-80"
              >
                Synq
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                Simple missed-call backup for septic pumping and repair companies. We answer the calls you miss and book jobs straight onto your calendar.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Quick Links</h3>
              <div className="flex flex-col gap-2">
                {footerLinks.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Contact</h3>
              <div className="flex gap-2">
                {socialLinks.map((social) => (
                  <Button
                    key={social.name}
                    asChild
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full"
                  >
                    <Link
                      href={social.href}
                      target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      aria-label={social.name}
                    >
                      <social.icon className="h-4 w-4" />
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col items-center justify-between gap-2 text-center text-sm text-muted-foreground sm:flex-row sm:text-left">
            <span>© {year} Synq. All rights reserved.</span>
          </div>
        </motion.div>
      </div>

      <TextHoverEffect
        text="SYNQ"
        strokeWidth={0.6}
        className="-mb-[2%] px-6 pt-6 font-black tracking-tight"
      />
    </footer>
  );
};

export default Footer;
