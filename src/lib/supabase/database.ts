// Generated from migration by tests/db.mjs --types
export interface Tables {
  activity_logs: {
    id: number;
    actor: string | null;
    resource: string | null;
    operation: string | null;
    record_id: string | null;
    created_at: string | null;
  };
  administrator_roles: { id: string; created_at: string | null };
  architecture_connections: {
    id: string;
    project_id: string;
    source: string;
    target: string;
    created_at: string;
    updated_at: string;
  };
  architecture_nodes: {
    id: string;
    project_id: string;
    title: string;
    created_at: string;
    updated_at: string;
  };
  client_inquiries: {
    id: string;
    name: string;
    email: string;
    message: string;
    notes: string | null;
    status: string;
    created_at: string;
    updated_at: string;
  };
  experiences: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  planet_configurations: {
    id: string;
    project_id: string;
    settings: Record<string, unknown>;
    created_at: string;
    updated_at: string;
  };
  profiles: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  project_categories: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  project_features: {
    id: string;
    project_id: string;
    title: string;
    created_at: string;
    updated_at: string;
  };
  project_media: {
    id: string;
    project_id: string;
    path: string;
    title: string;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  project_technologies: {
    id: string;
    project_id: string;
    technology_id: string;
    created_at: string;
    updated_at: string;
  };
  projects: {
    id: string;
    title: string;
    slug: string;
    category_id: string | null;
    body: string;
    challenge: string | null;
    outcome: string | null;
    demo: string | null;
    source: string | null;
    seo: string | null;
    featured: boolean | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  request_limits: { bucket: string; hits: number; expires: string };
  resumes: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  services: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  site_settings: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
  technologies: {
    id: string;
    title: string;
    body: string;
    url: string | null;
    path: string | null;
    state: "draft" | "published" | "archived";
    created_at: string;
    updated_at: string;
  };
}
