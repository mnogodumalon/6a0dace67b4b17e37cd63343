import { useDashboardData } from '@/hooks/useDashboardData';
import type { DeodorantHommage } from '@/types/app';
import { LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DeodorantHommageDialog } from '@/components/dialogs/DeodorantHommageDialog';
import {
  IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconPlus, IconPencil, IconTrash, IconSpray,
  IconStar, IconClock, IconLeaf, IconFilter,
  IconSearch, IconX, IconThumbUp,
} from '@tabler/icons-react';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';

const APPGROUP_ID = '6a0dace67b4b17e37cd63343';
const REPAIR_ENDPOINT = '/claude/build/repair';

const BEWERTUNG_ORDER: Record<string, number> = {
  legendaer: 4, ausgezeichnet: 3, sehr_gut: 2, gut: 1,
};

const BEWERTUNG_COLOR: Record<string, string> = {
  legendaer: 'bg-amber-500/10 text-amber-700 border-amber-300',
  ausgezeichnet: 'bg-violet-500/10 text-violet-700 border-violet-300',
  sehr_gut: 'bg-blue-500/10 text-blue-700 border-blue-300',
  gut: 'bg-emerald-500/10 text-emerald-700 border-emerald-300',
};

const DUFT_COLOR: Record<string, string> = {
  frisch_zitrus: 'bg-yellow-100 text-yellow-800',
  blumig: 'bg-pink-100 text-pink-800',
  ozeanisch: 'bg-cyan-100 text-cyan-800',
  unparfuemiert: 'bg-gray-100 text-gray-700',
  sonstige: 'bg-slate-100 text-slate-700',
  holzig_wuerzig: 'bg-orange-100 text-orange-800',
};

