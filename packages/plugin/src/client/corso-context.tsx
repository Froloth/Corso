import type { PluginCorsoApi } from "./reference-api.js";
import { createContext, useContext, type ReactNode } from "react";

const CorsoApiContext = createContext<PluginCorsoApi | null>(null);

export function useCorsoContextValue(): PluginCorsoApi | null {
  return useContext(CorsoApiContext);
}

export function CorsoApiProvider({
  children,
  corso,
}: {
  children: ReactNode;
  corso: PluginCorsoApi;
}) {
  return <CorsoApiContext.Provider value={corso}>{children}</CorsoApiContext.Provider>;
}

export function useCorso(): PluginCorsoApi {
  const corso = useCorsoContextValue();
  if (!corso) throw new Error("useCorso must run inside a contributed plugin surface");
  return corso;
}
