export const ACTIVITY_TYPE = {
  CALL: 'call',
  MEETING: 'meeting',
  TASK: 'task',
  EMAIL: 'email',
} as const

export type ActivityType =
  (typeof ACTIVITY_TYPE)[keyof typeof ACTIVITY_TYPE]
