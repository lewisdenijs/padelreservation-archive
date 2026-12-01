export const MAX_TRAINING_PARTICIPANTS = 4
export const TRAINING_GROUP_SIZE_MESSAGE = 'A training can have no more than 4 participants.'
export const TRAINING_PARTICIPANT_COUNT_MESSAGE = 'Choose between 1 and 4 participants.'
export const TRAINING_CAPACITY_MESSAGE = 'This session does not have enough places left for that group. Choose a smaller group or another session.'

export function trainingCapacity(groupSize: number): number {
  if (!Number.isFinite(groupSize)) return 0
  return Math.min(MAX_TRAINING_PARTICIPANTS, Math.max(0, Math.floor(groupSize)))
}
