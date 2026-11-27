use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
    Json,
};
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use subtle::ConstantTimeEq;

use crate::{error::AppError, AppState};

#[derive(Clone)]
pub struct AuthConfig {
    pub username: String,
    pub password: String,
    pub jwt_secret: String,
    pub token_hours: i64,
}

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    sub: String,
    exp: usize,
    iat: usize,
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    username: String,
    password: String,
}

#[derive(Debug, Serialize)]
pub struct LoginResponse {
    token: String,
    expires_in: i64,
}

pub async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> Result<Json<LoginResponse>, AppError> {
    let username_matches = payload
        .username
        .as_bytes()
        .ct_eq(state.auth.username.as_bytes());
    let password_matches = payload
        .password
        .as_bytes()
        .ct_eq(state.auth.password.as_bytes());

    if !bool::from(username_matches & password_matches) {
        return Err(AppError::Unauthorized("用户名或密码不正确".to_string()));
    }

    let now = Utc::now();
    let expires_in = state.auth.token_hours * 3600;
    let claims = Claims {
        sub: payload.username,
        iat: now.timestamp() as usize,
        exp: (now + Duration::hours(state.auth.token_hours)).timestamp() as usize,
    };
    let token = encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(state.auth.jwt_secret.as_bytes()),
    )
    .map_err(|error| {
        tracing::error!(?error, "failed to sign admin token");
        AppError::Unauthorized("登录暂时不可用，请稍后重试".to_string())
    })?;

    Ok(Json(LoginResponse { token, expires_in }))
}

pub async fn require_auth(
    State(state): State<AppState>,
    request: Request,
    next: Next,
) -> Result<Response, AppError> {
    let token = request
        .headers()
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.strip_prefix("Bearer "))
        .ok_or_else(|| AppError::Unauthorized("请先登录管理后台".to_string()))?;

    decode::<Claims>(
        token,
        &DecodingKey::from_secret(state.auth.jwt_secret.as_bytes()),
        &Validation::default(),
    )
    .map_err(|_| AppError::Unauthorized("登录已失效，请重新登录".to_string()))?;

    Ok(next.run(request).await)
}
