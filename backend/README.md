# Qicheng Rust API

基于 Axum、SQLx 和 MySQL 的项目需求 API。

```bash
cp .env.example .env
# 配置数据库与鉴权环境变量后：
cargo run
```

- `cargo check`：编译检查
- `cargo test`：运行测试
- `cargo clippy -- -D warnings`：静态检查

服务启动时自动执行 `migrations/`。公开接口只允许创建需求，列表、统计与更新接口全部需要管理员 JWT。
