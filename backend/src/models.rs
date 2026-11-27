use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, FromRow)]
pub struct ProjectRequest {
    pub id: String,
    pub name: String,
    pub contact: String,
    pub project_type: String,
    pub budget: String,
    pub detail: String,
    pub status: String,
    pub admin_notes: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateProjectRequest {
    pub name: String,
    pub contact: String,
    pub project_type: String,
    #[serde(default)]
    pub budget: String,
    pub detail: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProjectRequest {
    pub status: String,
    #[serde(default)]
    pub admin_notes: String,
}

#[derive(Debug, Deserialize)]
pub struct ListQuery {
    #[serde(default = "default_page")]
    pub page: u32,
    #[serde(default = "default_page_size")]
    pub page_size: u32,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub keyword: String,
}

fn default_page() -> u32 {
    1
}
fn default_page_size() -> u32 {
    10
}

#[derive(Debug, Serialize)]
pub struct ProjectRequestList {
    pub items: Vec<ProjectRequest>,
    pub total: i64,
    pub page: u32,
    pub page_size: u32,
}

#[derive(Debug, Serialize, FromRow)]
pub struct Stats {
    pub total: i64,
    pub pending: i64,
    pub contacted: i64,
    pub completed: i64,
    pub today: i64,
}

pub fn valid_status(status: &str) -> bool {
    matches!(status, "pending" | "contacted" | "completed" | "closed")
}
