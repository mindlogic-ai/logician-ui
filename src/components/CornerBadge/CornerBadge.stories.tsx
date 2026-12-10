import { Fragment, ReactNode } from 'react';
import { Box, Grid, HStack, Stack, Text } from '@chakra-ui/react';
import { Meta, StoryObj } from '@storybook/react';

import { Avatar } from '../Avatar';
import { BellIcon, MailIcon } from '../Icon';
import { IconButton } from '../IconButton';
import { CornerBadge } from '.';
import type { CornerBadgeProps } from './CornerBadge.types';

/**
 * CornerBadge pins a `CountBadge` to the top-end corner of the icon or avatar
 * it wraps. Every prop except `children`, `ringColor`, `overlap` and
 * `invisible` goes to the `CountBadge`.
 *
 * Light / dark: use the toolbar's **Color mode**. The `…Dark` stories pin it
 * to dark with story-level `globals`, so both modes are one click apart.
 */
const meta = {
  title: 'Components/CornerBadge',
  component: CornerBadge,
  tags: ['autodocs'],
  args: {
    count: 5,
    size: 'sm',
    ringColor: 'bg.canvas',
    invisible: false,
    children: <BellIcon />,
  },
  argTypes: {
    count: { control: 'number' },
    dot: { control: 'boolean' },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    max: { control: 'number' },
    showZero: { control: 'boolean' },
    ringColor: {
      control: 'select',
      options: ['bg.canvas', 'bg.panel', 'bg.sunken', undefined],
    },
    overlap: { control: 'radio', options: ['rectangular', 'circular'] },
    invisible: { control: 'boolean' },
    children: { control: false },
  },
} satisfies Meta<typeof CornerBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

type BadgeProps = Omit<CornerBadgeProps, 'children'>;

/** Controls-driven: a bell icon with the badge on its corner. */
export const Basic: Story = {
  render: (args) => <CornerBadge {...args} />,
};

// ───────────────────────────── Matrix helpers ─────────────────────────────

const BADGE_SIZES = ['sm', 'md', 'lg'] as const;
const CONTENTS: { label: string; props: BadgeProps }[] = [
  { label: 'dot', props: { dot: true } },
  { label: '1', props: { count: 1 } },
  { label: '9', props: { count: 9 } },
  { label: '120', props: { count: 120 } },
];
const COLUMNS = BADGE_SIZES.flatMap((size) =>
  CONTENTS.map((content) => ({ size, ...content }))
);

const ICON_SIZES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const ICON_BUTTON_SIZES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const AVATAR_SIZES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

/** Same remote image the Avatar stories use. */
const AVATAR_IMAGE = 'https://i.pravatar.cc/150?img=1';

type MatrixRow = { label: string; render: (badge: BadgeProps) => ReactNode };

/**
 * Rows are hosts, columns are badge size × content. Every cell gets the same
 * props apart from the host, so a misplaced badge stands out in its column.
 */
const Matrix = ({ rows }: { rows: MatrixRow[] }) => (
  <Grid
    templateColumns={`160px repeat(${COLUMNS.length}, 72px)`}
    alignItems="center"
    justifyItems="center"
    rowGap={4}
  >
    <Box />
    {BADGE_SIZES.map((size) => (
      <Text
        key={size}
        gridColumn="span 4"
        textStyle="subtext"
        fontWeight="bold"
        color="fg.default"
      >
        size=&quot;{size}&quot;
      </Text>
    ))}
    <Box />
    {COLUMNS.map((column) => (
      <Text
        key={`${column.size}-${column.label}`}
        textStyle="subtext"
        color="fg.muted"
      >
        {column.label}
      </Text>
    ))}
    {rows.map((row) => (
      <Fragment key={row.label}>
        <Text textStyle="subtext" color="fg.muted" justifySelf="start">
          {row.label}
        </Text>
        {COLUMNS.map((column) => (
          <Box key={`${row.label}-${column.size}-${column.label}`} p={1}>
            {row.render({ size: column.size, ...column.props })}
          </Box>
        ))}
      </Fragment>
    ))}
  </Grid>
);

