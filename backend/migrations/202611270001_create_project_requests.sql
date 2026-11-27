CREATE TABLE project_requests (
    id CHAR(36) NOT NULL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    contact VARCHAR(100) NOT NULL,
    project_type VARCHAR(80) NOT NULL,
    budget VARCHAR(50) NOT NULL DEFAULT '',
    detail TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    admin_notes TEXT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_project_requests_status (status),
    INDEX idx_project_requests_created_at (created_at),
    CONSTRAINT chk_project_requests_status CHECK (status IN ('pending', 'contacted', 'completed', 'closed'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
