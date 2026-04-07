# Debt Tracker

A modern, minimalist application for tracking debts and transactions between entities and people. Built with focus on speed, design, and ease of use.

## 🚀 Built With

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **Database**: [Supabase](https://supabase.com/) (Postgres)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Icons**: [Hugeicons](https://hugeicons.com/)
- **State Management**: React 19 Server Components & Actions

## ✨ Key Features

- **Debt Management**: Track net balances for different entities/people.
- **Transaction History**: Send and receive history with support for multiple currencies (DZD, EUR, USD, USDT).
- **Payment Methods**: Manage different balances across cash, banks, or crypto.
- **Paper-inspired UI**: Minimalist, clean interface for better focus.
- **Responsive Design**: Works seamlessly across desktop and mobile.

## 🛠️ Getting Started

### Prerequisites

- Node.js (Latest LTS)
- Supabase account & project

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/debt-tracker.git
   cd debt-tracker
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env.local` file with the following variables:
   ```env
   DATABASE_URL=your_postgres_connection_string
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Sync**:
   ```bash
   npm run db:push
   ```

5. **Start Dev Server**:
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Shared UI components (shadcn/ui and custom).
- `lib/db/`: Drizzle schema and server actions.
- `drizzle/`: Database migrations and configuration.

## 📄 License

[MIT](LICENSE)
