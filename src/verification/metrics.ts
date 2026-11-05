/** claw-cog verification metrics */
export function calcAccuracy(predictions: boolean[], labels: boolean[]): number {
  if (predictions.length === 0) return 0;
  let correct = 0;
  for (let i = 0; i < predictions.length; i++) if (predictions[i] === labels[i]) correct++;
  return Math.round((correct / predictions.length) * 1000) / 1000;
}
export function calcCalibration(confidences: number[], accuracies: boolean[]): number {
  if (confidences.length === 0) return 0;
  let ece = 0;
  for (let i = 0; i < confidences.length; i++) ece += Math.abs(confidences[i] - (accuracies[i] ? 1 : 0));
  return Math.round((ece / confidences.length) * 1000) / 1000;
}