const ariaFor = (badge: BadgeProps) =>
  badge.dot ? '알림, 새 소식 있음' : `알림, 읽지 않음 ${badge.count ?? 0}개`;

// ──────────────────────────────── Matrices ────────────────────────────────

/**
 * Bare icon (`BellIcon`) at every `boxSize` the icon factory maps
 * (`2xs` 14px … `xl` 40px). `ringColor="bg.canvas"`.
 */
export const MatrixOnIcon: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Matrix
      rows={ICON_SIZES.map((iconSize) => ({
        label: `icon boxSize=${iconSize}`,
        render: (badge) => (
          <CornerBadge {...badge} ringColor="bg.canvas">
            <BellIcon boxSize={iconSize} />
          </CornerBadge>
        ),
      }))}
    />
  ),
};

/**
 * `IconButton` `ghost` and `secondary` at every size of the button recipe
 * (`2xs` … `2xl`). No `overflow` override, so any clipping by the button
 * would show here. No `ringColor`: the button fills on hover and press, so a
 * fixed ring would show (see `InteractionStates`).
 */
export const MatrixOnIconButton: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Matrix
      rows={(['ghost', 'secondary'] as const).flatMap((variant) =>
        ICON_BUTTON_SIZES.map((size) => ({
          label: `${variant} · ${size}`,
          render: (badge: BadgeProps) => (
            <IconButton
              aria-label={ariaFor(badge)}
              variant={variant}
              size={size}
            >
              <CornerBadge {...badge}>
                <BellIcon />
              </CornerBadge>
            </IconButton>
          ),
        }))
      )}
    />
  ),
};

/**
 * `Avatar` at every fixed size (`full` is left out: it takes its container's
 * size), with initials and with the remote image the Avatar stories use.
 * `overlap="circular"` moves the badge in from the corner of the square box
 * onto the edge of the circle (see `AvatarOverlap`).
 */
export const MatrixOnAvatar: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Matrix
      rows={(['initials', 'image'] as const).flatMap((kind) =>
        AVATAR_SIZES.map((size) => ({
          label: `${kind} · ${size}`,
          render: (badge: BadgeProps) => (
            <CornerBadge {...badge} overlap="circular" ringColor="bg.canvas">
              <Avatar
                name="김재경"
                src={kind === 'image' ? AVATAR_IMAGE : undefined}
                size={size}
                aria-hidden
              />
            </CornerBadge>
          ),
        }))
      )}
    />
  ),
};

const OVERLAPS = ['rectangular', 'circular'] as const;

/**
 * The same `md` Avatar with `overlap="rectangular"` (default) and
 * `overlap="circular"`. Rectangular pins the badge to the corner of the square
 * box, clear of the circle; circular moves it in by 14% onto the circle's edge.
 */
export const AvatarOverlap: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Grid
      templateColumns="120px repeat(2, 140px)"
      alignItems="center"
      justifyItems="center"
      rowGap={5}
    >
      <Box />
      {OVERLAPS.map((overlap) => (
        <Text key={overlap} textStyle="subtext" color="fg.muted">
          overlap=&quot;{overlap}&quot;
        </Text>
      ))}
      {[
        { label: 'dot', badge: { dot: true } as BadgeProps },
        { label: 'count 3', badge: { count: 3 } as BadgeProps },
        { label: 'count 120', badge: { count: 120 } as BadgeProps },
      ].map(({ label, badge }) => (
        <Fragment key={label}>
          <Text textStyle="subtext" color="fg.muted" justifySelf="start">
            {label}
          </Text>
          {OVERLAPS.map((overlap) => (
            <CornerBadge
              key={overlap}
              {...badge}
              overlap={overlap}
              ringColor="bg.canvas"
            >
              <Avatar name="김재경" src={AVATAR_IMAGE} size="md" aria-hidden />
            </CornerBadge>
          ))}
        </Fragment>
      ))}
    </Grid>
  ),
};

// ─────────────────────────── Interaction states ───────────────────────────

const STATES = [
  { label: 'resting', attrs: {} },
  { label: 'hover (data-hover)', attrs: { 'data-hover': '' } },
  { label: 'pressed (data-active)', attrs: { 'data-active': '' } },
] as const;