export default function DashboardOverview() {
  const { deodorantHommage, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<DeodorantHommage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeodorantHommage | null>(null);
  const [search, setSearch] = useState('');
  const [filterBewertung, setFilterBewertung] = useState('all');
  const [filterDuft, setFilterDuft] = useState('all');
  const [sortBy, setSortBy] = useState<'bewertung' | 'haltbarkeit' | 'name'>('bewertung');

  const filtered = useMemo(() => {
    let list = [...deodorantHommage];

    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(r =>
        (r.fields.produkt_name ?? '').toLowerCase().includes(s) ||
        (r.fields.marke ?? '').toLowerCase().includes(s)
      );
    }
    if (filterBewertung !== 'all') {
      list = list.filter(r => r.fields.bewertung?.key === filterBewertung);
    }
    if (filterDuft !== 'all') {
      list = list.filter(r => r.fields.duftrichtung?.key === filterDuft);
    }

    list.sort((a, b) => {
      if (sortBy === 'bewertung') {
        const oa = BEWERTUNG_ORDER[a.fields.bewertung?.key ?? ''] ?? 0;
        const ob = BEWERTUNG_ORDER[b.fields.bewertung?.key ?? ''] ?? 0;
        return ob - oa;
      }
      if (sortBy === 'haltbarkeit') {
        return (b.fields.haltbarkeit_stunden ?? 0) - (a.fields.haltbarkeit_stunden ?? 0);
      }
      return (a.fields.produkt_name ?? '').localeCompare(b.fields.produkt_name ?? '');
    });
    return list;
  }, [deodorantHommage, search, filterBewertung, filterDuft, sortBy]);

  const stats = useMemo(() => {
    const total = deodorantHommage.length;
    const empfohlen = deodorantHommage.filter(r => r.fields.empfehlung).length;
    const avgHaltbarkeit = total > 0
      ? Math.round(deodorantHommage.reduce((s, r) => s + (r.fields.haltbarkeit_stunden ?? 0), 0) / total)
      : 0;
    const legendaer = deodorantHommage.filter(r => r.fields.bewertung?.key === 'legendaer').length;
    return { total, empfohlen, avgHaltbarkeit, legendaer };
  }, [deodorantHommage]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteDeodorantHommageEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  const hasFilters = search.trim() || filterBewertung !== 'all' || filterDuft !== 'all';

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Deodorant-Hommage</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Deine persönliche Düfte-Sammlung</p>
        </div>
        <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} className="gap-2 shrink-0">
          <IconPlus size={16} className="shrink-0" />
          <span>Neues Deodorant</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Gesamt"
          value={String(stats.total)}
          description="Deodorants bewertet"
          icon={<IconSpray size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Empfohlen"
          value={String(stats.empfohlen)}
          description="Weiterempfohlen"
          icon={<IconThumbUp size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Legendär"
          value={String(stats.legendaer)}
          description="Top-Bewertungen"
          icon={<IconStar size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Haltbarkeit"
          value={stats.avgHaltbarkeit > 0 ? `${stats.avgHaltbarkeit}h` : '—'}
          description="Durchschnitt"
          icon={<IconClock size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
          <Input
            placeholder="Name oder Marke suchen..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Select value={filterBewertung} onValueChange={setFilterBewertung}>
          <SelectTrigger className="h-9 w-auto min-w-[140px] text-sm gap-1">
            <IconFilter size={14} className="shrink-0 text-muted-foreground" />
            <SelectValue placeholder="Bewertung" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Bewertungen</SelectItem>
            {LOOKUP_OPTIONS.deodorant_hommage.bewertung.map(o => (
              <SelectItem key={o.key} value={o.key}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterDuft} onValueChange={setFilterDuft}>
          <SelectTrigger className="h-9 w-auto min-w-[140px] text-sm gap-1">
            <IconLeaf size={14} className="shrink-0 text-muted-foreground" />
            <SelectValue placeholder="Duftrichtung" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Alle Düfte</SelectItem>
            {LOOKUP_OPTIONS.deodorant_hommage.duftrichtung.map(o => (
              <SelectItem key={o.key} value={o.key}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={v => setSortBy(v as typeof sortBy)}>
          <SelectTrigger className="h-9 w-auto min-w-[130px] text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bewertung">Nach Bewertung</SelectItem>
            <SelectItem value="haltbarkeit">Nach Haltbarkeit</SelectItem>
            <SelectItem value="name">Nach Name</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" onClick={() => { setSearch(''); setFilterBewertung('all'); setFilterDuft('all'); }}>
            <IconX size={14} />Filter zurücksetzen
          </Button>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
          <IconSpray size={48} stroke={1.5} />
          <p className="text-sm">
            {deodorantHommage.length === 0
              ? 'Noch kein Deodorant bewertet. Füge dein erstes hinzu!'
              : 'Keine Treffer für deine Filter.'}
          </p>
          {deodorantHommage.length === 0 && (
            <Button size="sm" onClick={() => { setEditRecord(null); setDialogOpen(true); }}>
              <IconPlus size={14} className="mr-1" />Erstes Deodorant hinzufügen
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(record => (
            <DeodorantCard
              key={record.record_id}
              record={record}
              onEdit={() => { setEditRecord(record); setDialogOpen(true); }}
              onDelete={() => setDeleteTarget(record)}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <DeodorantHommageDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={async (fields) => {
          if (editRecord) {
            await LivingAppsService.updateDeodorantHommageEntry(editRecord.record_id, fields);
          } else {
            await LivingAppsService.createDeodorantHommageEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['DeodorantHommage']}
        enablePhotoLocation={AI_PHOTO_LOCATION['DeodorantHommage']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`Möchtest du "${deleteTarget?.fields.produkt_name ?? 'dieses Deodorant'}" wirklich löschen?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DeodorantCard({
  record,
  onEdit,
  onDelete,
}: {
  record: DeodorantHommage;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { fields } = record;
  const bewertungKey = fields.bewertung?.key ?? '';
  const duftKey = fields.duftrichtung?.key ?? '';

  return (
    <div className="rounded-2xl bg-card border border-border overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow">
      {/* Foto or placeholder */}
      <div className="relative h-40 bg-muted/40 overflow-hidden">
        {fields.foto ? (
          <img
            src={fields.foto}
            alt={fields.produkt_name ?? ''}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <IconSpray size={48} stroke={1.2} className="text-muted-foreground/30" />
          </div>
        )}
        {/* Bewertungs-Badge oben rechts */}
        {fields.bewertung && (
          <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full border ${BEWERTUNG_COLOR[bewertungKey] ?? 'bg-muted text-muted-foreground border-border'}`}>
            {fields.bewertung.label}
          </span>
        )}
        {fields.empfehlung && (
          <span className="absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            Empfohlen
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="min-w-0">
          <h3 className="font-semibold text-foreground text-sm truncate">
            {fields.produkt_name ?? '—'}
          </h3>
          {fields.marke && (
            <p className="text-xs text-muted-foreground truncate">{fields.marke}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {fields.duftrichtung && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${DUFT_COLOR[duftKey] ?? 'bg-muted text-muted-foreground'}`}>
              {fields.duftrichtung.label}
            </span>
          )}
          {fields.haltbarkeit_stunden != null && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground flex items-center gap-1">
              <IconClock size={11} className="shrink-0" />
              {fields.haltbarkeit_stunden}h
            </span>
          )}
        </div>

        {Array.isArray(fields.besonderheiten) && fields.besonderheiten.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {fields.besonderheiten.slice(0, 3).map(b => (
              <Badge key={b.key} variant="secondary" className="text-xs px-1.5 py-0 font-normal">
                {b.label}
              </Badge>
            ))}
            {fields.besonderheiten.length > 3 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0 font-normal">
                +{fields.besonderheiten.length - 3}
              </Badge>
            )}
          </div>
        )}

        {fields.lieblingsmoment && (
          <p className="text-xs text-muted-foreground line-clamp-2 italic">
            „{fields.lieblingsmoment}"
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 pb-3 flex gap-2 mt-auto">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-1.5 text-xs h-8"
          onClick={onEdit}
        >
          <IconPencil size={13} className="shrink-0" />
          Bearbeiten
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={onDelete}
        >
          <IconTrash size={14} />
        </Button>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
