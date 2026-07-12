import { supabase } from './supabase.js'
import { normalize } from '../storage.js'

// Postgres persistence for workspaces (one row per workspace, keyed by
// user_id + the workspace's numeric id). The whole workspace object lives in
// a jsonb column, mirroring the localStorage/export format, so the same
// normalize() guards apply on the way in. Table + RLS policies: supabase/schema.sql.
const TABLE = 'workspaces'

export async function fetchCloudWorkspaces(userId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('data')
    .eq('user_id', userId)
    .order('updated_at', { ascending: true })
  if (error) throw error
  return data.map((row) => normalize(row.data))
}

export async function upsertCloudWorkspaces(userId, list) {
  if (!list.length) return
  const rows = list.map((w) => ({
    user_id: userId,
    id: w.id,
    name: w.name,
    data: w,
    updated_at: new Date().toISOString(),
  }))
  const { error } = await supabase.from(TABLE).upsert(rows)
  if (error) throw error
}

export async function deleteCloudWorkspace(userId, id) {
  const { error } = await supabase.from(TABLE).delete().eq('user_id', userId).eq('id', id)
  if (error) throw error
}
