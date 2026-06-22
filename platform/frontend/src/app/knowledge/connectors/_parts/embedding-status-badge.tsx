"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { KnowledgeBaseDocumentListItem } from "@/lib/knowledge/kb-document.query";
import styles from "./embedding-status-badge.module.css";

type EmbeddingStatus = KnowledgeBaseDocumentListItem["embeddingStatus"];
type EmbeddingError = KnowledgeBaseDocumentListItem["embeddingError"];

const STATUS_LABELS: Record<EmbeddingStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const STATUS_VARIANT_CLASS: Record<EmbeddingStatus, string> = {
  pending: styles.statusPending,
  processing: styles.statusProcessing,
  completed: styles.statusCompleted,
  failed: styles.statusFailed,
};

/**
 * Human-readable explanations for each categorized embedding failure. Falls
 * back to the "unknown" entry for missing/unrecognized codes so the UI never
 * renders a bare or empty tooltip.
 */
const EMBEDDING_ERROR_DETAILS: Record<
  NonNullable<EmbeddingError>,
  { title: string; message: string }
> = {
  rate_limit: {
    title: "Rate limit exceeded",
    message:
      "The embedding provider is throttling requests. This usually clears on the next sync — wait a moment and retry.",
  },
  auth: {
    title: "Authentication failed",
    message:
      "The embedding provider rejected the credentials. Check the configured API key and its permissions.",
  },
  model_not_found: {
    title: "Model not found",
    message:
      "The configured embedding model could not be found. Verify the model name is correct and available.",
  },
  server_error: {
    title: "Provider server error",
    message:
      "The embedding provider returned a server error. This is usually temporary — try syncing again later.",
  },
  dimension_mismatch: {
    title: "Embedding dimension mismatch",
    message:
      "The model's output dimensions don't match the knowledge base configuration. Pick a model whose dimensions match, or recreate the knowledge base.",
  },
  unknown: {
    title: "Embedding failed",
    message:
      "Something went wrong while embedding this document. Check the connector sync logs for details.",
  },
};

function getEmbeddingErrorDetails(error: EmbeddingError) {
  if (error && error in EMBEDDING_ERROR_DETAILS) {
    return EMBEDDING_ERROR_DETAILS[error];
  }
  return EMBEDDING_ERROR_DETAILS.unknown;
}

export function EmbeddingStatusBadge({
  status,
  embeddingError,
}: {
  status: EmbeddingStatus;
  embeddingError: EmbeddingError;
}) {
  const label = STATUS_LABELS[status] ?? "Unknown";
  const variantClass = STATUS_VARIANT_CLASS[status] ?? styles.statusPending;

  // Non-failed states render a plain, non-interactive badge.
  if (status !== "failed") {
    return (
      <span className={`${styles.badge} ${variantClass}`}>
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.label}>{label}</span>
      </span>
    );
  }

  const { title, message } = getEmbeddingErrorDetails(embeddingError);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`${styles.badge} ${variantClass} ${styles.interactive}`}
          tabIndex={0}
          role="button"
          aria-label={`Embedding failed: ${title}. ${message}`}
        >
          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.label}>{label}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top" className={styles.tooltip}>
        <span className={styles.tooltipTitle}>{title}</span>
        <span className={styles.tooltipMessage}>{message}</span>
      </TooltipContent>
    </Tooltip>
  );
}
