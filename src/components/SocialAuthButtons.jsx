import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import GoogleIcon from "@/components/GoogleIcon";

/* Brand icons for the enabled providers (Google has its own component). */
function MicrosoftIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#F25022" d="M11.4 11.4H3V3h8.4z" />
      <path fill="#7FBA00" d="M21 11.4h-8.4V3H21z" />
      <path fill="#00A4EF" d="M11.4 21H3v-8.4h8.4z" />
      <path fill="#FFB900" d="M21 21h-8.4v-8.4H21z" />
    </svg>
  );
}

function AppleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.42 2.21-1.13 3-.77.86-2.02 1.52-3.06 1.44-.13-1.09.42-2.26 1.1-3 .77-.84 2.11-1.46 3.09-1.44zM20.5 17.36c-.55 1.27-.81 1.84-1.52 2.96-.99 1.56-2.39 3.5-4.12 3.51-1.54.01-1.93-1-4.02-.99-2.09.01-2.52 1.01-4.06.99-1.73-.02-3.05-1.77-4.04-3.33C-.06 16.04-.36 11.3 1.43 8.78c1.27-1.79 3.27-2.84 5.15-2.84 1.92 0 3.13 1.05 4.72 1.05 1.54 0 2.48-1.05 4.7-1.05 1.68 0 3.46.91 4.73 2.49-4.16 2.28-3.48 8.22.07 9.93z" />
    </svg>
  );
}

function FacebookIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.08 24 18.09 24 12.07z" />
    </svg>
  );
}

const PROVIDERS = [
  { id: "google", label: "Continuar con Google", Icon: GoogleIcon },
  { id: "microsoft", label: "Continuar con Microsoft", Icon: MicrosoftIcon },
  { id: "facebook", label: "Continuar con Facebook", Icon: FacebookIcon },
  { id: "apple", label: "Continuar con Apple", Icon: AppleIcon },
];

export default function SocialAuthButtons() {
  const login = (provider) => base44.auth.loginWithProvider(provider, "/");

  return (
    <div className="space-y-3 mb-6">
      {PROVIDERS.map(({ id, label, Icon }) => (
        <Button
          key={id}
          variant="outline"
          className="w-full h-12 text-sm font-medium"
          onClick={() => login(id)}
        >
          <Icon className="w-5 h-5 mr-2" />
          {label}
        </Button>
      ))}
    </div>
  );
}