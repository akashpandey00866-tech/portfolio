# NEXORA UNIVERSE Database Architecture

This document outlines the PostgreSQL schema for the NEXORA UNIVERSE project.

## ER Diagram (Mermaid)

```mermaid
erDiagram
    profiles ||--o{ projects : manages
    projects ||--o{ project_media : contains
    projects ||--o{ project_technologies : uses
    technologies ||--o{ project_technologies : defined_in
    projects ||--o{ planet_configs : has
    inquiries ||--o{ inquiry_notes : has
    
    profiles {
        uuid id PK
        string email
        string display_name
    }

    projects {
        uuid id PK
        string slug
        string title
        text description
        string status
        timestamp created_at
        timestamp updated_at
    }

    project_media {
        uuid id PK
        uuid project_id FK
        string url
        string type
    }

    technologies {
        uuid id PK
        string name
        string category
    }

    project_technologies {
        uuid project_id FK
        uuid technology_id FK
    }

    planet_configs {
        uuid id PK
        uuid project_id FK
        jsonb config
    }

    inquiries {
        uuid id PK
        string name
        string email
        text message
        string status
        timestamp created_at
    }

    inquiry_notes {
        uuid id PK
        uuid inquiry_id FK
        text note
        timestamp created_at
    }
```

## Tables Overview

- **profiles**: Admin user profiles.
- **projects**: Main content items.
- **project_media**: Associated assets for projects.
- **technologies**: Skills/tech stack.
- **project_technologies**: Junction table.
- **planet_configs**: 3D universe settings per project.
- **inquiries**: Contact form submissions.
- **inquiry_notes**: Admin internal notes on inquiries.

## Design Principles
- **UUIDs**: Used as primary keys across all tables.
- **RLS**: Row-Level Security enabled for all tables, restricting public access to published content and private administrative records.
- **Timestamps**: All tables include `created_at` and `updated_at`.