const StatesGrid = () => (
  <Grid
    templateColumns="200px repeat(3, 160px)"
    alignItems="center"
    justifyItems="center"
    rowGap={5}
  >
    <Box />
    {STATES.map((state) => (
      <Text key={state.label} textStyle="subtext" color="fg.muted">
        {state.label}
      </Text>
    ))}
    {(['ghost', 'secondary'] as const).flatMap((variant) =>
      [
        { label: 'count 5', badge: { count: 5 } as BadgeProps },
        { label: 'dot', badge: { dot: true } as BadgeProps },
      ].map(({ label, badge }) => (
        <Fragment key={`${variant}-${label}`}>
          <Text textStyle="subtext" color="fg.muted" justifySelf="start">
            {variant} · {label}
          </Text>
          {STATES.map((state) => (
            <IconButton
              key={state.label}
              aria-label={ariaFor(badge)}
              variant={variant}
              size="lg"
              {...state.attrs}
            >
              <CornerBadge {...badge} size="sm">
                <BellIcon />
              </CornerBadge>
            </IconButton>
          ))}
        </Fragment>
      ))
    )}
  </Grid>
);

/**
 * Resting, hover and pressed, side by side, without `ringColor`.
 *
 * The states are forced with the `data-hover` / `data-active` attributes,
 * which Chakra's `_hover` / `_active` conditions match alongside `:hover` /
 * `:active` (`storybook-addon-pseudo-states` is not installed). The button
 * fills with `primary.wash` / `washActive`, so a fixed `ringColor` such as
 * `bg.canvas` would show as a white border around the badge; on IconButton
 * the ring is left out.
 */
export const InteractionStates: Story = {
  parameters: { layout: 'padded' },
  render: () => <StatesGrid />,
};

/** `InteractionStates` with the colour mode pinned to dark. */
export const InteractionStatesDark: Story = {
  ...InteractionStates,
  globals: { colorMode: 'dark' },
};

// ────────────────────────────── Backgrounds ───────────────────────────────

const SURFACES = [
  { token: 'bg.canvas', other: 'bg.panel' },
  { token: 'bg.panel', other: 'bg.canvas' },
  { token: 'bg.sunken', other: 'bg.canvas' },
] as const;

// The IconButton sample takes no ring: the button fills on hover and press
const Samples = ({ ringColor }: { ringColor?: string }) => (
  <HStack gap={5} align="center">
    <IconButton aria-label="알림, 읽지 않음 5개" variant="ghost">
      <CornerBadge count={5} size="sm">
        <BellIcon />
      </CornerBadge>
    </IconButton>
    <CornerBadge count={12} size="sm" ringColor={ringColor}>
      <MailIcon boxSize="lg" />
    </CornerBadge>
    <CornerBadge dot overlap="circular" ringColor={ringColor}>
      <Avatar name="김재경" size="sm" aria-hidden />
    </CornerBadge>
    <CornerBadge count={3} overlap="circular" ringColor={ringColor}>
      <Avatar name="김재경" src={AVATAR_IMAGE} size="md" aria-hidden />
    </CornerBadge>
  </HStack>
);

const BackgroundsGrid = () => (
  <Grid templateColumns={`repeat(${SURFACES.length}, 360px)`} gap={4}>
    {SURFACES.map(({ token, other }) => (
      <Stack
        key={token}
        bg={token}
        p={6}
        gap={5}
        borderWidth="1px"
        borderColor="border.subtle"
        borderRadius="l3"
      >
        <Text fontWeight="bold" color="fg.default">
          on {token}
        </Text>
        {[
          { label: `ringColor="${token}" (matches)`, ring: token },
          { label: `ringColor="${other}" (mismatch)`, ring: other },
          { label: 'no ringColor', ring: undefined },
        ].map(({ label, ring }) => (
          <Stack key={label} gap={2}>
            <Text textStyle="subtext" color="fg.muted">
              {label}
            </Text>
            <Samples ringColor={ring} />
          </Stack>
        ))}
      </Stack>
    ))}
  </Grid>
);

