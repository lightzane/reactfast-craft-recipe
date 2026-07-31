import kofiLogo from '@/assets/kofi.svg';
import { Button } from '@/components/ui/button';

export default function About() {
  const year = 2026; // new Date().getFullYear();

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">About</h2>
      <div className="flex max-w-prose flex-col gap-3 text-sm">
        <p>
          Craftory is a small crafting sandbox: grow raw materials, combine them into recipes, and
          complete tasks to earn rewards. No strategy guide needed — just grow, craft, repeat.
        </p>
        <p className="text-muted-foreground">
          It's also a teaching project under the hood, built to show how a{' '}
          <a
            href="https://react.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary dark:text-sidebar-primary underline-offset-4 hover:underline"
          >
            React
          </a>{' '}
          frontend and a{' '}
          <a
            href="https://fastapi.tiangolo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary dark:text-sidebar-primary underline-offset-4 hover:underline"
          >
            FastAPI
          </a>{' '}
          backend can work together — the same inventory, the same recipes, running either fully in
          the browser or talking to a real server.
        </p>
        <p className="text-muted-foreground">
          Want to build that backend yourself, from scratch? Follow the{' '}
          <a
            href="https://github.com/lightzane/reactfast-craft-recipe/blob/main/server/zero-to-hero.md"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary dark:text-sidebar-primary underline-offset-4 hover:underline"
          >
            Zero to Hero
          </a>{' '}
          guide.
        </p>
      </div>

      <div className="mt-6 flex max-w-prose flex-col gap-3 border-t pt-4">
        <p className="text-sm">Made by Lightzane. If you enjoyed it, a coffee goes a long way.</p>
        <Button asChild variant="outline" className="w-fit">
          <a href="https://ko-fi.com/lightzane" target="_blank" rel="noopener noreferrer">
            <img src={kofiLogo} alt="" className="h-4 w-4" />
            Support on Ko-fi
          </a>
        </Button>
        <p className="text-muted-foreground text-xs">© {year} Lightzane. All rights reserved.</p>
      </div>
    </div>
  );
}
