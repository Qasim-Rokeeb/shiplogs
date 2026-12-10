export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  university_or_hub: string | null;
  created_at: string;
};

export type Project = {
  id: string;
  user_id: string;
  title: string;
  tagline: string;
  cohort_slug: string;
  supabase_features: string[];
  repo_url: string | null;
  live_url: string | null;
  start_date: string;
  status: "active" | "completed";
  created_at: string;
};

export type ShipLog = {
  id: string;
  project_id: string;
  user_id: string;
  day_number: number;
  shipped_summary: string;
  next_target: string;
  blocker: string | null;
  resolved_at: string | null;
  proof_url: string | null;
  created_at: string;
};

export type ShipLogFeedItem = ShipLog & {
  project: Pick<
    Project,
    "title" | "cohort_slug" | "supabase_features" | "repo_url" | "live_url" | "start_date"
  > | null;
  profile: Pick<Profile, "username" | "full_name" | "avatar_url"> | null;
};

export type ProjectWithProfile = Project & {
  profile: Pick<Profile, "username" | "full_name" | "avatar_url"> | null;
  ship_logs: Pick<ShipLog, "id" | "day_number" | "created_at" | "blocker" | "resolved_at">[];
};
