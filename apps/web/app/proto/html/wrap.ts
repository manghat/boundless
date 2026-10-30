// PROTOTYPE (#224). The host-side wrapper: what Broadly injects into a
// generated document before it goes into <iframe sandbox="allow-scripts" srcdoc>.
// Mirrored (copied) into apps/web/app/proto/html/wrap.ts.

export const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'";

// Light-theme tokens, transcribed from apps/web/app/globals.css.
export const TOKENS = `:root{
--paper:oklch(0.972 0.012 84);--paper-raised:oklch(0.99 0.007 84);--paper-sunk:oklch(0.945 0.016 82);--paper-deep:oklch(0.915 0.02 80);
--ink:oklch(0.235 0.018 55);--ink-soft:oklch(0.42 0.018 58);--ink-faint:oklch(0.52 0.016 62);--rule:oklch(0.875 0.016 76);--rule-soft:oklch(0.92 0.013 80);
--living:oklch(0.52 0.1 165);--living-bright:oklch(0.68 0.13 160);--living-wash:oklch(0.93 0.04 165);
--ember:oklch(0.7 0.14 62);--ember-deep:oklch(0.55 0.13 55);--ember-wash:oklch(0.94 0.045 75);
--dusk:oklch(0.52 0.13 292);--dusk-wash:oklch(0.935 0.035 295);--clay:oklch(0.7 0.02 60);--clay-wash:oklch(0.93 0.01 70);--danger:oklch(0.56 0.17 28);
--font-display:"Fraunces",ui-serif,Georgia,"Times New Roman",serif;--font-sans:"Geist",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--font-mono:"Geist Mono",ui-monospace,"SF Mono",Menlo,monospace;
--radius-card:0.75rem;--radius-control:0.5rem;color-scheme:light}
html,body{margin:0}body{background:var(--paper);color:var(--ink);font-family:var(--font-sans);font-size:15px;line-height:1.45;-webkit-text-size-adjust:100%}`;

// Reports errors, CSP violations and the document height to the host.
const HOOK = `(function(){var p=function(m){try{parent.postMessage(m,"*")}catch(e){}};
addEventListener("error",function(e){p({t:"error",m:String(e.message||e)+" @"+(e.lineno||"?")})});
addEventListener("unhandledrejection",function(e){p({t:"error",m:"unhandled rejection: "+String(e.reason)})});
document.addEventListener("securitypolicyviolation",function(e){p({t:"csp",m:e.violatedDirective+" "+e.blockedURI})});
var h=function(){p({t:"height",h:document.documentElement.scrollHeight})};
addEventListener("message",function(e){if(e.source===parent&&e.data==="ping")h()});
addEventListener("load",function(){h();try{new ResizeObserver(h).observe(document.body)}catch(e){}});})();`;

export function stripFences(text: string): string {
  const t = text.trim();
  const m = t.match(/```(?:html)?\s*([\s\S]*?)```/);
  return (m?.[1] ?? t).trim();
}

export function wrap(html: string): string {
  const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${TOKENS}</style><script>${HOOK}</script>`;
  // Our CSP must come before anything the model wrote.
  if (/<head(\s[^>]*)?>/i.test(html)) return html.replace(/<head(\s[^>]*)?>/i, (m) => m + head);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => m + "<head>" + head + "</head>");
  return "<!doctype html><html><head>" + head + "</head><body>" + html + "</body></html>";
}
