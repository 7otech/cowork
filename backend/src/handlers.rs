use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use serde_json::{json, Value};
use sqlx::{MySqlPool, Row};
use uuid::Uuid;

use crate::{
    error::AppError,
    models::{
        valid_status, CreateProjectRequest, ListQuery, ProjectRequest, ProjectRequestList, Stats,
        UpdateProjectRequest,
    },
    AppState,
};

const PROJECT_FIELDS: &str =
    "id, name, contact, project_type, budget, detail, status, admin_notes, created_at, updated_at";

fn validate_length(value: &str, label: &str, min: usize, max: usize) -> Result<String, AppError> {
    let trimmed = value.trim();
    let length = trimmed.chars().count();
    if length < min || length > max {
        let message = if min == 0 {
            format!("{label}不能超过 {max} 个字符")
        } else {
            format!("{label}长度应为 {min}–{max} 个字符")
        };
        return Err(AppError::validation(message));
    }
    Ok(trimmed.to_string())
}

pub async fn health(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.db)
        .await?;
    Ok(Json(json!({ "status": "ok", "database": "connected" })))
}

pub async fn create_project_request(
    State(state): State<AppState>,
    Json(payload): Json<CreateProjectRequest>,
) -> Result<(StatusCode, Json<ProjectRequest>), AppError> {
    let name = validate_length(&payload.name, "称呼", 1, 50)?;
    let contact = validate_length(&payload.contact, "联系方式", 1, 100)?;
    let project_type = validate_length(&payload.project_type, "项目类型", 1, 80)?;
    let budget = validate_length(&payload.budget, "预算范围", 0, 50)?;
    let detail = validate_length(&payload.detail, "需求描述", 10, 5000)?;
    let id = Uuid::new_v4().to_string();

    sqlx::query(
        "INSERT INTO project_requests (id, name, contact, project_type, budget, detail, status, admin_notes) VALUES (?, ?, ?, ?, ?, ?, 'pending', '')",
    )
    .bind(&id)
    .bind(name)
    .bind(contact)
    .bind(project_type)
    .bind(budget)
    .bind(detail)
    .execute(&state.db)
    .await?;

    let item = find_by_id(&state.db, &id).await?;
    Ok((StatusCode::CREATED, Json(item)))
}

pub async fn list_project_requests(
    State(state): State<AppState>,
    Query(query): Query<ListQuery>,
) -> Result<Json<ProjectRequestList>, AppError> {
    let page = query.page.max(1);
    let page_size = query.page_size.clamp(1, 100);
    let status = query.status.trim();
    if !status.is_empty() && !valid_status(status) {
        return Err(AppError::validation("无效的跟进状态"));
    }
    let keyword = query.keyword.trim();
    if keyword.chars().count() > 100 {
        return Err(AppError::validation("搜索关键词不能超过 100 个字符"));
    }

    let mut conditions = Vec::new();
    if !status.is_empty() {
        conditions.push("status = ?");
    }
    if !keyword.is_empty() {
        conditions.push("(name LIKE ? OR contact LIKE ? OR project_type LIKE ? OR detail LIKE ?)");
    }
    let where_clause = if conditions.is_empty() {
        String::new()
    } else {
        format!(" WHERE {}", conditions.join(" AND "))
    };
    let pattern = format!(
        "%{}%",
        keyword
            .replace('\\', "\\\\")
            .replace('%', "\\%")
            .replace('_', "\\_")
    );

    let count_sql = format!("SELECT COUNT(*) FROM project_requests{where_clause}");
    let mut count_query = sqlx::query(&count_sql);
    if !status.is_empty() {
        count_query = count_query.bind(status);
    }
    if !keyword.is_empty() {
        for _ in 0..4 {
            count_query = count_query.bind(pattern.clone());
        }
    }
    let total = count_query
        .fetch_one(&state.db)
        .await?
        .try_get::<i64, _>(0)?;

    let list_sql = format!("SELECT {PROJECT_FIELDS} FROM project_requests{where_clause} ORDER BY created_at DESC LIMIT ? OFFSET ?");
    let mut list_query = sqlx::query_as::<_, ProjectRequest>(&list_sql);
    if !status.is_empty() {
        list_query = list_query.bind(status);
    }
    if !keyword.is_empty() {
        for _ in 0..4 {
            list_query = list_query.bind(pattern.clone());
        }
    }
    let items = list_query
        .bind(page_size)
        .bind((page - 1) as u64 * page_size as u64)
        .fetch_all(&state.db)
        .await?;

    Ok(Json(ProjectRequestList {
        items,
        total,
        page,
        page_size,
    }))
}

pub async fn recent_project_requests(
    State(state): State<AppState>,
) -> Result<Json<Vec<ProjectRequest>>, AppError> {
    let sql =
        format!("SELECT {PROJECT_FIELDS} FROM project_requests ORDER BY created_at DESC LIMIT 5");
    let items = sqlx::query_as::<_, ProjectRequest>(&sql)
        .fetch_all(&state.db)
        .await?;
    Ok(Json(items))
}

pub async fn get_project_request(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<ProjectRequest>, AppError> {
    Ok(Json(find_by_id(&state.db, &id).await?))
}

pub async fn update_project_request(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(payload): Json<UpdateProjectRequest>,
) -> Result<Json<ProjectRequest>, AppError> {
    if !valid_status(&payload.status) {
        return Err(AppError::validation("无效的跟进状态"));
    }
    let notes = validate_length(&payload.admin_notes, "跟进备注", 0, 2000)?;
    let result =
        sqlx::query("UPDATE project_requests SET status = ?, admin_notes = ? WHERE id = ?")
            .bind(payload.status)
            .bind(notes)
            .bind(&id)
            .execute(&state.db)
            .await?;
    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }
    Ok(Json(find_by_id(&state.db, &id).await?))
}

pub async fn stats(State(state): State<AppState>) -> Result<Json<Stats>, AppError> {
    let stats = sqlx::query_as::<_, Stats>(
        "SELECT CAST(COUNT(*) AS SIGNED) AS total, \
         CAST(COALESCE(SUM(status = 'pending'), 0) AS SIGNED) AS pending, \
         CAST(COALESCE(SUM(status = 'contacted'), 0) AS SIGNED) AS contacted, \
         CAST(COALESCE(SUM(status = 'completed'), 0) AS SIGNED) AS completed, \
         CAST(COALESCE(SUM(DATE(CONVERT_TZ(created_at, '+00:00', '+08:00')) = DATE(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+08:00'))), 0) AS SIGNED) AS today \
         FROM project_requests",
    )
    .fetch_one(&state.db)
    .await?;
    Ok(Json(stats))
}

async fn find_by_id(pool: &MySqlPool, id: &str) -> Result<ProjectRequest, AppError> {
    let sql = format!("SELECT {PROJECT_FIELDS} FROM project_requests WHERE id = ?");
    sqlx::query_as::<_, ProjectRequest>(&sql)
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or(AppError::NotFound)
}

#[cfg(test)]
mod tests {
    use super::validate_length;

    #[test]
    fn input_validation_trims_and_checks_character_length() {
        assert_eq!(
            validate_length("  七橙科技  ", "称呼", 1, 50).unwrap(),
            "七橙科技"
        );
        assert_eq!(validate_length("很短", "需求描述", 10, 5000).is_err(), true);
        assert_eq!(validate_length("", "预算范围", 0, 50).unwrap(), "");
        assert_eq!(
            validate_length(&"长".repeat(51), "称呼", 1, 50).is_err(),
            true
        );
    }
}
