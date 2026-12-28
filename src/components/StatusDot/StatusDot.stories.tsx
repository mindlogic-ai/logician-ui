import { Fragment } from 'react';
import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';

import { T } from '../../guidelines/_components/Lang';
import { TokenTable } from '../../guidelines/_components/TokenTable';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Tooltip } from '../Tooltip';
import { StatusDot } from '.';
import { statusDotToneColors } from './StatusDot.styles';

const meta = {
  title: 'Components/StatusDot',
  component: StatusDot,
  tags: ['autodocs'],
  args: { tone: 'success', children: '게시 중' },
  argTypes: {
    tone: {
      control: 'radio',
      options: ['success', 'warning', 'danger', 'info', 'neutral'],
    },
    size: { control: 'radio', options: ['sm', 'md'] },
    pulse: { control: 'boolean' },
    hideLabel: { control: 'boolean' },
    children: { control: 'text' },
  },
} satisfies Meta<typeof StatusDot>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The controls drive this story. `size` is a 2px step: 6px or 8px. */
export const Basic: Story = {
  args: { size: 'md', pulse: false, hideLabel: false },
};

/** The stories below show fixed props, so their controls would do nothing. */
const FIXED = { controls: { disable: true } };

const TONES = [
  { tone: 'success', label: '게시 중' },
  { tone: 'warning', label: '확인 필요' },
  { tone: 'danger', label: '실패' },
  { tone: 'info', label: '업데이트 있음' },
  { tone: 'neutral', label: '대기' },
] as const;
const SIZES = ['sm', 'md'] as const;

const ToneMatrixGrid = () => (
  <Grid
    templateColumns="80px 48px 140px 48px 140px"
    alignItems="center"
    rowGap={4}
  >
    <Box />
    {SIZES.map((size) => (
      <Text key={size} gridColumn="span 2" textStyle="subtext" color="fg.muted">
        {size}
      </Text>
    ))}
    {TONES.map(({ tone, label }) => (
      <Fragment key={tone}>
        <Text textStyle="subtext" color="fg.muted">
          {tone}
        </Text>
        {SIZES.map((size) => (
          <Fragment key={size}>
            <StatusDot tone={tone} size={size} />
            <Text as="div" textStyle="subtext">
              <StatusDot tone={tone} size={size}>
                {label}
              </StatusDot>
            </Text>
          </Fragment>
        ))}
      </Fragment>
    ))}
  </Grid>
);

/** Every tone at both sizes, alone and with a label. */
export const ToneMatrix: Story = {
  parameters: FIXED,
  render: () => <ToneMatrixGrid />,
};

/** `ToneMatrix` with the colour mode pinned to dark. */
export const ToneMatrixDark: Story = {
  parameters: FIXED,
  render: () => <ToneMatrixGrid />,
  globals: { colorMode: 'dark' },
};

/** Something still running. The dot is still under reduced motion. */
export const Pulse: Story = {
  parameters: FIXED,
  render: () => (
    <HStack gap={6}>
      <StatusDot tone="success" pulse>
        실행 중
      </StatusDot>
      <Badge variant="danger">
        <StatusDot tone="danger" size="sm" pulse>
          녹음 중
        </StatusDot>
      </Badge>
      <Badge variant="warning">
        <StatusDot tone="warning" size="sm">
          일시정지
        </StatusDot>
      </Badge>
    </HStack>
  ),
};

/** The dot and a tooltip on screen; screen readers read "게시 게시하지 않은 변경 있음". */
export const HiddenLabel: Story = {
  parameters: FIXED,
  render: () => (
    <Tooltip content="게시하지 않은 변경 있음">
      <Button size="sm">
        게시
        <StatusDot tone="warning" size="sm" hideLabel>
          게시하지 않은 변경 있음
        </StatusDot>
      </Button>
    </Tooltip>
  ),
};

/** The dot takes its place from the row; `mt` lines it up with the first line. */
export const DotOnly: Story = {
  parameters: FIXED,
  render: () => (
    <Stack gap={3} w="280px">
      {[
        { tone: 'danger', title: '오류', body: '앱을 불러오지 못했습니다.' },
        { tone: 'warning', title: '경고', body: '이미지 1개가 비어 있습니다.' },
      ].map(({ tone, title, body }) => (
        <Flex key={title} gap={2} align="flex-start">
          <StatusDot tone={tone as 'danger' | 'warning'} mt={1.5} />
          <Box>
            <Text textStyle="subtext" fontWeight="semibold">
              {title}
            </Text>
            <Text textStyle="subtext" color="fg.muted">
              {body}
            </Text>
          </Box>
        </Flex>
      ))}
    </Stack>
  ),
};

// ───────────────────────── Usage-page specimens ─────────────────────────
// Pulled into `StatusDot.usage.mdx` with <Canvas of={…} />. Hidden from the
// sidebar (`!dev`); `tags` is written on each story because the indexer reads
// CSF statically.

const PROJECTS = [
  { name: '동아리 홈페이지', tone: 'success', label: '게시 중' },
  { name: '설문 앱', tone: 'danger', label: '만들지 못함' },
  { name: '시간표', tone: 'neutral', label: '대기' },
] as const;

export const DoLabel: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Do: a dot with its label',
  render: () => (
    <Stack gap={2} w="260px">
      {PROJECTS.map(({ name, tone, label }) => (
        <HStack key={name} justify="space-between">
          <Text>{name}</Text>
          <Text as="div" textStyle="subtext" color="fg.muted">
            <StatusDot tone={tone}>{label}</StatusDot>
          </Text>
        </HStack>
      ))}
    </Stack>
  ),
};

export const DontColourAlone: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: colour alone",
  render: () => (
    <Stack gap={2} w="260px">
      {PROJECTS.map(({ name, tone }) => (
        <HStack key={name} justify="space-between">
          <Text>{name}</Text>
          <StatusDot tone={tone} />
        </HStack>
      ))}
    </Stack>
  ),
};

/** Tokens the dot reads, from `StatusDot.styles.ts` and the theme. */
export const UsageTokens: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Tokens',
  render: () => (
    <TokenTable
      rows={Object.entries(statusDotToneColors).map(([tone, token]) => ({
        token,
        use: <T en={`tone="${tone}"`} ko={`tone="${tone}"`} />,
      }))}
    />
  ),
};
