"use client";

import { SearchOutlined } from "@ant-design/icons";
import { Alert, Input, Modal, Spin } from "antd";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { useProjectsQuery } from "@/features/projects/hooks/use-projects";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import { parseApiError } from "@/lib/api/client";
import {
  orbitflowRadius,
  orbitflowSpacing,
  orbitflowTypography,
} from "@/theme/tokens";

const RESULT_LIMIT = 5;

interface AppSearchProps {
  orgId: string | null;
}

/** Search box of the top bar. Opens with a click, Ctrl+K or ⌘K. */
export function AppSearch({ orgId }: AppSearchProps) {
  const [open, setOpen] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (/mac|iphone|ipad/i.test(window.navigator.userAgent)) {
      setShortcut("⌘K");
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        className="of-search-trigger"
        aria-label="Search tasks and projects"
        onClick={() => setOpen(true)}
        style={{
          width: 240,
          height: 36,
          paddingInline: 10,
          borderRadius: orbitflowRadius.md,
          backgroundColor: "var(--of-surface)",
          border: "1px solid var(--of-border)",
          alignItems: "center",
          justifyContent: "space-between",
          gap: orbitflowSpacing.gutterSm,
          color: "var(--of-on-surface-muted)",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: orbitflowSpacing.gutterXs,
            fontSize: orbitflowTypography.scale.bodyMd.fontSize,
          }}
        >
          <SearchOutlined />
          <span>Search tasks...</span>
        </span>
        <kbd
          style={{
            padding: "1px 6px",
            borderRadius: orbitflowRadius.sm,
            backgroundColor: "var(--of-surface-card)",
            border: "1px solid var(--of-border)",
            fontFamily: "var(--font-source-code-pro), monospace",
            fontSize: 11,
          }}
        >
          {shortcut}
        </kbd>
      </button>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        title="Search"
        footer={null}
        destroyOnHidden
      >
        <SearchPanel orgId={orgId} onClose={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function SearchPanel({
  orgId,
  onClose,
}: AppSearchProps & { onClose: () => void }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");

  // Wait for a short pause in typing before asking the server.
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const active = Boolean(orgId) && term.length > 0;
  const tasksQuery = useTasks({ search: term, limit: RESULT_LIMIT }, active);
  const projectsQuery = useProjectsQuery(active ? orgId : null, {
    searchTerm: term,
    limit: RESULT_LIMIT,
  });

  const tasks = active ? (tasksQuery.data?.data ?? []) : [];
  const projects = active ? (projectsQuery.data?.data ?? []) : [];
  const waiting =
    text.trim() !== term ||
    (active && (tasksQuery.isFetching || projectsQuery.isFetching));
  const error = active ? (tasksQuery.error ?? projectsQuery.error) : null;

  const openPage = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: orbitflowSpacing.gutterMd,
      }}
    >
      <Input
        autoFocus
        allowClear
        size="large"
        aria-label="Search tasks and projects"
        placeholder="Type a task or project name..."
        prefix={<SearchOutlined />}
        suffix={waiting ? <Spin size="small" /> : null}
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
      />

      {error ? (
        <Alert
          type="error"
          showIcon
          title="Search failed"
          description={parseApiError(error).message}
        />
      ) : null}

      {tasks.length > 0 ? (
        <ResultGroup title="Tasks">
          {tasks.map((task) => (
            <ResultRow
              key={task.id}
              title={task.title}
              detail={task.project?.name}
              onClick={() =>
                openPage(`/projects/${task.projectId}/tasks/${task.id}`)
              }
            />
          ))}
        </ResultGroup>
      ) : null}

      {projects.length > 0 ? (
        <ResultGroup title="Projects">
          {projects.map((project) => (
            <ResultRow
              key={project.id}
              title={project.name}
              detail={project.workspace.name}
              onClick={() => openPage(`/projects/${project.id}`)}
            />
          ))}
        </ResultGroup>
      ) : null}

      {active &&
      !waiting &&
      !error &&
      tasks.length === 0 &&
      projects.length === 0 ? (
        <p style={{ color: "var(--of-on-surface-muted)" }}>
          No task or project matches “{term}”.
        </p>
      ) : null}
    </div>
  );
}

function ResultGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title}>
      <h3
        style={{
          fontSize: orbitflowTypography.scale.labelSm.fontSize,
          fontWeight: orbitflowTypography.scale.labelSm.fontWeight,
          color: "var(--of-on-surface-muted)",
          marginBottom: orbitflowSpacing.gutterXs,
        }}
      >
        {title}
      </h3>
      {children}
    </section>
  );
}

function ResultRow({
  title,
  detail,
  onClick,
}: {
  title: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: orbitflowSpacing.gutterMd,
        padding: orbitflowSpacing.gutterSm,
        border: "none",
        borderBottom: "1px solid var(--of-border-subtle)",
        backgroundColor: "transparent",
        color: "var(--of-on-surface)",
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      <span>{title}</span>
      {detail ? (
        <span style={{ fontSize: 12, color: "var(--of-on-surface-muted)" }}>
          {detail}
        </span>
      ) : null}
    </button>
  );
}
