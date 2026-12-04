import "./globals.css";

export const metadata = {
  title: "AI Assistant | General Purpose Chatbot",
  description: "An AI-powered chatbot built using Next.js, React, Tailwind CSS and Groq.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
