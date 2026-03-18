"use client";

import Script from "next/script";

export default function Home() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui", maxWidth: "600px" }}>
      <h1>Uptut Chatbot API</h1>
      <p>Use the chat widget on your site. API routes are under /api.</p>
      <h2>Test the widget</h2>
      <p>
        The chat launcher appears in the bottom-right. Open it and send a message. Set{" "}
        <code>GOOGLE_AI_API_KEY</code> (or <code>OPENAI_API_KEY</code> + <code>AI_PROVIDER=openai</code>) in{" "}
        <code>apps/api/.env.local</code>.
      </p>
      <Script
        src="/uptut-chat.js"
        strategy="afterInteractive"
        onLoad={() => {
          (window as unknown as { UptutChat?: { init: (o: object) => void } }).UptutChat?.init({
            apiBase: window.location.origin,
            theme: "light",
            autoOpenDelayMs: 5000,
            onQualifiedLead: (lead: unknown) => console.log("Qualified lead:", lead),
          });
        }}
      />
    </main>
  );
}
