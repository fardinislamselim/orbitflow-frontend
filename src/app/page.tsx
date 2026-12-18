"use client";

import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Card, Space, Tag, Typography } from "antd";
import { orbitflowColors, orbitflowSpacing } from "@/theme/tokens";

const { Title, Paragraph, Text } = Typography;

export default function HomePage() {
  const { message } = App.useApp();

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: orbitflowColors.light.surface,
        padding: orbitflowSpacing.pageMargin,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 520,
          borderColor: orbitflowColors.light.border,
        }}
      >
        <Space
          direction="vertical"
          size={orbitflowSpacing.gutterMd}
          style={{ width: "100%" }}
        >
          <Space size={orbitflowSpacing.gutterSm} wrap>
            <Tag
              style={{
                backgroundColor: orbitflowColors.light.internalContainer,
                color: orbitflowColors.light.onInternalContainer,
                borderColor: "transparent",
              }}
            >
              INTERNAL
            </Tag>
            <Tag
              style={{
                backgroundColor: orbitflowColors.light.clientContainer,
                color: orbitflowColors.light.onClientContainer,
                borderColor: "transparent",
              }}
            >
              CLIENT_VISIBLE
            </Tag>
            <Tag
              style={{
                backgroundColor: orbitflowColors.light.warningContainer,
                color: orbitflowColors.light.onWarningContainer,
                borderColor: "transparent",
              }}
            >
              CHANGES_REQUESTED
            </Tag>
            <Tag
              style={{
                backgroundColor: orbitflowColors.light.errorContainer,
                color: orbitflowColors.light.onErrorContainer,
                borderColor: "transparent",
              }}
            >
              OVERDUE
            </Tag>
          </Space>

          <div>
            <Title
              level={2}
              style={{ marginBottom: orbitflowSpacing.gutterXs }}
            >
              OrbitFlow Design System
            </Title>
            <Paragraph type="secondary" style={{ marginBottom: 0 }}>
              Ant Design tokens and{" "}
              <Text code style={{ fontFamily: "var(--font-source-code-pro)" }}>
                Inter / Source Code Pro
              </Text>{" "}
              typography synced with Stitch.
            </Paragraph>
          </div>

          <Space size={orbitflowSpacing.gutterSm}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => message.success("OrbitFlow theme tokens active")}
            >
              New Project
            </Button>
            <Button onClick={() => message.info("Secondary action triggered")}>
              Export Tokens
            </Button>
          </Space>
        </Space>
      </Card>
    </main>
  );
}
