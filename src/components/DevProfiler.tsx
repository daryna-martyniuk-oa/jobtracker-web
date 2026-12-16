import { Profiler, type ProfilerOnRenderCallback, type ReactNode } from 'react';

const logRender: ProfilerOnRenderCallback = (id, phase, actualDuration, baseDuration) => {
  console.info(
    `[Profiler] ${id} ${phase}: actual ${actualDuration.toFixed(2)} ms, base ${baseDuration.toFixed(2)} ms`,
  );
};

// У розробці вимірює рендер піддерева (числа для README); у production нічого не додає
export function DevProfiler({ id, children }: { id: string; children: ReactNode }) {
  if (!import.meta.env.DEV) {
    return <>{children}</>;
  }

  return (
    <Profiler id={id} onRender={logRender}>
      {children}
    </Profiler>
  );
}
