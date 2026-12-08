import { Visualization } from "@/store";

function decodeValue(value, heap, seen = new Set()) {
  if (value === null || typeof value !== "object") return value;

  if (Object.prototype.hasOwnProperty.call(value, "ref")) {
    const id = String(value.ref);
    if (seen.has(id)) return `[Circular #${id}]`;
    const entry = heap?.[id];
    if (!entry) return `[Object #${id}]`;
    seen.add(id);
    const decoded = decodeValue(entry, heap, seen);
    seen.delete(id);
    return decoded;
  }

  if (Object.prototype.hasOwnProperty.call(value, "repr")) return value.repr;
  if (value.type === "dict") {
    return (value.items || []).map(([key, item]) => [
      decodeValue(key, heap, seen),
      decodeValue(item, heap, seen),
    ]);
  }
  if (["list", "tuple", "set", "frozenset", "deque"].includes(value.type)) {
    return (value.items || []).map((item) => decodeValue(item, heap, seen));
  }
  if (value.type === "object") {
    return { class: value.class, ...decodeScope(value.attrs, heap, seen) };
  }
  if (value.type === "exception") {
    return `${value.class}: ${value.message}`;
  }
  if (["function", "method", "class", "module", "generator", "other"].includes(value.type)) {
    return value.name || value.repr || `<${value.type}>`;
  }
  return value;
}

function decodeScope(scope, heap) {
  return Object.fromEntries(
    Object.entries(scope || {}).map(([name, value]) => [name, decodeValue(value, heap)]),
  );
}

const Visout = () => {
  const { steps, stepno, stdout, setNextStep, setPrevStep } = Visualization();
  const currentStep = steps[stepno];
  const heap = currentStep?.heap || {};
  const stack = currentStep?.stack || [];
  const moduleFrame = stack.find((frame) => frame.func === "<module>");
  const activeFrame = [...stack].reverse().find((frame) => frame.func !== "<module>");
  const locals = decodeScope(activeFrame?.locals, heap);
  const globals = decodeScope(moduleFrame?.locals, heap);
  const stepError = currentStep?.exception;
  const visibleStdout = stdout.slice(0, currentStep?.stdout_len ?? 0);

  return (
    <div className="h-full flex flex-col">
      <div className="bg-gray-900 p-2 border-b border-gray-700 flex justify-end gap-2">
        <button
          className="rounded px-6 py-1 text-white font-semibold bg-indigo-600 disabled:opacity-50"
          onClick={setPrevStep}
          disabled={stepno === 0 || steps.length === 0}
        >
          Prev
        </button>
        <button
          className="rounded px-6 py-1 text-white font-semibold bg-indigo-600 disabled:opacity-50"
          onClick={setNextStep}
          disabled={steps.length === 0 || stepno >= steps.length - 1}
        >
          Next
        </button>
      </div>

      {stepError && (
        <div className="bg-red-900/40 border border-red-500 p-3 rounded text-red-200">
          <div className="text-xs font-bold uppercase mb-1">Execution Error</div>
          {stepError.type}: {stepError.message}
        </div>
      )}

      <div className="flex-1 bg-[#1e1e1e] text-amber-50 p-4 font-mono text-sm overflow-auto space-y-4">
        <div>
          <div className="text-gray-400 text-xs font-bold mb-1 uppercase">
            Total steps are {steps.length}
          </div>
          {currentStep ? (
            <div className="text-gray-500 text-xs mb-3">
              Step {stepno + 1} · {currentStep.event} · line {currentStep.line}
            </div>
          ) : (
            <div className="text-gray-400 text-sm mb-3">No execution steps were returned.</div>
          )}
          <div className="text-gray-400 text-xs font-bold mb-1 uppercase">Stdout</div>
          <pre className="whitespace-pre-wrap">{visibleStdout}</pre>
        </div>

        <div>
          <div className="text-gray-400 text-xs font-bold mb-1 uppercase">Locals</div>
          <pre className="whitespace-pre-wrap">{JSON.stringify(locals, null, 2)}</pre>
        </div>

        <div>
          <div className="text-gray-400 text-xs font-bold mb-1 uppercase">Globals</div>
          <pre className="whitespace-pre-wrap">{JSON.stringify(globals, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
};

export default Visout;
