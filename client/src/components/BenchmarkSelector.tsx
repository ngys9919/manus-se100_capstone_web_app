import { BenchmarkIndex, getAvailableIndices } from "@/lib/benchmarkComparison";

interface BenchmarkSelectorProps {
  selectedBenchmark: BenchmarkIndex;
  onBenchmarkChange: (benchmark: BenchmarkIndex) => void;
}

export default function BenchmarkSelector({ selectedBenchmark, onBenchmarkChange }: BenchmarkSelectorProps) {
  const indices = getAvailableIndices();

  return (
    <div className="flex gap-2 mb-6">
      {indices.map((index) => (
        <button
          key={index.value}
          onClick={() => onBenchmarkChange(index.value)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedBenchmark === index.value
              ? "bg-blue-500 text-white"
              : "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-300 dark:hover:bg-slate-600"
          }`}
        >
          {index.label}
        </button>
      ))}
    </div>
  );
}
