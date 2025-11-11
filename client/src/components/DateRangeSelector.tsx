import { Button } from "@/components/ui/button";

export type DateRange = "1M" | "3M" | "6M" | "1Y" | "YTD";

interface DateRangeSelectorProps {
  selectedRange: DateRange;
  onRangeChange: (range: DateRange) => void;
}

export default function DateRangeSelector({
  selectedRange,
  onRangeChange,
}: DateRangeSelectorProps) {
  const ranges: DateRange[] = ["1M", "3M", "6M", "1Y", "YTD"];

  return (
    <div className="flex gap-2 mb-4">
      {ranges.map((range) => (
        <Button
          key={range}
          onClick={() => onRangeChange(range)}
          variant={selectedRange === range ? "default" : "outline"}
          size="sm"
          className={`${
            selectedRange === range
              ? "bg-blue-500 text-white"
              : "bg-white text-gray-700 border-gray-300"
          }`}
        >
          {range}
        </Button>
      ))}
    </div>
  );
}
