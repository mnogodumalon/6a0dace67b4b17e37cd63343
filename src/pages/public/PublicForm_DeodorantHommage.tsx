import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { lookupKey, lookupKeys } from '@/lib/formatters';

// Empty PROXY_BASE → relative URLs (dashboard and form-proxy share the domain).
const PROXY_BASE = '';
const APP_ID = '6a0dacd29aefda8b2a73107c';
const SUBMIT_PATH = `/rest/apps/${APP_ID}/records`;
const ALTCHA_SCRIPT_SRC = 'https://cdn.jsdelivr.net/npm/altcha/dist/altcha.min.js';

async function submitPublicForm(fields: Record<string, unknown>, captchaToken: string) {
  const res = await fetch(`${PROXY_BASE}/api${SUBMIT_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Captcha-Token': captchaToken,
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Submission failed');
  }
  return res.json();
}


function cleanFields(fields: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (typeof value === 'object' && !Array.isArray(value) && 'key' in (value as any)) {
      cleaned[key] = (value as any).key;
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map(item =>
        typeof item === 'object' && item !== null && 'key' in item ? item.key : item
      );
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export default function PublicFormDeodorantHommage() {
  const [fields, setFields] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captchaRef = useRef<HTMLElement | null>(null);

  // Load the ALTCHA web component script once per page.
  useEffect(() => {
    if (document.querySelector(`script[src="${ALTCHA_SCRIPT_SRC}"]`)) return;
    const s = document.createElement('script');
    s.src = ALTCHA_SCRIPT_SRC;
    s.defer = true;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    const qIdx = hash.indexOf('?');
    if (qIdx === -1) return;
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    const prefill: Record<string, any> = {};
    params.forEach((value, key) => { prefill[key] = value; });
    if (Object.keys(prefill).length) setFields(prev => ({ ...prefill, ...prev }));
  }, []);

  function readCaptchaToken(): string | null {
    const el = captchaRef.current as any;
    if (!el) return null;
    return el.value || el.getAttribute('value') || null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = readCaptchaToken();
    if (!token) {
      setError('Bitte warte auf die Spam-Prüfung und versuche es erneut.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicForm(cleanFields(fields), token);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold">Vielen Dank!</h2>
          <p className="text-muted-foreground">Deine Eingabe wurde erfolgreich übermittelt.</p>
          <Button variant="outline" className="mt-4" onClick={() => { setSubmitted(false); setFields({}); }}>
            Weitere Eingabe
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Deodorant-Hommage — Formular</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-card rounded-xl border border-border p-6 shadow-md">
          <div className="space-y-2">
            <Label htmlFor="produkt_name">Name des Deodorants</Label>
            <Input
              id="produkt_name"
              value={fields.produkt_name ?? ''}
              onChange={e => setFields(f => ({ ...f, produkt_name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="marke">Marke</Label>
            <Input
              id="marke"
              value={fields.marke ?? ''}
              onChange={e => setFields(f => ({ ...f, marke: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duftrichtung">Duftrichtung</Label>
            <Select
              value={lookupKey(fields.duftrichtung) ?? 'none'}
              onValueChange={v => setFields(f => ({ ...f, duftrichtung: v === 'none' ? undefined : v as any }))}
            >
              <SelectTrigger id="duftrichtung"><SelectValue placeholder="Auswählen..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">—</SelectItem>
                <SelectItem value="frisch_zitrus">Frisch & Zitrus</SelectItem>
                <SelectItem value="blumig">Blumig</SelectItem>
                <SelectItem value="ozeanisch">Ozeanisch</SelectItem>
                <SelectItem value="unparfuemiert">Unparfümiert</SelectItem>
                <SelectItem value="sonstige">Sonstige</SelectItem>
                <SelectItem value="holzig_wuerzig">Holzig & Würzig</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bewertung">Bewertung</Label>
            <div role="radiogroup" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.bewertung) === 'gut'}
                onClick={() => setFields(f => ({ ...f, bewertung: (lookupKey(f.bewertung) === 'gut' ? undefined : 'gut') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.bewertung) === 'gut'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                ⭐ Gut
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.bewertung) === 'sehr_gut'}
                onClick={() => setFields(f => ({ ...f, bewertung: (lookupKey(f.bewertung) === 'sehr_gut' ? undefined : 'sehr_gut') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.bewertung) === 'sehr_gut'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                ⭐⭐ Sehr gut
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.bewertung) === 'ausgezeichnet'}
                onClick={() => setFields(f => ({ ...f, bewertung: (lookupKey(f.bewertung) === 'ausgezeichnet' ? undefined : 'ausgezeichnet') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.bewertung) === 'ausgezeichnet'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                ⭐⭐⭐ Ausgezeichnet
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.bewertung) === 'legendaer'}
                onClick={() => setFields(f => ({ ...f, bewertung: (lookupKey(f.bewertung) === 'legendaer' ? undefined : 'legendaer') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.bewertung) === 'legendaer'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                ⭐⭐⭐⭐ Legendär
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="haltbarkeit_stunden">Haltbarkeit (in Stunden)</Label>
            <Input
              id="haltbarkeit_stunden"
              type="number"
              value={fields.haltbarkeit_stunden ?? ''}
              onChange={e => setFields(f => ({ ...f, haltbarkeit_stunden: e.target.value ? Number(e.target.value) : undefined }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="besonderheiten">Besonderheiten</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_alkoholfrei"
                  checked={lookupKeys(fields.besonderheiten).includes('alkoholfrei')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'alkoholfrei'] : current.filter(k => k !== 'alkoholfrei');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_alkoholfrei" className="font-normal">Alkoholfrei</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_vegan"
                  checked={lookupKeys(fields.besonderheiten).includes('vegan')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'vegan'] : current.filter(k => k !== 'vegan');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_vegan" className="font-normal">Vegan</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_dermatologisch_getestet"
                  checked={lookupKeys(fields.besonderheiten).includes('dermatologisch_getestet')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'dermatologisch_getestet'] : current.filter(k => k !== 'dermatologisch_getestet');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_dermatologisch_getestet" className="font-normal">Dermatologisch getestet</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_langzeitschutz"
                  checked={lookupKeys(fields.besonderheiten).includes('langzeitschutz')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'langzeitschutz'] : current.filter(k => k !== 'langzeitschutz');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_langzeitschutz" className="font-normal">Langzeitschutz</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_natuerliche_inhaltsstoffe"
                  checked={lookupKeys(fields.besonderheiten).includes('natuerliche_inhaltsstoffe')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'natuerliche_inhaltsstoffe'] : current.filter(k => k !== 'natuerliche_inhaltsstoffe');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_natuerliche_inhaltsstoffe" className="font-normal">Natürliche Inhaltsstoffe</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="besonderheiten_ohne_aluminium"
                  checked={lookupKeys(fields.besonderheiten).includes('ohne_aluminium')}
                  onCheckedChange={(checked) => {
                    setFields(f => {
                      const current = lookupKeys(f.besonderheiten);
                      const next = checked ? [...current, 'ohne_aluminium'] : current.filter(k => k !== 'ohne_aluminium');
                      return { ...f, besonderheiten: next.length ? next as any : undefined };
                    });
                  }}
                />
                <Label htmlFor="besonderheiten_ohne_aluminium" className="font-normal">Ohne Aluminium</Label>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lieblingsmoment">Mein Lieblingsmoment mit diesem Deodorant</Label>
            <Textarea
              id="lieblingsmoment"
              value={fields.lieblingsmoment ?? ''}
              onChange={e => setFields(f => ({ ...f, lieblingsmoment: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="empfehlung">Ich empfehle dieses Deodorant weiter</Label>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="empfehlung"
                checked={!!fields.empfehlung}
                onCheckedChange={(v) => setFields(f => ({ ...f, empfehlung: !!v }))}
              />
              <Label htmlFor="empfehlung" className="font-normal">Ich empfehle dieses Deodorant weiter</Label>
            </div>
          </div>

          <altcha-widget
            ref={captchaRef as any}
            challengeurl={`${PROXY_BASE}/api/_challenge?path=${encodeURIComponent(SUBMIT_PATH)}`}
            auto="onsubmit"
            hidefooter
          />

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Wird gesendet...' : 'Absenden'}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Powered by Klar
        </p>
      </div>
    </div>
  );
}
