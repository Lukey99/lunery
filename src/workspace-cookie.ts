export const WORKSPACE_COOKIE = 'lunery_workspace'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

export const isWorkspaceId = (value: string | undefined): value is string =>
  value !== undefined && UUID.test(value)
