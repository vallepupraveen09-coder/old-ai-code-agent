import { useState } from 'react';
import { Bookmark, Copy, Trash2, Search, Code2, Plus, Check, Loader2, CloudOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { copyToClipboard, formatRelativeTime, generateId } from '../../lib/utils';
import { useSavedCode, useSaveCode, useDeleteSavedCode } from '../../hooks/useGenerationPersistence';
import type { SavedCodeItem } from '../../hooks/useGenerationPersistence';
import toast from 'react-hot-toast';

const LANG_COLORS: Record<string, string> = {
  typescript: 'text-blue-400', javascript: 'text-yellow-400',
  python: 'text-green-400', css: 'text-purple-400',
  html: 'text-orange-400', json: 'text-orange-300',
  bash: 'text-gray-400', sql: 'text-cyan-400',
  typescriptreact: 'text-blue-300', javascriptreact: 'text-yellow-300',
};

export const SavedCodePage = () => {
  const { data: snippets = [], isLoading, isError } = useSavedCode();
  const saveCode = useSaveCode();
  const deleteCode = useDeleteSavedCode();

  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [active, setActive] = useState<SavedCodeItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', code: '', language: 'typescript', description: '' });

  // Set first snippet as active when data loads
  const activeSnippet = active ?? snippets[0] ?? null;

  const filtered = snippets.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.language.toLowerCase().includes(search.toLowerCase()) ||
    (s.tags ?? []).some((t) => t.includes(search.toLowerCase()))
  );

  const handleCopy = async (s: SavedCodeItem) => {
    await copyToClipboard(s.code);
    setCopied(s.id);
    toast.success('Copied!');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDelete = (id: string) => {
    deleteCode.mutate(id, {
      onSuccess: () => {
        if (activeSnippet?.id === id) setActive(null);
      },
    });
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.code.trim()) {
      toast.error('Title and code are required');
      return;
    }
    await saveCode.mutateAsync({
      title: form.title,
      code: form.code,
      language: form.language,
      description: form.description,
      tags: [form.language],
    });
    setForm({ title: '', code: '', language: 'typescript', description: '' });
    setShowForm(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Bookmark className="h-5 w-5 text-white" />
            </div>
            Saved Code
          </h1>
          <p className="text-muted-foreground">{snippets.length} saved snippets</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4" />
          Save Snippet
        </Button>
      </div>

      {/* Backend error notice */}
      {isError && (
        <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-sm text-yellow-600">
          <CloudOff className="h-4 w-4 flex-shrink-0" />
          Could not connect to backend. Make sure json-server is running on port 3001.
        </div>
      )}

      {/* Add Form */}
      {showForm && (
        <Card className="border-primary/30 animate-scale-in">
          <CardHeader>
            <CardTitle className="text-base">Save New Snippet</CardTitle>
            <CardDescription>Paste your code and give it a title</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Title *"
                className="input-field md:col-span-2"
              />
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="input-field"
              >
                {['typescript', 'javascript', 'typescriptreact', 'python', 'html', 'css', 'json', 'bash', 'sql'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description (optional)"
              className="input-field"
            />
            <textarea
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="Paste your code here... *"
              className="input-field min-h-[140px] font-mono text-xs resize-none"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button size="sm" onClick={handleSave} isLoading={saveCode.isPending}>
                {saveCode.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Snippet'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ minHeight: '560px' }}>
        {/* Sidebar list */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardContent className="p-3 flex flex-col flex-1 gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search snippets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-10">
                  <Bookmark className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    {snippets.length === 0 ? 'No saved snippets yet' : 'No snippets match search'}
                  </p>
                  {snippets.length === 0 && (
                    <Button size="sm" className="mt-3" onClick={() => setShowForm(true)}>
                      <Plus className="h-3.5 w-3.5" /> Save first snippet
                    </Button>
                  )}
                </div>
              ) : (
                filtered.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActive(s)}
                    className={`w-full text-left p-3 rounded-lg transition-all group border ${
                      activeSnippet?.id === s.id
                        ? 'bg-primary/10 border-primary/30'
                        : 'hover:bg-accent border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-xs text-foreground truncate">{s.title}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Code2 className={`h-3 w-3 flex-shrink-0 ${LANG_COLORS[s.language] || 'text-muted-foreground'}`} />
                          <span className="text-[10px] text-muted-foreground">{s.language}</span>
                          <span className="text-[10px] text-muted-foreground opacity-60">{formatRelativeTime(s.savedAt)}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(s.id); }}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                      >
                        {deleteCode.isPending && deleteCode.variables === s.id
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </button>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Code viewer */}
        <Card className="lg:col-span-2 flex flex-col overflow-hidden">
          {activeSnippet ? (
            <>
              <div className="flex items-center justify-between px-5 py-3 border-b border-border">
                <div>
                  <h3 className="font-semibold text-sm text-foreground">{activeSnippet.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Code2 className={`h-3.5 w-3.5 ${LANG_COLORS[activeSnippet.language] || 'text-muted-foreground'}`} />
                    <span className="text-xs text-muted-foreground">{activeSnippet.language}</span>
                    {activeSnippet.description && (
                      <span className="text-xs text-muted-foreground">— {activeSnippet.description}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(activeSnippet)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-border hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                  >
                    {copied === activeSnippet.id
                      ? <><Check className="h-3.5 w-3.5 text-emerald-500" /><span className="text-emerald-500">Copied!</span></>
                      : <><Copy className="h-3.5 w-3.5" />Copy</>}
                  </button>
                  <button
                    onClick={() => handleDelete(activeSnippet.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-destructive/30 hover:bg-destructive/10 text-destructive transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />Delete
                  </button>
                </div>
              </div>

              {(activeSnippet.tags ?? []).length > 0 && (
                <div className="flex items-center gap-2 px-5 py-2 border-b border-border">
                  {(activeSnippet.tags ?? []).map((t) => (
                    <span key={t} className="badge badge-default text-xs">{t}</span>
                  ))}
                  <span className="ml-auto text-xs text-muted-foreground">{formatRelativeTime(activeSnippet.savedAt)}</span>
                </div>
              )}

              <div className="flex-1 overflow-auto bg-[#0d1117]">
                <table className="w-full border-collapse" style={{ fontFamily: "'JetBrains Mono','Fira Code',monospace", fontSize: '13px', lineHeight: '1.7' }}>
                  <tbody>
                    {activeSnippet.code.split('\n').map((line, i) => (
                      <tr key={i} className="hover:bg-white/5">
                        <td className="select-none text-right pr-4 pl-5 text-[#4e4e4e] w-10 align-top text-xs">{i + 1}</td>
                        <td className="pr-6 align-top whitespace-pre text-[#e6edf3] text-sm">{line || '\u00A0'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between px-5 py-1.5 bg-[#007acc] text-white text-[10px]">
                <span>{activeSnippet.language}</span>
                <span>{activeSnippet.code.split('\n').length} lines</span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
              <Code2 className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-muted-foreground font-medium">No snippet selected</p>
              <p className="text-sm text-muted-foreground mt-1">Pick a snippet from the list or save a new one</p>
              <Button className="mt-4" size="sm" onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4" />Save New Snippet
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
