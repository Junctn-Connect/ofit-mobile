import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dumbbell } from "lucide-react";

interface EquipmentSelectorProps {
  selected: string[];
  onChange: (equipment: string[]) => void;
}

const equipmentOptions = [
  { id: "none", label: "No Equipment" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "barbell", label: "Barbell" },
  { id: "kettlebell", label: "Kettlebell" },
  { id: "resistance-bands", label: "Resistance Bands" },
  { id: "pull-up-bar", label: "Pull-up Bar" },
  { id: "bench", label: "Bench" },
  { id: "mat", label: "Exercise Mat" },
];

const EquipmentSelector = ({ selected, onChange }: EquipmentSelectorProps) => {
  const toggleEquipment = (equipmentId: string) => {
    if (selected.includes(equipmentId)) {
      onChange(selected.filter((id) => id !== equipmentId));
    } else {
      onChange([...selected, equipmentId]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Dumbbell className="w-5 h-5 text-primary" />
        <Label className="text-lg font-semibold">Available Equipment</Label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {equipmentOptions.map((option) => (
          <div key={option.id} className="flex items-center space-x-2">
            <Checkbox
              id={option.id}
              checked={selected.includes(option.id)}
              onCheckedChange={() => toggleEquipment(option.id)}
            />
            <label
              htmlFor={option.id}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EquipmentSelector;