/**
 * The same samples on three surfaces, each with the matching `ringColor`, a
 * mismatched one and none. The ring is there to cut the badge out of the
 * icon or avatar, so it only disappears when it equals the surface behind it.
 *
 * In light mode `bg.canvas` and `bg.panel` are both white, so a mix-up
 * between those two only shows in dark (`BackgroundsDark`); `bg.sunken` is
 * the light-mode case where a canvas ring shows up.
 */
export const Backgrounds: Story = {
  parameters: { layout: 'padded' },
  render: () => <BackgroundsGrid />,
};

/** `Backgrounds` with the colour mode pinned to dark. */
export const BackgroundsDark: Story = {
  ...Backgrounds,
  globals: { colorMode: 'dark' },
};

// ───────────────────────────── Hidden cases ───────────────────────────────

const Outlined = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <Stack gap={2} align="center">
    <Box
      display="inline-flex"
      outline="1px dashed"
      outlineColor="border.default"
    >
      {children}
    </Box>
    <Text textStyle="subtext" color="fg.muted" textAlign="center" maxW="140px">
      {label}
    </Text>
  </Stack>
);

const HIDDEN_PAIRS: { shown: BadgeProps; hidden: BadgeProps; name: string }[] =
  [
    { name: 'count', shown: { count: 3 }, hidden: { count: 0 } },
    { name: 'dot', shown: { dot: true }, hidden: { dot: true, count: 0 } },
    {
      name: 'invisible',
      shown: { dot: true },
      hidden: { dot: true, invisible: true },
    },
    {
      name: 'invisible count',
      shown: { count: 3 },
      hidden: { count: 3, invisible: true },
    },
  ];

const describeBadge = (badge: BadgeProps) =>
  Object.entries(badge)
    .map(([key, value]) => (value === true ? key : `${key}={${value}}`))
    .join(' ');

/**
 * Each hidden case next to its visible twin. The dashed box is the host's
 * layout box: it is the same size with and without the badge, because the
 * badge floats outside the flow.
 */
export const HiddenCases: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Stack gap={8}>
      {[
        {
          host: 'IconButton',
          render: (badge: BadgeProps) => (
            <IconButton aria-label="알림" variant="secondary">
              <CornerBadge {...badge} size="sm">
                <BellIcon />
              </CornerBadge>
            </IconButton>
          ),
        },
        {
          host: 'Avatar',
          render: (badge: BadgeProps) => (
            <CornerBadge {...badge} ringColor="bg.canvas">
              <Avatar name="김재경" size="md" aria-hidden />
            </CornerBadge>
          ),
        },
      ].map(({ host, render }) => (
        <HStack key={host} gap={10} align="start">
          <Text textStyle="subtext" fontWeight="bold" w="100px">
            {host}
          </Text>
          {HIDDEN_PAIRS.map((pair) => (
            <HStack key={pair.name} gap={4} align="start">
              <Outlined label={describeBadge(pair.shown)}>
                {render(pair.shown)}
              </Outlined>
              <Outlined label={describeBadge(pair.hidden)}>
                {render(pair.hidden)}
              </Outlined>
            </HStack>
          ))}
        </HStack>
      ))}
    </Stack>
  ),
};

/**
 * Style props on `CornerBadge` (`m`, `display`, `data-*`, …) go to the
 * `CountBadge`, not to the wrapper, because every prop apart from
 * `children`, `ringColor`, `overlap` and `invisible` is passed through. Here
 * `mt={4}` pushes the badge down off the corner while the host (dashed box)
 * stays put.
 * To space the whole thing, wrap it in your own `Box`.
 */
export const StylePropsGoToBadge: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <HStack gap={10} align="start">
      <Outlined label="no style props">
        <CornerBadge count={3} size="sm" ringColor="bg.canvas">
          <BellIcon boxSize="lg" />
        </CornerBadge>
      </Outlined>
      <Outlined label="mt={4}">
        <CornerBadge count={3} size="sm" ringColor="bg.canvas" mt={4}>
          <BellIcon boxSize="lg" />
        </CornerBadge>
      </Outlined>
      <Outlined label="<Box mt={4}> around it">
        <Box mt={4}>
          <CornerBadge count={3} size="sm" ringColor="bg.canvas">
            <BellIcon boxSize="lg" />
          </CornerBadge>
        </Box>
      </Outlined>
    </HStack>
  ),
};

