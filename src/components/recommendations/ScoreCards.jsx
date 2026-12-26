import { formatScore } from "../../utils/format";

export default function ScoreCards({ totalScore, averageIndividualScore, workloadBalanceScore }) {
  const cards = [
    { label: "Team score", value: totalScore },
    { label: "Average individual", value: averageIndividualScore },
    { label: "Workload balance", value: workloadBalanceScore },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{card.label}</p>
          <p className="mt-1 text-2xl font-semibold">{formatScore(card.value)}</p>
        </div>
      ))}
    </div>
  );
}
