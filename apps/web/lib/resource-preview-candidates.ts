import type {
  OutcomeSelectionCandidate,
  OutcomeSelectionModel,
} from "@/lib/outcome-selection";

const CANDIDATE_STATUS_RANK: Record<OutcomeSelectionCandidate["status"], number> = {
  supported: 0,
  partial: 1,
  extension: 2,
};

export function selectFirstOpenedPreviewCandidates(
  model: OutcomeSelectionModel,
  limit = 3,
): OutcomeSelectionCandidate[] {
  return model.groups
    .flatMap((group) => group.candidates)
    .map((candidate, index) => ({ candidate, index }))
    .sort(
      (a, b) =>
        CANDIDATE_STATUS_RANK[a.candidate.status] -
          CANDIDATE_STATUS_RANK[b.candidate.status] ||
        a.index - b.index,
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