// ───────────────────────────── Accessibility ──────────────────────────────

/**
 * On an icon-only button, wrap the icon in `CornerBadge` without `ringColor`
 * (the button fills on hover and press, so a fixed ring would show). The
 * count belongs in the BUTTON's `aria-label`: that label replaces the
 * button's whole subtree as its accessible name, so a `label` on the badge
 * would never be announced.
 */
export const OnIconButton: Story = {
  render: () => {
    const unread = 5;
    return (
      <IconButton aria-label={`알림, 읽지 않음 ${unread}개`} variant="ghost">
        <CornerBadge count={unread} size="sm">
          <BellIcon />
        </CornerBadge>
      </IconButton>
    );
  },
};

/**
 * A dot on an avatar: "something new", no number. `invisible` hides the dot
 * and keeps the avatar. The dot is `aria-hidden`, so the surrounding button's
 * name has to say there is something unread.
 */
export const DotOnAvatar: Story = {
  render: () => (
    <HStack gap={6}>
      <CornerBadge dot overlap="circular" ringColor="bg.canvas">
        <Avatar name="김재경" size="sm" aria-hidden />
      </CornerBadge>
      <CornerBadge dot invisible overlap="circular" ringColor="bg.canvas">
        <Avatar name="김재경" size="sm" aria-hidden />
      </CornerBadge>
    </HStack>
  ),
};

// ───────────────────────── Usage-page specimens ─────────────────────────
// Pulled into `CornerBadge.usage.mdx` with <Canvas of={…} />. Hidden from the
// sidebar (`!dev`); `tags` is written on each story because the indexer reads
// CSF statically.

export const DoRingMatchesSurface: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Do: ringColor is the surface colour',
  render: () => (
    <Box bg="bg.sunken" p={6} borderRadius="l3">
      <Samples ringColor="bg.sunken" />
    </Box>
  ),
};

export const DontRingMismatch: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: a ring in another surface's colour",
  render: () => (
    <Box bg="bg.sunken" p={6} borderRadius="l3">
      <Samples ringColor="bg.canvas" />
    </Box>
  ),
};

export const DontRingOnIconButton: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: ringColor on an IconButton",
  render: () => (
    <HStack gap={5}>
      {STATES.map((state) => (
        <IconButton
          key={state.label}
          aria-label="알림, 읽지 않음 5개"
          variant="ghost"
          size="lg"
          {...state.attrs}
        >
          <CornerBadge count={5} size="sm" ringColor="bg.canvas">
            <BellIcon />
          </CornerBadge>
        </IconButton>
      ))}
    </HStack>
  ),
};

export const DontMarginOnCornerBadge: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: margin on CornerBadge",
  // A large margin so the badge visibly leaves the corner: the float is
  // centred on the corner, so the badge moves down by only half the margin
  // (mt={4} moved it 5px and looked like the Do).
  render: () => (
    <Outlined label="<CornerBadge mt={16}>">
      <CornerBadge count={3} size="sm" ringColor="bg.canvas" mt={16}>
        <BellIcon boxSize="lg" />
      </CornerBadge>
    </Outlined>
  ),
};

export const DoMarginOnOuterBox: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: 'Usage / Do: margin on an outer Box',
  render: () => (
    <Outlined label="<Box mt={4}> around it">
      <Box mt={4}>
        <CornerBadge count={3} size="sm" ringColor="bg.canvas">
          <BellIcon boxSize="lg" />
        </CornerBadge>
      </Box>
    </Outlined>
  ),
};

export const DontLargeBadgeOnSmallIcon: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: a lg badge on a 2xs icon",
  render: () => (
    <CornerBadge count={12} size="lg" ringColor="bg.canvas">
      <BellIcon boxSize="2xs" />
    </CornerBadge>
  ),
};

export const DontNextToText: Story = {
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  name: "Usage / Don't: CornerBadge on a text label",
  render: () => (
    <CornerBadge count={12} ringColor="bg.canvas">
      <Text>받은 편지함</Text>
    </CornerBadge>
  ),
};
