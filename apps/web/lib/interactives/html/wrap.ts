/**
 * The host side of a generated-HTML interactive: what Broadly puts into a
 * generated document before it runs in `<iframe sandbox="allow-scripts">`.
 * The headless check and the learner's frame run the same wrapped document.
 * Ported from prototype B (#224, `prototype/interactives-html`). Pure.
 */

/** No network, no forms, no base: only inline script and style, and data: images and fonts. */
export const CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'";

/**
 * Broadly's light tokens, transcribed from `app/globals.css`, plus two guards
 * the prototype showed are needed: text never changes case (an uppercase label
 * turned the genotype `aa` into `AA`), and long words wrap instead of pushing
 * a 375 px screen sideways.
 */
export const TOKENS = `:root{
--paper:oklch(0.972 0.012 84);--paper-raised:oklch(0.99 0.007 84);--paper-sunk:oklch(0.945 0.016 82);--paper-deep:oklch(0.915 0.02 80);
--ink:oklch(0.235 0.018 55);--ink-soft:oklch(0.42 0.018 58);--ink-faint:oklch(0.52 0.016 62);--rule:oklch(0.875 0.016 76);--rule-soft:oklch(0.92 0.013 80);
--living:oklch(0.52 0.1 165);--living-bright:oklch(0.68 0.13 160);--living-wash:oklch(0.93 0.04 165);
--ember:oklch(0.7 0.14 62);--ember-deep:oklch(0.55 0.13 55);--ember-wash:oklch(0.94 0.045 75);
--dusk:oklch(0.52 0.13 292);--dusk-wash:oklch(0.935 0.035 295);--clay:oklch(0.7 0.02 60);--clay-wash:oklch(0.93 0.01 70);--danger:oklch(0.56 0.17 28);
--font-display:"Fraunces",ui-serif,Georgia,"Times New Roman",serif;--font-sans:"Geist",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;--font-mono:"Geist Mono",ui-monospace,"SF Mono",Menlo,monospace;
--radius-card:0.75rem;--radius-control:0.5rem;color-scheme:light}
html,body{margin:0}body{background:var(--paper);color:var(--ink);font-family:var(--font-sans);font-size:15px;line-height:1.45;-webkit-text-size-adjust:100%;overflow-wrap:anywhere}
*,*::before,*::after{text-transform:none!important}`;

/** Reports errors, CSP violations and the document height to the host. */
const HOOK = `(function(){var p=function(m){try{parent.postMessage(m,"*")}catch(e){}};
addEventListener("error",function(e){p({t:"error",m:String(e.message||e)+" @"+(e.lineno||"?")})});
addEventListener("unhandledrejection",function(e){p({t:"error",m:"unhandled rejection: "+String(e.reason)})});
document.addEventListener("securitypolicyviolation",function(e){p({t:"csp",m:e.violatedDirective+" "+e.blockedURI})});
var h=function(){p({t:"height",h:document.documentElement.scrollHeight})};
addEventListener("message",function(e){if(e.source===parent&&e.data==="ping")h()});
addEventListener("load",function(){h();try{new ResizeObserver(h).observe(document.body)}catch(e){}});})();`;

/** The document out of a Markdown fence, if the model wrapped it in one. */
export function stripFences(text: string): string {
  const t = text.trim();
  const m = t.match(/```(?:html)?\s*([\s\S]*?)```/);
  return (m?.[1] ?? t).trim();
}

/** A generated document with Broadly's CSP first in its head, then the tokens, then the hook. */
export function wrap(html: string): string {
  const head = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${TOKENS}</style><script>${HOOK}</script>`;
  // Our CSP must come before anything the model wrote.
  if (/<head(\s[^>]*)?>/i.test(html)) return html.replace(/<head(\s[^>]*)?>/i, (m) => m + head);
  if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, (m) => m + "<head>" + head + "</head>");
  return "<!doctype html><html><head>" + head + "</head><body>" + html + "</body></html>";
}

/**
 * The one static page a separate sandbox origin serves (see README.md). The
 * frame loads it, then posts the wrapped document, which replaces it. Nothing
 * else lives on that origin, so a document that escaped its sandbox would
 * reach nothing of Broadly's. Anything but the document (the frame's "ping",
 * say) is ignored, and the document is taken whenever it arrives, once.
 */
export const SANDBOX_HOST_PAGE = `<!doctype html><meta charset="utf-8"><script>var done=false;addEventListener("message",function(e){if(done||e.source!==parent||!e.data||e.data.t!=="doc"||typeof e.data.html!=="string")return;done=true;document.open();document.write(e.data.html);document.close()});parent.postMessage({t:"ready"},"*")</script>`;
