import { Fragment } from 'react';
import { Box, Flex, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';

import { T } from '../../guidelines/_components/Lang';
import { TokenTable } from '../../guidelines/_components/TokenTable';
import { BellIcon, ChatIcon, MailIcon } from '../Icon';
import { NavList } from '../NavList';
import { Tab } from '../Tabs/Tab/Tab';
import { TabList } from '../Tabs/TabList';
import { Tabs } from '../Tabs/Tabs';
import { CountBadge } from '.';
import { countBadgeBaseStyles } from './CountBadge.styles';

const meta = {
  title: 'Components/CountBadge',
  component: CountBadge,
  tags: ['autodocs'],
  args: {
    count: 5,
  },
  argTypes: {
    count: { control: 'number' },
    max: { control: 'number' },
    dot: { control: 'boolean' },
    showZero: { control: 'boolean' },
    label: { control: 'text' },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof CountBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basic: Story = {};

const SIZES = ['sm', 'md', 'lg'] as const;
const VALUES = [1, 9, 42, 120] as const;

const SizeMatrixGrid = () => (
  <Grid
    templateColumns={`80px repeat(${VALUES.length + 1}, 72px)`}
    alignItems="center"
    justifyItems="center"
    rowGap={4}
  >
    <Box />
    <Text textStyle="subtext" color="fg.muted">
      dot
    </Text>
    {VALUES.map((value) => (
      <Text key={value} textStyle="subtext" color="fg.muted">
        {value}
      </Text>
    ))}
    {SIZES.map((size) => (
      <Fragment key={size}>
        <Text textStyle="subtext" color="fg.muted" justifySelf="start">
          {size}
        </Text>
        <CountBadge size={size} dot />
        {VALUES.map((value) => (
          <CountBadge key={value} size={size} count={value} />
        ))}
      </Fragment>
    ))}
  </Grid>
);

/**
 * Every size against a dot and a 1-, 2- and 3-digit count (120 shows as
 * `99+`). `sm` / `md` / `lg` are 16 / 18 / 22px tall; dots are 6 / 8 / 10px.
 */
export const SizeMatrix: Story = {
  render: () => <SizeMatrixGrid />,
};

/** `SizeMatrix` with the colour mode pinned to dark (or use the toolbar). */
export const SizeMatrixDark: Story = {
  render: () => <SizeMatrixGrid />,
  globals: { colorMode: 'dark' },
};

/** Above `max` (default 99) the badge reads `99+`. */
export const Capped: Story = {
  args: { count: 120, label: '읽지 않은 알림 120개' },
};

/** `max` sets where the cap starts: the same counts at 9, 99 and 999. */
export const MaxValues: Story = {
  render: () => (
    <Stack gap={3}>
      {[9, 99, 999].map((max) => (
        <HStack key={max} gap={3}>
          <Text textStyle="subtext" color="fg.muted" w="80px">
            max={max}
          </Text>
          {[5, 12, 120, 1500].map((count) => (
            <CountBadge key={count} count={count} max={max} />
          ))}
        </HStack>
      ))}
    </Stack>
  ),
};

/**
 * Count 0 renders nothing unless `showZero`, in both forms. A dot without a
 * `count` always shows; give it the count to make it disappear at 0.
 */
export const Zero: Story = {
  render: () => (
    <Grid templateColumns="160px 40px" rowGap={3} alignItems="center">
      {[
        { label: 'count={0}', node: <CountBadge count={0} /> },
        {
          label: 'count={0} showZero',
          node: <CountBadge count={0} showZero />,
        },
        { label: 'dot count={0}', node: <CountBadge dot count={0} /> },
        {
          label: 'dot count={0} showZero',
          node: <CountBadge dot count={0} showZero />,
        },
        { label: 'dot (no count)', node: <CountBadge dot /> },
      ].map(({ label, node }) => (
        <Fragment key={label}>
          <Text textStyle="subtext" color="fg.muted">
            {label}
          </Text>
          <Box>{node}</Box>
        </Fragment>
      ))}
    </Grid>
  ),
};

/** Dot mode: no number. `aria-hidden` unless a `label` is given. */
export const Dot: Story = {
  render: () => (
    <HStack gap={4}>
      <CountBadge dot size="sm" />
      <CountBadge dot />
      <CountBadge dot size="lg" label="새 소식" />
    </HStack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <Flex gap={4} align="center">
      {SIZES.map((size) => (
        <HStack key={size} gap={2}>
          <CountBadge size={size} count={3} />
          <CountBadge size={size} count={42} />
          <CountBadge size={size} count={1000} />
        </HStack>
      ))}
    </Flex>
  ),
};

/**
 * What a screen reader gets. With a `label` the visible number is
 * `aria-hidden` and the label is read instead, so `99+` is announced as the
 * real count. A dot with a `label` becomes an `img` with that name; without
 * one it is hidden.
 */
export const Labelled: Story = {
  render: () => (
    <Grid templateColumns="60px 280px" rowGap={3} alignItems="center">
      {[
        {
          node: <CountBadge count={120} label="읽지 않은 알림 120개" />,
          reads: '“읽지 않은 알림 120개”',
        },
        { node: <CountBadge count={120} />, reads: '“99+”' },
        {
          node: <CountBadge dot label="새 소식" />,
          reads: 'image, “새 소식”',
        },
        { node: <CountBadge dot />, reads: 'nothing (aria-hidden)' },
      ].map(({ node, reads }) => (
        <Fragment key={reads}>
          <Box>{node}</Box>
          <Text textStyle="subtext" color="fg.muted">
            reads {reads}
          </Text>
        </Fragment>
      ))}
    </Grid>
  ),
};

/** Next to a label, as in a nav item. */
export const InContext: Story = {
  render: () => (
    <HStack gap={2}>
      <Text>받은 편지함</Text>
      <CountBadge count={12} label="읽지 않은 메시지 12개" />
    </HStack>
  ),
};

const NavListSample = () => (
  <Box w="240px">
    <NavList aria-label="메일">
      <NavList.Item
        href="#"
        leadingVisual={<MailIcon />}
        trailingVisual={<CountBadge count={12} label="읽지 않은 메시지 12개" />}
        isCurrent
      >
        받은 편지함
      </NavList.Item>
      <NavList.Item
        href="#"
        leadingVisual={<BellIcon />}
        trailingVisual={<CountBadge count={120} label="새 알림 120개" />}
      >
        알림
      </NavList.Item>
      <NavList.Item href="#" leadingVisual={<ChatIcon />}>
        대화
      </NavList.Item>
    </NavList>
  </Box>
);

/**
 * In `NavList`'s `trailingVisual`. The trailing visual is read as part of the
 * row's name, so the label makes it "받은 편지함 읽지 않은 메시지 12개".
 */
export const InNavList: Story = {
  render: () => <NavListSample />,
};

const THREADS = [
  { title: '3분기 예산 검토', unread: 4 },
  { title: '신입 온보딩 자료', unread: 0 },
  { title: '연구실 장비 예약', unread: 128 },
];

const ListRowSample = () => (
  <Stack gap={0} w="320px" borderWidth="1px" borderColor="border.subtle">
    {THREADS.map((thread) => (
      <HStack
        key={thread.title}
        justify="space-between"
        px={4}
        py={3}
        borderBottomWidth="1px"
        borderColor="border.subtle"
        _last={{ borderBottomWidth: 0 }}
      >
        <Text>{thread.title}</Text>
        <CountBadge
          count={thread.unread}
          size="sm"
          label={`읽지 않은 댓글 ${thread.unread}개`}
        />
      </HStack>
    ))}
  </Stack>
);

/** At the end of a list row; rows with nothing unread show nothing. */
export const InListRow: Story = {
  render: () => <ListRowSample />,
};

const TabLabelSample = () => (
  <Tabs defaultValue="inbox">
    <TabList>
      <Tab value="inbox">
        <HStack gap={2}>
          <span>받은 요청</span>
          <CountBadge count={3} size="sm" label="새 요청 3개" />
        </HStack>
      </Tab>
      <Tab value="sent">보낸 요청</Tab>
      <Tab value="done">
        <HStack gap={2}>
          <span>완료</span>
          <CountBadge dot size="sm" label="새 소식" />
        </HStack>
      </Tab>
    </TabList>
  </Tabs>
);

/** Inside a tab label, after the text. */
export const InTabLabel: Story = {
  render: () => <TabLabelSample />,
};

/** The inline contexts with the colour mode pinned to dark. */
export const InContextDark: Story = {
  render: () => (
    <Stack gap={8}>
      <NavListSample />
      <ListRowSample />
      <TabLabelSample />
    </Stack>
  ),
  globals: { colorMode: 'dark' },
};

// For an icon-only button or an avatar, use `CornerBadge` (Components/
// CornerBadge): it pins this badge to the icon's top-end corner.

// ───────────────────────── Usage-page specimens ─────────────────────────
// Pulled into `CountBadge.usage.mdx` with <Canvas of={…} />. Hidden from the
// sidebar (`!dev`); `tags` is written on each story because the indexer reads
// CSF statically.

const FOLDERS = [
  { name: '연구 자료', files: 128 },
  { name: '수업 자료', files: 42 },
  { name: '행정 문서', files: 7 },
];

export const DontCountForTotals: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: a count badge for a total",
  render: () => (
    <Flex direction="column" gap={2} w="240px">
      {FOLDERS.map((folder) => (
        <HStack key={folder.name} justify="space-between">
          <Text>{folder.name}</Text>
          <CountBadge count={folder.files} />
        </HStack>
      ))}
    </Flex>
  ),
};

export const DoTotalsAsText: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Do: totals as plain text',
  render: () => (
    <Flex direction="column" gap={2} w="240px">
      {FOLDERS.map((folder) => (
        <HStack key={folder.name} justify="space-between">
          <Text>{folder.name}</Text>
          <Text textStyle="subtext" color="fg.muted">
            파일 {folder.files}개
          </Text>
        </HStack>
      ))}
    </Flex>
  ),
};

/** Tokens the badge reads, from `CountBadge.styles.ts` and the theme. */
export const UsageTokens: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Tokens',
  render: () => (
    <TokenTable
      rows={[
        {
          token: countBadgeBaseStyles.bgColor as string,
          use: <T en="fill (number and dot)" ko="바탕(숫자, 점)" />,
        },
        {
          token: countBadgeBaseStyles.color as string,
          use: <T en="number" ko="숫자" />,
        },
      ]}
    />
  ),
};
