-- =============================================================================
-- Aura-AST: Curriculum-Aware Code Verification & AI Ethics Audit Engine
-- MySQL 8 Schema
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Database
-- -----------------------------------------------------------------------------

CREATE DATABASE IF NOT EXISTS aura_ast
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE aura_ast;

-- -----------------------------------------------------------------------------
-- Table: users
-- Stores all platform users (students, instructors, admins).
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
    id           INT             UNSIGNED NOT NULL AUTO_INCREMENT,
    name         VARCHAR(120)    NOT NULL,
    email        VARCHAR(254)    NOT NULL,
    password     VARCHAR(255)    NOT NULL,               -- bcrypt / Argon2 hash
    role         ENUM(
                     'student',
                     'instructor',
                     'admin'
                 )               NOT NULL DEFAULT 'student',
    created_at   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Platform users — students, instructors, and admins.';

-- -----------------------------------------------------------------------------
-- Table: submissions
-- One row per code file submitted by a user for analysis.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS submissions (
    id             INT          UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id        INT          UNSIGNED NOT NULL,
    filename       VARCHAR(260) NOT NULL,               -- original file name
    file_path      VARCHAR(512) NOT NULL,               -- server-side storage path
    submitted_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    CONSTRAINT fk_submissions_user
        FOREIGN KEY (user_id)
        REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    INDEX idx_submissions_user_id   (user_id),
    INDEX idx_submissions_submitted (submitted_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Code files submitted by users for curriculum compliance analysis.';

-- -----------------------------------------------------------------------------
-- Table: audit_reports
-- One report generated per submission by the compliance + audit pipeline.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS audit_reports (
    id                  INT             UNSIGNED NOT NULL AUTO_INCREMENT,
    submission_id       INT             UNSIGNED NOT NULL,
    coverage_percentage DECIMAL(5, 2)   NOT NULL
                            CHECK (coverage_percentage BETWEEN 0 AND 100),
    compliance_score    DECIMAL(5, 2)   NOT NULL
                            CHECK (compliance_score    BETWEEN 0 AND 100),
    compliance_level    ENUM(
                            'Excellent',
                            'Good',
                            'Moderate',
                            'Needs Improvement'
                        )               NOT NULL,
    audit_summary       TEXT            NOT NULL,
    generated_at        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    CONSTRAINT fk_audit_reports_submission
        FOREIGN KEY (submission_id)
        REFERENCES submissions (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    INDEX idx_audit_reports_submission_id  (submission_id),
    INDEX idx_audit_reports_compliance     (compliance_level),
    INDEX idx_audit_reports_generated      (generated_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Compliance and audit report generated for each submission.';

-- -----------------------------------------------------------------------------
-- Table: detected_topics
-- Individual curriculum topics identified inside a submission, linked to
-- the audit report that recorded them.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS detected_topics (
    id          INT             UNSIGNED NOT NULL AUTO_INCREMENT,
    report_id   INT             UNSIGNED NOT NULL,
    topic_name  VARCHAR(120)    NOT NULL,
    evidence    TEXT            NULL
                    COMMENT 'AST node / line reference or code snippet evidence.',

    PRIMARY KEY (id),
    CONSTRAINT fk_detected_topics_report
        FOREIGN KEY (report_id)
        REFERENCES audit_reports (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    INDEX idx_detected_topics_report_id  (report_id),
    INDEX idx_detected_topics_name       (topic_name)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Curriculum topics detected in a submission, with AST evidence.';

-- =============================================================================
-- Sample Data
-- =============================================================================

-- -----------------------------------------------------------------------------
-- users
-- Passwords are illustrative bcrypt hashes (cost 12).
-- -----------------------------------------------------------------------------

INSERT INTO users (name, email, password, role, created_at) VALUES
(
    'Alice Rahman',
    'alice@aura-ast.dev',
    '$2b$12$KIX8v1q3Zp0Qw5J2nL7uOeH6dY9fT4mR1sA0cB3xV8zW7eP5gN2i',
    'student',
    '2025-01-10 09:00:00'
),
(
    'Ben Okafor',
    'ben@aura-ast.dev',
    '$2b$12$LJY9w2r4Aq1Rx6K3oM8vPfI7eZ0gU5nS2tB1dC4yW9aX8fQ6hO3j',
    'student',
    '2025-01-12 10:30:00'
),
(
    'Dr. Priya Nair',
    'priya@aura-ast.dev',
    '$2b$12$MKZ0x3s5Br2Sy7L4pN9wQgJ8fA1hV6oT3uC2eD5zX0bY9gR7iP4k',
    'instructor',
    '2025-01-05 08:00:00'
),
(
    'Sam Torres',
    'sam@aura-ast.dev',
    '$2b$12$NLA1y4t6Cs3Tz8M5qO0xRhK9gB2iW7pU4vD3fE6aY1cZ0hS8jQ5l',
    'admin',
    '2025-01-01 07:00:00'
);

-- -----------------------------------------------------------------------------
-- submissions
-- -----------------------------------------------------------------------------

INSERT INTO submissions (user_id, filename, file_path, submitted_at) VALUES
(
    1,                                          -- Alice
    'finetune_lora.py',
    '/uploads/2025/01/alice/finetune_lora.py',
    '2025-01-15 11:00:00'
),
(
    1,
    'stable_diffusion_pipeline.py',
    '/uploads/2025/01/alice/stable_diffusion_pipeline.py',
    '2025-01-20 14:30:00'
),
(
    2,                                          -- Ben
    'cnn_classifier.py',
    '/uploads/2025/01/ben/cnn_classifier.py',
    '2025-01-16 09:45:00'
),
(
    2,
    'transformer_attention.py',
    '/uploads/2025/01/ben/transformer_attention.py',
    '2025-01-22 16:00:00'
);

-- -----------------------------------------------------------------------------
-- audit_reports
-- -----------------------------------------------------------------------------

INSERT INTO audit_reports
    (submission_id, coverage_percentage, compliance_score,
     compliance_level, audit_summary, generated_at)
VALUES
(
    1,      -- finetune_lora.py  (Alice)
    40.00,
    40.00,
    'Needs Improvement',
    'The submission has insufficient curriculum coverage (40% of required topics detected). '
    '6 curriculum topics not detected: Transformers, HuggingFace, SDXL, Stable Diffusion, QLoRA, CUDA.',
    '2025-01-15 11:05:00'
),
(
    2,      -- stable_diffusion_pipeline.py  (Alice)
    80.00,
    80.00,
    'Good',
    'The submission shows good curriculum coverage (80% of required topics detected). '
    '2 curriculum topics not detected: QLoRA, CUDA.',
    '2025-01-20 14:35:00'
),
(
    3,      -- cnn_classifier.py  (Ben)
    20.00,
    20.00,
    'Needs Improvement',
    'The submission has insufficient curriculum coverage (20% of required topics detected). '
    '8 curriculum topics not detected: Transformers, HuggingFace, LoRA, PEFT, QLoRA, Stable Diffusion, SDXL, CUDA.',
    '2025-01-16 09:50:00'
),
(
    4,      -- transformer_attention.py  (Ben)
    100.00,
    100.00,
    'Excellent',
    'The submission demonstrates excellent curriculum coverage (100% of required topics detected). '
    'All core concepts are addressed and the implementation is fully compliant with the expected curriculum.',
    '2025-01-22 16:05:00'
);

-- -----------------------------------------------------------------------------
-- detected_topics
-- -----------------------------------------------------------------------------

-- Report 1: finetune_lora.py — 4 topics detected
INSERT INTO detected_topics (report_id, topic_name, evidence) VALUES
(1, 'PyTorch',      'import torch — line 3'),
(1, 'LoRA',         'class LoRALayer(nn.Module) — line 18'),
(1, 'PEFT',         'from peft import get_peft_model — line 6'),
(1, 'HuggingFace',  'from transformers import AutoModelForCausalLM — line 7');

-- Report 2: stable_diffusion_pipeline.py — 8 topics detected
INSERT INTO detected_topics (report_id, topic_name, evidence) VALUES
(2, 'PyTorch',          'import torch — line 1'),
(2, 'HuggingFace',      'from diffusers import DiffusionPipeline — line 4'),
(2, 'Stable Diffusion', 'StableDiffusionPipeline.from_pretrained() — line 22'),
(2, 'SDXL',             'StableDiffusionXLPipeline.from_pretrained() — line 35'),
(2, 'LoRA',             'pipe.load_lora_weights() — line 40'),
(2, 'PEFT',             'from peft import PeftModel — line 6'),
(2, 'Transformers',     'from transformers import CLIPTextModel — line 8'),
(2, 'QLoRA',            'BitsAndBytesConfig(load_in_4bit=True) — line 15');

-- Report 3: cnn_classifier.py — 2 topics detected
INSERT INTO detected_topics (report_id, topic_name, evidence) VALUES
(3, 'PyTorch', 'import torch — line 1'),
(3, 'CNN',     'class ConvNet(nn.Module) — line 12');

-- Report 4: transformer_attention.py — all 10 topics detected
INSERT INTO detected_topics (report_id, topic_name, evidence) VALUES
(4, 'PyTorch',          'import torch — line 1'),
(4, 'CNN',              'class CNNEncoder(nn.Module) — line 45'),
(4, 'Transformers',     'from transformers import BertModel — line 5'),
(4, 'HuggingFace',      'AutoTokenizer.from_pretrained() — line 60'),
(4, 'LoRA',             'from peft import LoraConfig — line 8'),
(4, 'PEFT',             'get_peft_model(model, lora_config) — line 72'),
(4, 'QLoRA',            'BitsAndBytesConfig(load_in_4bit=True) — line 14'),
(4, 'Stable Diffusion', 'StableDiffusionPipeline.from_pretrained() — line 88'),
(4, 'SDXL',             'StableDiffusionXLPipeline.from_pretrained() — line 95'),
(4, 'CUDA',             'model.to("cuda") — line 30');

-- =============================================================================
-- End of schema.sql
-- =============================================================================
