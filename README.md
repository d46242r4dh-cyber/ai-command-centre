# Command Centre

A personal dashboard for your day: tasks, calendar, notes, goals, an AI assistant and a few handy widgets, in dark and light themes.

Everything you add is saved in your own browser. There's no account and no database to set up.

## What's inside

| Page | What it does |
|---|---|
| **Home** | Greeting, live clock, a timeline of today's events, today's tasks, the week ahead, goal progress, recent notes and widgets |
| **Tasks** | Add, edit, complete and delete tasks. Set priority (the signal bars), due dates and link tasks to goals. Filter by Today, Upcoming, Overdue or Completed |
| **Calendar** | Month view with events and task due dates. Click a day to see it; double-click to add an event |
| **Notes** | Write notes that save as you type. Pin the important ones and search them all |
| **Goals** | Goals broken into milestones, with progress rings and a chart of tasks completed per day |
| **Assistant** | Chat with Claude. It can see your tasks, calendar, goals and notes, so you can ask "What should I focus on today?" |
| **Settings** | Your name, theme, weather city, backup and restore |

**Shortcut:** press **Ctrl + K** (or **⌘ + K** on a Mac) anywhere to jump to a page or add a task.

**Widgets** on the home screen: weather (from [Open-Meteo](https://open-meteo.com), free, no sign-up), a 25/5 minute focus timer and a daily quote.

## Run it on your computer

You need **Node.js** installed (version 20 or newer). Download it from [nodejs.org](https://nodejs.org) if you don't have it.

1. Download this project. On GitHub, click the green **Code** button, then **Download ZIP**, and unzip it. (Or, if you use Git: `git clone` the repository.)
2. Open a terminal in the project folder. On Windows, open the folder, click the address bar, type `cmd` and press Enter. On a Mac, right-click the folder and choose **New Terminal at Folder**.
3. Install the project's tools (only needed once):

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open **http://localhost:3000** in your browser.

To stop the app, go back to the terminal and press **Ctrl + C**.

## Turn on the AI assistant

The assistant uses Claude from Anthropic. It needs an API key: a private password that lets the app talk to Claude. Using the API costs a small amount per message, billed by Anthropic.

1. Go to [console.anthropic.com](https://console.anthropic.com), sign up, add billing, and create an API key on the **API keys** page. Copy it.
2. In the project folder, make a copy of the file `.env.example` and name the copy `.env.local`.
3. Open `.env.local` and paste your key after the `=` sign, like `ANTHROPIC_API_KEY=sk-ant-...`. Save the file.
4. Stop the app (Ctrl + C) and start it again with `npm run dev`.

Keep your key secret. `.env.local` is listed in `.gitignore`, so it is never uploaded to GitHub.

## Put it on the internet (free)

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New → Project** and pick the `ai-command-centre` repository.
3. Before deploying, open **Environment Variables** and add `ANTHROPIC_API_KEY` with your key.
4. Click **Deploy**. After a minute you get a link to your live dashboard.

Every time new work is saved to GitHub, Vercel updates the live site automatically.

Note: your data lives in the browser you use, so the live site and your computer each have their own copy. Use **Settings → Download backup** and **Restore from backup** to move data between them.

## How the project is organised

```
app/                    Pages. Each folder is a page (app/tasks → /tasks)
  layout.tsx            The frame around every page
  globals.css           Colours, fonts and theme (dark + light)
  api/chat/route.ts     Server code for the assistant (keeps your key secret)
components/
  layout/               Sidebar, top bar, theme switch, command palette
  ui/                   Shared building blocks: buttons, inputs, panels, dialogs
  home/ tasks/ calendar/ notes/ goals/ assistant/ settings/   One folder per page
  widgets/              Weather, focus timer, quote
lib/
  store.ts              The app's memory: all your data and how it changes
  types.ts              The shape of a task, note, event and goal
  utils.ts              Small helpers for dates and progress
  assistant-context.ts  The summary of your data sent to the assistant
hooks/                  Reusable behaviour (the ticking clock)
```

### Changing the look

All colours live at the top of `app/globals.css`. The light theme is under `:root` and the dark theme under `.dark`. Change `--accent` to try a different highlight colour.

## Built with

[Next.js](https://nextjs.org) and React for the app, TypeScript for catching mistakes early, [Tailwind CSS](https://tailwindcss.com) for styling, [Zustand](https://zustand.docs.pmnd.rs) for saving data, [Recharts](https://recharts.org) for the chart, [Lucide](https://lucide.dev) for icons, [date-fns](https://date-fns.org) for dates, and the [Anthropic SDK](https://docs.anthropic.com) for the assistant. Fonts: Bricolage Grotesque and Onest.
