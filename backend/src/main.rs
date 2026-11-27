mod auth;
mod error;
mod handlers;
mod models;

use anyhow::Context;
use axum::{
    extract::DefaultBodyLimit,
    http::{
        header::{AUTHORIZATION, CONTENT_TYPE},
        HeaderValue, Method,
    },
    middleware,
    routing::{get, post},
    Router,
};
use sqlx::mysql::MySqlPoolOptions;
use std::{env, net::SocketAddr, time::Duration};
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use auth::AuthConfig;

#[derive(Clone)]
struct AppState {
    db: sqlx::MySqlPool,
    auth: AuthConfig,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "qicheng_backend=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let database_url = env::var("DATABASE_URL").context("DATABASE_URL is required")?;
    let jwt_secret = env::var("JWT_SECRET").context("JWT_SECRET is required")?;
    if jwt_secret.len() < 32 {
        anyhow::bail!("JWT_SECRET must contain at least 32 characters");
    }

    let pool = MySqlPoolOptions::new()
        .max_connections(10)
        .acquire_timeout(Duration::from_secs(5))
        .connect(&database_url)
        .await
        .context("failed to connect to MySQL")?;
    sqlx::migrate!("./migrations")
        .run(&pool)
        .await
        .context("database migration failed")?;

    let state = AppState {
        db: pool,
        auth: AuthConfig {
            username: env::var("ADMIN_USERNAME").context("ADMIN_USERNAME is required")?,
            password: env::var("ADMIN_PASSWORD").context("ADMIN_PASSWORD is required")?,
            jwt_secret,
            token_hours: env::var("ADMIN_TOKEN_HOURS")
                .ok()
                .and_then(|value| value.parse().ok())
                .unwrap_or(8),
        },
    };

    let origins = env::var("CORS_ORIGINS")
        .unwrap_or_else(|_| "http://localhost:5173,http://localhost:5174".to_string())
        .split(',')
        .filter_map(|origin| origin.trim().parse::<HeaderValue>().ok())
        .collect::<Vec<_>>();
    let cors = CorsLayer::new()
        .allow_origin(origins)
        .allow_methods([Method::GET, Method::POST, Method::PATCH, Method::OPTIONS])
        .allow_headers([AUTHORIZATION, CONTENT_TYPE]);

    let protected_admin = Router::new()
        .route("/api/admin/stats", get(handlers::stats))
        .route(
            "/api/admin/project-requests",
            get(handlers::list_project_requests),
        )
        .route(
            "/api/admin/project-requests/recent",
            get(handlers::recent_project_requests),
        )
        .route(
            "/api/admin/project-requests/{id}",
            get(handlers::get_project_request).patch(handlers::update_project_request),
        )
        .route_layer(middleware::from_fn_with_state(
            state.clone(),
            auth::require_auth,
        ));

    let app = Router::new()
        .route("/health", get(handlers::health))
        .route(
            "/api/project-requests",
            post(handlers::create_project_request),
        )
        .route("/api/admin/login", post(auth::login))
        .merge(protected_admin)
        .layer(DefaultBodyLimit::max(64 * 1024))
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state);

    let port = env::var("PORT")
        .ok()
        .and_then(|value| value.parse::<u16>().ok())
        .unwrap_or(3000);
    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(address).await?;
    tracing::info!(%address, "Qicheng API is listening");
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;
    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("failed to install Ctrl+C handler");
    };

    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("failed to install signal handler")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
}
