export function createWaveSession(p: {
  setBreakArmed: (v: boolean) => void;
  setWaveHistory: (v: []) => void;
  resetThroughput: () => void;
  setThroughput: (v: null) => void;
}) {
  let key = "";
  let waveT = 0;
  let prevBreakValues: Record<string, string> = {};
  return {
    prepare(nextKey: string) {
      if (nextKey !== key) {
        key = nextKey;
        waveT = 0;
        prevBreakValues = {};
        p.setBreakArmed(false);
        p.setWaveHistory([]);
        p.resetThroughput();
        p.setThroughput(null);
      }
      return { previousBreakValues: prevBreakValues, previousWaveTime: waveT };
    },
    get waveT() {
      return waveT;
    },
    set waveT(v: number) {
      waveT = v;
    },
    get prevBreakValues() {
      return prevBreakValues;
    },
    set prevBreakValues(v: Record<string, string>) {
      prevBreakValues = v;
    },
  };
}
