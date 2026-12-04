import React, { useState } from "react";
import api from "@/lib/api";
import { useEditorStore } from "@/store";
import { useNavigate } from "react-router-dom";
import { AlertCircle, Clock, Cpu, Eye, Terminal } from "lucide-react";

const Out = () => {
  const navigate = useNavigate();
  const { language, code, inp, setInp } = useEditorStore();
  const [complexity, setComplexity] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  function handleVisualize() {
    if (language !== "python" || !code.trim()) return;
    navigate("/visualize");
  }

  async function findtc() {
    if (!code.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setComplexity(null);
    try {
      const response = await api.post(
        "/TC/",
        { code }
      );
      const data = response.data;
      const legacyText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const result = data?.result ?? data?.analysis ?? data;
      setComplexity(legacyText || result || "No complexity details were returned.");
    } catch (error) {
      setComplexity(
        "Error: " + (error.response?.data?.error || error.response?.data?.message || error.message)
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="h-full flex flex-col bg-[#1a1a1a] text-gray-200">
      <div className="flex items-center justify-between bg-[#262626] px-4 py-2 border-b border-gray-800">
        <span className="text-xs font-bold uppercase tracking-wide text-gray-400">
          Python Tools
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={findtc}
            disabled={isAnalyzing || !code.trim()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all border border-gray-700 text-gray-300 hover:border-purple-500 hover:text-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Clock size={14} />
            {isAnalyzing ? "Analyzing..." : "Complexity"}
          </button>

          <button
            onClick={handleVisualize}
            disabled={language !== "python" || !code.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-md flex items-center gap-2 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Eye size={14} /> Visualize
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-4">
        <div className="flex flex-col gap-4 h-full">
          <div className="flex flex-col flex-1 min-h-[140px]">
            <label className="text-[10px] text-gray-500 font-bold uppercase mb-2 flex items-center gap-2">
              <Terminal size={12} /> Standard Input
            </label>
            <textarea
              value={inp}
              onChange={(event) => setInp(event.target.value)}
              className="w-full flex-1 bg-[#0f0f0f] rounded-lg p-3 font-mono text-sm border border-gray-800 focus:border-gray-600 outline-none resize-none"
            />
          </div>

          {complexity && (
            <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
                <Cpu size={14} /> Complexity Analysis
              </div>
              {typeof complexity === "string" ? (
                <div className="text-sm text-gray-300 font-mono whitespace-pre-wrap">
                  {complexity}
                </div>
              ) : (
                <div className="space-y-2 text-sm text-gray-300">
                  {(complexity.time_complexity || complexity.timeComplexity || complexity.time) && (
                    <p><span className="text-gray-500">Time:</span> {complexity.time_complexity || complexity.timeComplexity || complexity.time}</p>
                  )}
                  {(complexity.space_complexity || complexity.spaceComplexity || complexity.space) && (
                    <p><span className="text-gray-500">Space:</span> {complexity.space_complexity || complexity.spaceComplexity || complexity.space}</p>
                  )}
                  {complexity.explanation && (
                    <p className="font-sans whitespace-pre-wrap break-words">{complexity.explanation}</p>
                  )}
                  {(complexity.raw_reply || complexity.error || complexity.reply) && (
                    <p className="font-mono whitespace-pre-wrap break-words">{complexity.raw_reply || complexity.error || complexity.reply}</p>
                  )}
                  {!complexity.time_complexity && !complexity.timeComplexity && !complexity.time &&
                    !complexity.space_complexity && !complexity.spaceComplexity && !complexity.space &&
                    !complexity.explanation && !complexity.raw_reply && !complexity.error && !complexity.reply && (
                      <p className="font-mono whitespace-pre-wrap break-words">
                        {JSON.stringify(complexity, null, 2) || "No complexity details were returned."}
                      </p>
                    )}
                </div>
              )}
            </div>
          )}

          {!complexity && !isAnalyzing && (
            <div className="flex items-center justify-center gap-2 py-3 text-gray-600 text-xs">
              <AlertCircle size={14} />
              Enter input, visualize the code, or analyze its complexity.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Out;
