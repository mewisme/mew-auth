import { openUrl } from '@tauri-apps/plugin-opener';
import { ExternalLink,Github } from 'lucide-react';
import { VersionDisplay } from './version-display';
import { APP_GITHUB_URL, APP_WEBSITE_URL } from '@/shared/constants';

export function Footer() {
  const openLink = async (url: string) => {
    await openUrl(url);
  };

  return (
    <footer className="fixed bottom-0 left-0 right-0 h-8 flex items-center justify-center gap-4 bg-background backdrop-blur-sm border-t border-muted-foreground/30 text-xs text-muted-foreground z-[9998]">
      <VersionDisplay />
      
      <span className="text-muted-foreground/50">•</span>

      <a
        href={APP_GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 hover:text-foreground transition-colors"
      >
        <Github size={14} />
        <span>GitHub</span>
      </a>

      <span className="text-muted-foreground/50">•</span>

      <button
        onClick={() => openLink(APP_WEBSITE_URL)}
        className="flex items-center gap-1.5 hover:text-foreground transition-colors"
      >
        <span>mewis.me</span>
        <ExternalLink size={10} />
      </button>
    </footer>
  );
}
