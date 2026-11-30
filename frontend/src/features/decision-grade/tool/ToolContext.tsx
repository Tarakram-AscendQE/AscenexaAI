import { createContext, useContext } from 'react';
import type { Bet, SampleKey } from '../logic';
import type { Notice, ToolModel, View } from './model';

export interface ToolApi {
  model: ToolModel;
  /** The open bet. Step screens only render when there is one. */
  bet: Bet | null;
  go: (view: View) => void;
  /** Change the open bet. `fn` receives a copy to mutate. */
  update: (fn: (b: Bet) => void) => void;
  setModel: (fn: (m: ToolModel) => ToolModel) => void;
  openSample: (k: SampleKey) => void;
  openBet: (id: string) => void;
  newBet: () => void;
  deleteBet: (id: string) => void;
  notify: (n: Notice) => void;
  openBackup: () => void;
}

export const ToolContext = createContext<ToolApi | null>(null);

export function useTool(): ToolApi {
  const api = useContext(ToolContext);
  if (!api) throw new Error('useTool must be used inside the Decision Grade tool');
  return api;
}

/** For step screens, which only render with an open bet. */
export function useBet(): Bet {
  const { bet } = useTool();
  if (!bet) throw new Error('No bet is open');
  return bet;
}
