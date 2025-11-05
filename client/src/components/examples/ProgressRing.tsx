import { ProgressRing } from "../ProgressRing";

export default function ProgressRingExample() {
  return (
    <div className="flex items-center justify-center gap-8 p-8">
      <ProgressRing progress={71} label="of goal" />
      <ProgressRing progress={45} size={100} label="complete" />
    </div>
  );
}
