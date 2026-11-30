/**
 * Decision Grade: the tool's interface. Decision rules live in ../logic. This component draws the
 * screens and keeps the visitor's bets in this browser. It makes no network calls.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { Bet, SampleKey } from '../logic';
import * as M from './model';
import { ToolContext, type ToolApi } from './ToolContext';
import { ToolDialog, type DialogState } from './ToolDialog';
import { BriefView } from './views/BriefView';
import { CompareView } from './views/CompareView';
import { FrameView } from './views/FrameView';
import { Rail } from './views/Rail';
import { ReadinessView } from './views/ReadinessView';
import { SafeguardsView } from './views/SafeguardsView';
import { ScoreView } from './views/ScoreView';
import { StartView } from './views/StartView';
import { ToolBar } from './views/ToolBar';
import { TriageView } from './views/TriageView';
import { ValueView } from './views/ValueView';
import * as t from './ui';

const STEP_VIEWS = {
  triage: TriageView,
  frame: FrameView,
  score: ScoreView,
  value: ValueView,
  readiness: ReadinessView,
  safeguards: SafeguardsView,
  brief: BriefView,
} as const;

export function DecisionGradeTool() {
  // Pre-rendering and the first browser render start empty; stored bets load after hydration.
  const [model, setModelState] = useState<M.ToolModel>(M.emptyModel);
  const [dialog, setDialog] = useState<DialogState>(null);
  // True once stored bets have been read; nothing is saved before then, so an empty first
  // render can never overwrite what the visitor has stored.
  const [storeReady, setStoreReady] = useState(false);
  const loaded = useRef(false);
  const handledHash = useRef<string | null>(null);
  const { hash } = useLocation();
  const navigate = useNavigate();
  const toolRef = useRef<HTMLDivElement>(null);

  const setModel = useCallback((fn: (m: M.ToolModel) => M.ToolModel) => setModelState(fn), []);

  /** Keep the address in step with the screen, without adding history entries. */
  const syncHash = useCallback(
    (view: M.View) => {
      if (window.location.hash !== '#' + view) void navigate({ hash: view }, { replace: true });
    },
    [navigate],
  );

  const scrollToTool = useCallback((view: M.View) => {
    if (view === 'home') return window.scrollTo(0, 0);
    const el = toolRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.pageYOffset;
    if (window.pageYOffset > top) window.scrollTo(0, top);
  }, []);

  const go = useCallback(
    (view: M.View) => {
      const next = M.goTo(model, view);
      setModelState(next);
      syncHash(next.view);
      scrollToTool(next.view);
    },
    [model, syncHash, scrollToTool],
  );

  // Load stored bets once, then follow the address's #fragment (deep links from the home page,
  // the brief samples, back/forward). Storage and the address are external systems, so this is
  // an effect by design.
  useEffect(() => {
    if (handledHash.current === hash) return;
    handledHash.current = hash;
    const first = !loaded.current;
    const base = first ? M.loadStored(model) : model;
    loaded.current = true;
    if (first) setStoreReady(true);
    const res = M.routeHash(base, hash, first);
    if (!res) return;
    setModelState(res.model);
    if (res.notice) setDialog({ kind: 'notice', notice: res.notice });
    syncHash(res.model.view);
    if (!first) scrollToTool(res.model.view);
  }, [hash, model, syncHash, scrollToTool]);

  // Save every change to this browser.
  useEffect(() => {
    if (storeReady) M.saveStored(model);
  }, [model, storeReady]);

  const bet = M.currentBet(model);

  const api = useMemo<ToolApi>(() => {
    const open = (next: M.ToolModel) => {
      setModelState(next);
      syncHash(next.view);
      scrollToTool(next.view);
    };
    const add = () => {
      const res = M.addBet(model);
      if (res.notice) setDialog({ kind: 'notice', notice: res.notice });
      else open(res.model);
    };
    return {
      model,
      bet,
      go,
      setModel,
      update: (fn: (b: Bet) => void) => setModelState((m) => M.withBet(m, fn)),
      openSample: (k: SampleKey) => open(M.openSample(model, k)),
      openBet: (id: string) => open({ ...model, cur: id, view: 'triage', scorer: 1 }),
      newBet: add,
      deleteBet: (id: string) => setModelState((m) => M.goTo(M.deleteBet(m, id), m.view)),
      notify: (notice) => setDialog({ kind: 'notice', notice }),
      openBackup: () => setDialog({ kind: 'backup' }),
    };
  }, [model, bet, go, setModel, syncHash, scrollToTool]);

  const restore = (data: unknown): boolean => {
    if (!data || typeof data !== 'object' || !Array.isArray((data as { bets?: unknown }).bets)) return false;
    const next = M.loadInto(model, data);
    const view: M.View = M.currentBet(next) ? 'triage' : 'home';
    setDialog(null);
    setModelState({ ...next, view, scorer: 1 });
    syncHash(view);
    return true;
  };

  let content: ReactNode;
  if (model.view === 'home' || !bet) content = model.view === 'compare' ? <CompareView /> : <StartView />;
  else if (model.view === 'compare') content = <CompareView />;
  else {
    const Step = STEP_VIEWS[model.view];
    content = (
      // Keyed by bet, so opening another bet starts its screens (and the stamp animation) fresh.
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-8 max-[900px]:grid-cols-[minmax(0,1fr)] print:block" key={bet.id}>
        <div className="flex min-w-0 flex-col gap-5.5 print:block">
          <Step />
        </div>
        <Rail />
      </div>
    );
  }

  return (
    <ToolContext.Provider value={api}>
      <div className="sticky top-0 z-15 border-b border-line bg-white max-[760px]:static print:hidden!">
        <div className="mx-auto flex min-h-14 max-w-[1180px] flex-wrap items-center gap-4 px-6 py-1.5" id="top">
          <ToolBar />
        </div>
      </div>
      <main
        className="min-h-[70vh] bg-mist text-[16px] leading-[1.5] text-ink theme-light [--focus-offset:2px] print:min-h-0 print:bg-white print:text-[12.5px]"
        id="main"
        tabIndex={-1}
      >
        <h1 className="sr-only">Decision Grade</h1>
        <div id="dg" ref={toolRef}>
          <div className="mx-auto min-h-screen max-w-[1180px] px-6 pt-8 pb-18 print:max-w-none print:p-0" id="dg-view">
            <noscript>
              <div className={`${t.sheetStack} mb-5.5`}>
                <h2 className={t.sheetH2}>Decision Grade needs JavaScript</h2>
                <p>The tool runs entirely in your browser, so it cannot work with JavaScript turned off. Nothing you type leaves this page.</p>
              </div>
            </noscript>
            {content}
          </div>
          <div className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-x-6 gap-y-2 px-6 pb-11 text-[14.5px] text-slate print:hidden!">
            <span>Decision Grade by AscenexaAI. A structured self-assessment, not advice.</span>
            <span>Runs in your browser. Nothing you type leaves this page.</span>
          </div>
        </div>
        <ToolDialog state={dialog} model={model} onClose={() => setDialog(null)} onRestore={restore} />
      </main>
    </ToolContext.Provider>
  );
}
