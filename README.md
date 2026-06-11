
# Cybersecurity Cipher App - Learn Cybersecurity with Tania

A modern web application for learning and practicing classical encryption techniques — **Caesar Cipher** and **Vigenere Cipher**. Built with Next.js 16, React 19, Tailwind CSS, and shadcn/ui.

## Features

- **Caesar Cipher** — Encrypt/decrypt text by shifting letters with a configurable key (1–25)
- **Vigenere Cipher** — Polyalphabetic encryption using a keyword
- **Brute Force Analysis** — Try all 25 Caesar shift values at once
- **Key Stream Visualization** — See how the Vigenere keyword maps to plaintext
- **Dark/Light Theme** — Toggle between themes
- **Landing Page** — Beautiful hero section with call-to-action
- **Dashboard** — Choose your cipher with interactive cards
- **Copy to Clipboard** — One-click copy for results
- **Responsive Design** — Works on mobile and desktop

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Language:** TypeScript
- **Icons:** Lucide React
- **Theme:** next-themes

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- npm, yarn, or bun

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd cybersecurity-cipher-app

# Install dependencies
npm install
# or
bun install

# Copy environment variables
cp .env.example .env

# Run the development server
npm run dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
cybersecurity-cipher-app/
├── public/                  # Static assets
│   ├── logo.svg
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── globals.css      # Global styles & CSS variables
│   │   ├── layout.tsx       # Root layout with theme provider
│   │   ├── page.tsx         # Main app (Landing → Dashboard → Cipher)
│   │   └── api/
│   │       └── route.ts     # API route
│   ├── components/
│   │   └── ui/              # shadcn/ui components
│   ├── hooks/
│   │   ├── use-mobile.ts
│   │   └── use-toast.ts
│   └── lib/
│       ├── db.ts
│       └── utils.ts
├── prisma/
│   └── schema.prisma
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## How It Works

### Caesar Cipher
The Caesar Cipher shifts each letter in the plaintext by a fixed number of positions in the alphabet. For example, with a shift of 3: `A → D, B → E, ..., Z → C`.

### Vigenere Cipher
The Vigenere Cipher uses a keyword to apply different shift values to each letter, making it significantly stronger than Caesar. For example, with key "KEY": `HELLO → RIJVS`.

## License

This project is for educational purposes. Built as part of the Cyber Security Industrial Training Kit by DecodeLabs.
# Decodelabs-Task-2-Tania-Mansoor-Khan
Cybersecurity Cipher App is a tool that encrypts and decrypts messages to secure communication and protect sensitive data from unauthorized access.
